// Editable homepage content: "Memories I've Made" postcards, personal facts and the Spotify embed.
// Reads are public; every write requires the site's existing Firebase admin sign-in (verified server-side).
import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { asc, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "../../db/index.js";
import { memories, siteSettings } from "../../db/schema.js";
import { AuthError, requireAdmin } from "../../lib/firebase-auth.js";
import {
  MAX_IMAGE_BYTES, MAX_MEMORIES, ValidationError, cleanText, sniffImage, validateFacts, validateMemoryFields, validateSpotify, validateRecord,
  MAX_VIDEO_BYTES, VIDEO_CHUNK_BYTES, isVideoType, sniffVideo, validUploadId, videoParts, videoRange,
} from "../../lib/content.js";

const SETTINGS: Record<string, (v: unknown) => unknown> = { facts: validateFacts, spotify: validateSpotify, record: validateRecord };
const photos = () => getStore("memories");
const videos = () => getStore({name:"memory-videos",consistency:"strong"});
const partKey = (id: string, i: number) => `${id}/part-${i}`;
const manifestKey = (id: string) => `${id}/manifest`;
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
const fail = (status: number, error: string) => json({ error }, status);

type Row = typeof memories.$inferSelect;
const DESIGN_PREFIX = "postcard-design:";
const validDesign = (v: unknown) => typeof v === "string" && ["classic","scalloped","airmail"].includes(v) ? v : "classic";
const validStamp = (v: unknown) => typeof v === "string" && ["peach","celestial","pets","elmo","skylar","christmas","birthday","pride","adventure"].includes(v) ? v : "peach";
const validStripeColor=(v:unknown):v is string=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
const stripeColor=(v:unknown,fallback:string)=>validStripeColor(v)?v.toLowerCase():fallback;
const appearance = (value: any) => ({design:validDesign(typeof value==="string"?value:value?.design),stamp:validStamp(value?.stamp),greeting:typeof value?.greeting==="string"?value.greeting:"",localPostmark:value?.localPostmark===true,stripeA:stripeColor(value?.stripeA,"#a9444b"),stripeB:stripeColor(value?.stripeB,"#365b79")});
const publicMemory = (m: Row, value: unknown = null) => ({
  ...appearance(value),
  id: m.id,
  src: `/api/site-content/memory-image/${encodeURIComponent(m.id)}?v=${encodeURIComponent(m.imageKey.slice(0, 8))}`,
  width: m.imageWidth, height: m.imageHeight,
  ...(isVideoType(m.imageType) ? { videoSrc: `/api/site-content/memory-video/${encodeURIComponent(m.id)}?v=${encodeURIComponent(m.imageKey.slice(0, 8))}`, videoType: m.imageType } : {}),
  caption: m.caption, location: m.location, memoryDate: m.memoryDate,
});

const listMemories = () => db.select().from(memories).orderBy(asc(memories.sortOrder), asc(memories.createdAt));

async function readContent() {
  const [rows, settings] = await Promise.all([listMemories(), db.select().from(siteSettings)]);
  const byKey = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return { memories: rows.map(m=>publicMemory(m,byKey[DESIGN_PREFIX+m.id])), facts: byKey.facts ?? null, spotify: byKey.spotify ?? null, record: byKey.record ?? null };
}

async function readBody(req: Request, limit = 64 * 1024) {
  const text = await req.text();
  if (text.length > limit) throw new ValidationError("Request too large");
  try { return JSON.parse(text); } catch { throw new ValidationError("Invalid JSON"); }
}

const intOrNull = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < 20000 ? n : null;
};

async function createMemory(req: Request) {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(memories);
  if (count >= MAX_MEMORIES) throw new ValidationError(`You can pin up to ${MAX_MEMORIES} memories`);
  const length = Number(req.headers.get("content-length") || 0);
  if (length > MAX_IMAGE_BYTES + 64 * 1024) throw new ValidationError("Photo is too large (max 4 MB after compression)");
  const form = await req.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) throw new ValidationError("Choose a photo");
  if (file.size > MAX_IMAGE_BYTES) throw new ValidationError("Photo is too large (max 4 MB after compression)");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImage(bytes);
  if (!type) throw new ValidationError("Only JPEG, PNG or WebP photos are supported");
  const fields = validateMemoryFields({
    caption: form.get("caption"), location: form.get("location"), memoryDate: form.get("memoryDate") || null,
  });
  const id = randomUUID(), imageKey = randomUUID();
  await photos().set(imageKey, bytes.buffer as ArrayBuffer);
  try {
    const [{ next }] = await db.select({ next: sql<number>`coalesce(max(${memories.sortOrder}), -1)::int + 1` }).from(memories);
    const [row] = await db.insert(memories).values({
      id, imageKey, imageType: type, imageWidth: intOrNull(form.get("width")), imageHeight: intOrNull(form.get("height")),
      ...fields, sortOrder: next,
    }).returning();
    return json({ memory: publicMemory(row) }, 201);
  } catch (e) {
    await photos().delete(imageKey).catch(() => {});
    throw e;
  }
}

// Video data is sent in 3 MiB chunks to stay below Netlify's binary request limit.
// The normal memory-image key remains a JPEG poster, preserving existing share URLs.
// Only completed database rows expose video parts publicly.
async function uploadVideoPart(req: Request, id: string, rawPart: string) {
  if (!validUploadId(id) || !/^[0-3]$/.test(rawPart)) throw new ValidationError("Invalid upload");
  if (Number(req.headers.get("content-length") || 0) > VIDEO_CHUNK_BYTES) throw new ValidationError("Video part is too large");
  const bytes = await req.arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > VIDEO_CHUNK_BYTES) throw new ValidationError("Video part is too large or empty");
  await videos().set(partKey("tmp-"+id, Number(rawPart)), bytes);
  return json({ok:true});
}

async function clearVideoParts(id: string) {
  await Promise.all(Array.from({length:Math.ceil(MAX_VIDEO_BYTES / VIDEO_CHUNK_BYTES)}, (_, i) => videos().delete(partKey(id, i)).catch(() => {})));
}

async function createVideoMemory(req: Request) {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(memories);
  if (count >= MAX_MEMORIES) throw new ValidationError(`You can pin up to ${MAX_MEMORIES} memories`);
  if (Number(req.headers.get("content-length") || 0) > MAX_IMAGE_BYTES + 64*1024) throw new ValidationError("Poster is too large");
  const form = await req.formData(), uploadId = form.get("uploadId");
  if (!validUploadId(uploadId)) throw new ValidationError("Invalid upload");
  const pending = "tmp-"+uploadId, size = Number(form.get("size")), lengths = videoParts(size);
  const poster = form.get("poster");
  if (!(poster instanceof File) || poster.size > MAX_IMAGE_BYTES) throw new ValidationError("Choose a video with a valid poster");
  const posterBytes = new Uint8Array(await poster.arrayBuffer());
  if (sniffImage(posterBytes) !== "image/jpeg") throw new ValidationError("Invalid video poster");
  const fields = validateMemoryFields({ caption: form.get("caption"), location: form.get("location"), memoryDate: form.get("memoryDate") || null });
  const id = randomUUID(), imageKey = randomUUID();
  const parts = await Promise.all(lengths.map((_, i) => videos().get(partKey(pending,i),{type:"arrayBuffer"})));
  if (parts.some((part,i) => !part || part.byteLength!==lengths[i])) throw new ValidationError("Video upload incomplete. Try again.");
  const type = sniffVideo(new Uint8Array(parts[0]!));
  if (!type) throw new ValidationError("Use an MP4, MOV or WebM video");
  try {
    await Promise.all(parts.map((part,i) => videos().set(partKey(imageKey,i), part!)));
    await videos().setJSON(manifestKey(imageKey),{size,type});
    await photos().set(imageKey, posterBytes.buffer as ArrayBuffer);
    const [{ next }] = await db.select({ next: sql<number>`coalesce(max(${memories.sortOrder}), -1)::int + 1` }).from(memories);
    const [row] = await db.insert(memories).values({
      id, imageKey, imageType:type, imageWidth:intOrNull(form.get("width")), imageHeight:intOrNull(form.get("height")), ...fields, sortOrder:next,
    }).returning();
    return json({memory:publicMemory(row)},201);
  } catch(e) {
    await Promise.all([clearVideoParts(imageKey),videos().delete(manifestKey(imageKey)).catch(()=>{}),photos().delete(imageKey).catch(()=>{})]);
    throw e;
  } finally { await clearVideoParts(pending); }
}

async function serveVideo(req: Request, id: string) {
  const [row] = await db.select().from(memories).where(eq(memories.id,id)).limit(1);
  if (!row || !isVideoType(row.imageType)) return new Response("Not found",{status:404});
  const store = videos();
  const manifest = await store.get(manifestKey(row.imageKey),{type:"json"});
  if (!manifest || manifest.type !== row.imageType || !Number.isSafeInteger(manifest.size) || manifest.size<16 || manifest.size>MAX_VIDEO_BYTES)
    return new Response("Not found",{status:404});
  const size = manifest.size;
  const range = videoRange(req.headers.get("range"),size);
  const headers = new Headers({"Content-Type":row.imageType,"Accept-Ranges":"bytes","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"});
  if (!range) { headers.set("Content-Range",`bytes */${size}`); return new Response(null,{status:416,headers}); }
  const {start,end,partial} = range;
  headers.set("Content-Length",String(end-start+1));
  if (partial) headers.set("Content-Range",`bytes ${start}-${end}/${size}`);
  if (req.method==="HEAD") return new Response(null,{status:partial?206:200,headers});
  let next=Math.floor(start/VIDEO_CHUNK_BYTES), last=Math.floor(end/VIDEO_CHUNK_BYTES);
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (next>last) {controller.close();return;}
      try {
        const i=next++, data=await store.get(partKey(row.imageKey,i),{type:"arrayBuffer"});
        if (!data) throw new Error("Missing video part");
        const offset=i*VIDEO_CHUNK_BYTES;
        controller.enqueue(new Uint8Array(data,Math.max(0,start-offset),Math.min(data.byteLength,end-offset+1)-Math.max(0,start-offset)));
        if (next>last) controller.close();
      } catch(e) {controller.error(e);}
    },
  });
  return new Response(body,{status:partial?206:200,headers});
}

async function updateMemory(req: Request, id: string) {
  const body = await readBody(req), fields = validateMemoryFields(body);
  if (body.design !== undefined && validDesign(body.design)!==body.design) throw new ValidationError("Unknown postcard design");
  if (body.stamp !== undefined && validStamp(body.stamp)!==body.stamp) throw new ValidationError("Unknown postcard stamp");
  for(const color of [body.stripeA,body.stripeB])if(color!==undefined&&!validStripeColor(color))throw new ValidationError("Invalid stripe color");
  const greeting=body.greeting===undefined?undefined:cleanText(body.greeting,55);
  if(body.localPostmark!==undefined&&typeof body.localPostmark!=="boolean")throw new ValidationError("Invalid postmark option");
  return await db.transaction(async tx=>{
    const [row] = await tx.update(memories).set({ ...fields, updatedAt: new Date() }).where(eq(memories.id, id)).returning();
    if (!row) return fail(404,"Memory not found");
    const key=DESIGN_PREFIX+id;
    const [setting]=await tx.select().from(siteSettings).where(eq(siteSettings.key,key));
    const value=appearance(setting?.value);
    if(body.design!==undefined)value.design=body.design;
    if(body.stamp!==undefined)value.stamp=body.stamp;
    if(greeting!==undefined)value.greeting=greeting;
    if(body.localPostmark!==undefined)value.localPostmark=body.localPostmark;
    if(body.stripeA!==undefined)value.stripeA=body.stripeA.toLowerCase();
    if(body.stripeB!==undefined)value.stripeB=body.stripeB.toLowerCase();
    if(body.design!==undefined||body.stamp!==undefined||greeting!==undefined||body.localPostmark!==undefined||body.stripeA!==undefined||body.stripeB!==undefined)await tx.insert(siteSettings).values({key,value}).onConflictDoUpdate({target:siteSettings.key,set:{value,updatedAt:new Date()}});
    return json({memory:publicMemory(row,value)});
  });
}

async function deleteMemory(id: string) {
  const [row] = await db.delete(memories).where(eq(memories.id, id)).returning();
  if (!row) return fail(404, "Memory not found");
  await db.delete(siteSettings).where(eq(siteSettings.key,DESIGN_PREFIX+id));
  await photos().delete(row.imageKey).catch(() => {});
  if (isVideoType(row.imageType)) await Promise.all([clearVideoParts(row.imageKey), videos().delete(manifestKey(row.imageKey)).catch(()=>{})]);
  return json({ ok: true });
}

async function reorder(req: Request) {
  const { ids } = await readBody(req);
  if (!Array.isArray(ids) || ids.some((x) => typeof x !== "string")) throw new ValidationError("Expected a list of memory ids");
  const existing = new Set((await db.select({ id: memories.id }).from(memories)).map((r) => r.id));
  if (ids.length !== existing.size || new Set(ids).size !== ids.length || ids.some((id) => !existing.has(id)))
    throw new ValidationError("The memory list changed. Refresh and try again.");
  await db.transaction(async (tx) => {
    for (const [i, id] of ids.entries()) await tx.update(memories).set({ sortOrder: i }).where(eq(memories.id, id));
  });
  return json({ memories: (await readContent()).memories });
}

async function serveImage(req: Request, id: string) {
  const [row] = await db.select().from(memories).where(eq(memories.id, id)).limit(1);
  if (!row) return new Response("Not found", { status: 404 });
  const data = await photos().get(row.imageKey, { type: "arrayBuffer" });
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(req.method === "HEAD" ? null : data, {
    headers: {
      "Content-Type": isVideoType(row.imageType) ? "image/jpeg" : row.imageType, "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'",
    },
  });
}

export default async (req: Request) => {
  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  const parts = path.split("/").slice(3).map(decodeURIComponent); // after /api/site-content
  const method = req.method;
  try {
    if (parts.length === 0 && (method === "GET" || method === "HEAD")) return json(await readContent());
    if (parts[0] === "memory-image" && parts[1] && (method === "GET" || method === "HEAD")) return await serveImage(req, parts[1]);

    if (parts[0] === "memory-video" && parts.length === 2 && (method === "GET" || method === "HEAD")) return await serveVideo(req,parts[1]);

    // Everything below changes content and needs the authorized admin.
    if (method === "GET" || method === "HEAD") return fail(404, "Not found");
    if (!["POST", "PATCH", "PUT", "DELETE"].includes(method)) return fail(405, "Method not allowed");
    await requireAdmin(req);

    if (parts[0] === "video-upload" && parts.length === 3 && method === "PUT") return await uploadVideoPart(req,parts[1],parts[2]);
    if (parts[0] === "video-upload" && parts.length === 2 && method === "DELETE") {
      if (!validUploadId(parts[1])) throw new ValidationError("Invalid upload");
      await clearVideoParts("tmp-"+parts[1]); return json({ok:true});
    }
    if (parts[0] === "memories" && parts[1] === "video" && parts.length === 2 && method === "POST") return await createVideoMemory(req);
    if (parts[0] === "memories" && parts.length === 1 && method === "POST") return await createMemory(req);
    if (parts[0] === "memories" && parts[1] === "order" && method === "PUT") return await reorder(req);
    if (parts[0] === "memories" && parts[1] && parts.length === 2 && method === "PATCH") return await updateMemory(req, parts[1]);
    if (parts[0] === "memories" && parts[1] && parts.length === 2 && method === "DELETE") return await deleteMemory(parts[1]);
    if (parts[0] === "settings" && SETTINGS[parts[1]] && parts.length === 2) {
      const key = parts[1];
      if (method === "PUT") {
        const value = SETTINGS[key](await readBody(req));
        await db.insert(siteSettings).values({ key, value }).onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
        return json({ [key]: value });
      }
      if (method === "DELETE") {
        await db.delete(siteSettings).where(eq(siteSettings.key, key));
        return json({ [key]: null });
      }
    }
    return fail(404, "Not found");
  } catch (e) {
    if (e instanceof AuthError) return fail(401, "Sign in with the authorized admin account.");
    if (e instanceof ValidationError) return fail(400, e.message);
    console.error("site-content error", e instanceof Error ? e.message : e);
    return fail(500, "Something went wrong. Please try again.");
  }
};

export const config: Config = { path: ["/api/site-content", "/api/site-content/*"] };
