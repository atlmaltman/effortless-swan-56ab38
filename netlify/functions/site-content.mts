// Editable homepage content: "Memories I've Made" postcards, personal facts and the Spotify embed.
// Reads are public; every write requires the site's existing Firebase admin sign-in (verified server-side).
import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { asc, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "../../db/index.js";
import { memories, siteSettings } from "../../db/schema.js";
import { AuthError, requireAdmin } from "../../lib/firebase-auth.js";
import { DESIGN_PREFIX, validDesign, validStamp, validStripeColor, appearance, publicMemory } from "../../lib/public-memory.js";
import {
  MAX_IMAGE_BYTES, MAX_MEMORIES, ValidationError, cleanText, sniffImage, validateFacts, validateMemoryFields, validateSpotify, validateRecord,
  MAX_VIDEO_BYTES, VIDEO_CHUNK_BYTES, isVideoType, sniffVideo, validUploadId, videoParts, videoRange, VIDEO_V2_PART_BYTES, videoPartsV2, validateMediaFrame,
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

const parseFrame = (value:FormDataEntryValue|null)=>{if(value===null)return undefined;try{return validateMediaFrame(JSON.parse(String(value)))}catch{throw new ValidationError("Invalid media frame")}};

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
  const id = randomUUID(), imageKey = randomUUID(), mediaFrame=parseFrame(form.get("mediaFrame"));
  await photos().set(imageKey, bytes.buffer as ArrayBuffer);
  try {
    const row = await db.transaction(async tx=>{
      const [{ next }] = await tx.select({ next: sql<number>`coalesce(max(${memories.sortOrder}), -1)::int + 1` }).from(memories);
      const [row] = await tx.insert(memories).values({id,imageKey,imageType:type,imageWidth:intOrNull(form.get("width")),imageHeight:intOrNull(form.get("height")),...fields,sortOrder:next}).returning();
      if(mediaFrame)await tx.insert(siteSettings).values({key:DESIGN_PREFIX+id,value:{mediaFrame}});
      return row;
    });
    return json({ memory: publicMemory(row,{mediaFrame}) }, 201);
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

async function clearVideoParts(id: string, chunkBytes=VIDEO_CHUNK_BYTES) {
  await Promise.all(Array.from({length:Math.ceil(MAX_VIDEO_BYTES / chunkBytes)}, (_, i) => videos().delete(partKey(id, i)).catch(() => {})));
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


// V2 uploads are written once to their final, unlisted storage keys. A postcard is
// public only after its database row exists. The retryable finalization no longer
// downloads and recopies every video part within one serverless invocation.
const v2Key=(id:string)=>"v2-"+id;
async function uploadVideoPartV2(req:Request,id:string,rawPart:string){
  if(!validUploadId(id)||!/^[0-5]$/.test(rawPart))throw new ValidationError("Invalid upload part");
  if(Number(req.headers.get("content-length")||0)>VIDEO_V2_PART_BYTES)throw new ValidationError("Video part too large");
  const bytes=await req.arrayBuffer();if(!bytes.byteLength||bytes.byteLength>VIDEO_V2_PART_BYTES)throw new ValidationError("Video part too large or empty");
  const type=rawPart==="0"?sniffVideo(new Uint8Array(bytes)):null;
  if(rawPart==="0"&&!type)throw new ValidationError("Use an MP4, MOV or WebM clip");
  const [existing]=await db.select({id:memories.id}).from(memories).where(eq(memories.id,id)).limit(1);
  if(existing)return fail(409,"This video is already saved");
  await videos().set(partKey(v2Key(id),Number(rawPart)),bytes,{metadata:{bytes:bytes.byteLength,type}});
  return json({ok:true,bytes:bytes.byteLength});
}
async function abandonVideoV2(id:string){
  if(!validUploadId(id))throw new ValidationError("Invalid upload");
  const [saved]=await db.select({id:memories.id}).from(memories).where(eq(memories.id,id)).limit(1);
  if(!saved){const key=v2Key(id);await Promise.all([clearVideoParts(key,VIDEO_V2_PART_BYTES),videos().delete(manifestKey(key)).catch(()=>{}),photos().delete(key).catch(()=>{})])}
  return json({ok:true});
}
async function createVideoMemoryV2(req:Request){
  if(Number(req.headers.get("content-length")||0)>MAX_IMAGE_BYTES+64*1024)throw new ValidationError("Poster is too large");
  const form=await req.formData(), id=form.get("uploadId");if(!validUploadId(id))throw new ValidationError("Invalid upload");
  const imageKey=v2Key(id),[existing]=await db.select().from(memories).where(eq(memories.id,id)).limit(1);
  if(existing){if(existing.imageKey!==imageKey||!isVideoType(existing.imageType))return fail(409,"Upload ID already used");const [old]=await db.select().from(siteSettings).where(eq(siteSettings.key,DESIGN_PREFIX+id));return json({memory:publicMemory(existing,old?.value)},200)}
  const [{count}]=await db.select({count:sql<number>`count(*)::int`}).from(memories);
  if(count>=MAX_MEMORIES)throw new ValidationError(`You can pin up to ${MAX_MEMORIES} memories`);
  const size=Number(form.get("size")),lengths=videoPartsV2(size),poster=form.get("poster"),mediaFrame=parseFrame(form.get("mediaFrame"));
  if(!(poster instanceof File)||poster.size>MAX_IMAGE_BYTES)throw new ValidationError("Choose a valid video cover");
  const posterBytes=await poster.arrayBuffer();if(sniffImage(new Uint8Array(posterBytes))!=="image/jpeg")throw new ValidationError("Invalid video cover");
  const metadata=await Promise.all(lengths.map((_,i)=>videos().getMetadata(partKey(imageKey,i))));
  if(metadata.some((part,i)=>!part||part.metadata?.bytes!==lengths[i]))throw new ValidationError("Video upload incomplete. Retry the upload.");
  const type=metadata[0]?.metadata?.type;if(typeof type!=="string"||!isVideoType(type))throw new ValidationError("Unsupported clip");
  await Promise.all([videos().setJSON(manifestKey(imageKey),{size,type,chunkBytes:VIDEO_V2_PART_BYTES}),photos().set(imageKey,posterBytes)]);
  const row=await db.transaction(async tx=>{
    const [{next}]=await tx.select({next:sql<number>`coalesce(max(${memories.sortOrder}),-1)::int+1`}).from(memories);
    const [created]=await tx.insert(memories).values({id,imageKey,imageType:type,imageWidth:intOrNull(form.get("width")),imageHeight:intOrNull(form.get("height")),...validateMemoryFields({}),sortOrder:next}).onConflictDoNothing({target:memories.id}).returning();
    if(created&&mediaFrame)await tx.insert(siteSettings).values({key:DESIGN_PREFIX+id,value:{mediaFrame}});
    if(created)return created;
    const [saved]=await tx.select().from(memories).where(eq(memories.id,id));return saved;
  });
  return json({memory:publicMemory(row,{mediaFrame})},201);
}
async function serveVideo(req: Request, id: string) {
  const [row] = await db.select().from(memories).where(eq(memories.id,id)).limit(1);
  if (!row || !isVideoType(row.imageType)) return new Response("Not found",{status:404});
  const store = videos();
  const manifest = await store.get(manifestKey(row.imageKey),{type:"json"});
  if (!manifest || manifest.type !== row.imageType || !Number.isSafeInteger(manifest.size) || manifest.size<16 || manifest.size>MAX_VIDEO_BYTES)
    return new Response("Not found",{status:404});
  const size = manifest.size, chunkBytes = manifest.chunkBytes===VIDEO_V2_PART_BYTES?VIDEO_V2_PART_BYTES:VIDEO_CHUNK_BYTES;
  const range = videoRange(req.headers.get("range"),size);
  const headers = new Headers({"Content-Type":row.imageType,"Accept-Ranges":"bytes","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"});
  if (!range) { headers.set("Content-Range",`bytes */${size}`); return new Response(null,{status:416,headers}); }
  const {start,end,partial} = range;
  headers.set("Content-Length",String(end-start+1));
  if (partial) headers.set("Content-Range",`bytes ${start}-${end}/${size}`);
  if (req.method==="HEAD") return new Response(null,{status:partial?206:200,headers});
  let next=Math.floor(start/chunkBytes), last=Math.floor(end/chunkBytes);
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (next>last) {controller.close();return;}
      try {
        const i=next++, data=await store.get(partKey(row.imageKey,i),{type:"arrayBuffer"});
        if (!data) throw new Error("Missing video part");
        const offset=i*chunkBytes;
        controller.enqueue(new Uint8Array(data,Math.max(0,start-offset),Math.min(data.byteLength,end-offset+1)-Math.max(0,start-offset)));
        if (next>last) controller.close();
      } catch(e) {controller.error(e);}
    },
  });
  return new Response(body,{status:partial?206:200,headers});
}

// Journal videos use the existing private blob store and authenticated upload path.
// Public playback is permitted only when a published Firestore journal entry references the clip.
const journalKey=(id:string)=>"journal-"+id;
async function uploadJournalPart(req:Request,id:string,part:string){
 if(!validUploadId(id)||!/^[0-5]$/.test(part))throw new ValidationError("Invalid video part");
 const key=journalKey(id);
 if(await videos().getMetadata(manifestKey(key)))return fail(409,"Video has already been saved.");
 if(Number(req.headers.get("content-length")||0)>VIDEO_V2_PART_BYTES)throw new ValidationError("Video part too large");
 const bytes=await req.arrayBuffer();
 if(!bytes.byteLength||bytes.byteLength>VIDEO_V2_PART_BYTES)throw new ValidationError("Video part too large or empty");
 const type=part==="0"?sniffVideo(new Uint8Array(bytes)):null;
 if(part==="0"&&!type)throw new ValidationError("Choose an MP4, MOV or WebM video");
 await videos().set(partKey(key,Number(part)),bytes,{metadata:{bytes:bytes.byteLength,type}});
 return json({ok:true});
}
async function finalizeJournalVideo(req:Request,id:string){
 if(!validUploadId(id))throw new ValidationError("Invalid video");
 const key=journalKey(id),body=await readBody(req,1024),size=Number(body.size),lengths=videoPartsV2(size);
 const existing=await videos().get(manifestKey(key),{type:"json"});
 if(existing)return existing.size===size?json({id}):fail(409,"Video has already been saved.");
 const parts=await Promise.all(lengths.map((_,i)=>videos().getMetadata(partKey(key,i))));
 if(parts.some((part,i)=>!part||part.metadata?.bytes!==lengths[i]))throw new ValidationError("Upload incomplete. Try again.");
 const type=parts[0]?.metadata?.type;
 if(typeof type!=="string"||!isVideoType(type))throw new ValidationError("Unsupported video");
 await videos().setJSON(manifestKey(key),{size,type,chunkBytes:VIDEO_V2_PART_BYTES});
 return json({id},201);
}
async function abandonJournalVideo(id:string){
 if(!validUploadId(id))throw new ValidationError("Invalid video");
 const key=journalKey(id);
 if(!(await videos().getMetadata(manifestKey(key))))await clearVideoParts(key,VIDEO_V2_PART_BYTES);
 return json({ok:true});
}
async function journalVideoPublished(postId:string,id:string){
 if(!/^[A-Za-z0-9_-]{1,128}$/.test(postId))return false;
 const response=await fetch("https://firestore.googleapis.com/v1/projects/the-lukeverse/databases/(default)/documents/posts/"+encodeURIComponent(postId),{signal:AbortSignal.timeout(5000)});
 if(!response.ok)return false;
 const fields=(await response.json()).fields;
 if(fields?.published?.booleanValue!==true)return false;
 try{const content=JSON.parse(fields.contentJson?.stringValue||"null");return content?.version===1&&Array.isArray(content.blocks)&&content.blocks.some((b:any)=>b?.type==="photos"&&Array.isArray(b.photos)&&b.photos.some((p:any)=>p?.videoId===id))}
 catch{return false}
}
async function serveJournalVideo(req:Request,id:string,postId?:string){
 if(!validUploadId(id))return fail(404,"Not found");
 if(postId){if(!(await journalVideoPublished(postId,id)))return fail(404,"Not found")}
 else await requireAdmin(req);
 const store=videos(),key=journalKey(id),manifest=await store.get(manifestKey(key),{type:"json"});
 if(!manifest||!isVideoType(manifest.type)||!Number.isSafeInteger(manifest.size)||manifest.size<16||manifest.size>MAX_VIDEO_BYTES)return fail(404,"Not found");
 const size=manifest.size,chunk=VIDEO_V2_PART_BYTES,range=videoRange(req.headers.get("range"),size);
 const headers=new Headers({"Content-Type":manifest.type,"Accept-Ranges":"bytes","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"});
 if(!range){headers.set("Content-Range","bytes */"+size);return new Response(null,{status:416,headers})}
 const {start,end,partial}=range;headers.set("Content-Length",String(end-start+1));if(partial)headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
 if(req.method==="HEAD")return new Response(null,{status:partial?206:200,headers});
 let next=Math.floor(start/chunk),last=Math.floor(end/chunk);
 const body=new ReadableStream<Uint8Array>({async pull(controller){
   if(next>last){controller.close();return}
   try{const i=next++,data=await store.get(partKey(key,i),{type:"arrayBuffer"});if(!data)throw Error("Missing video part");const offset=i*chunk;
   controller.enqueue(new Uint8Array(data,Math.max(0,start-offset),Math.min(data.byteLength,end-offset+1)-Math.max(0,start-offset)));if(next>last)controller.close()}
   catch(error){controller.error(error)}
 }});
 return new Response(body,{status:partial?206:200,headers});
}

async function updateMemory(req: Request, id: string) {
  const body = await readBody(req), fields = validateMemoryFields(body);
  if (body.design !== undefined && validDesign(body.design)!==body.design) throw new ValidationError("Unknown postcard design");
  if (body.stamp !== undefined && validStamp(body.stamp)!==body.stamp) throw new ValidationError("Unknown postcard stamp");
  for(const color of [body.stripeA,body.stripeB])if(color!==undefined&&!validStripeColor(color))throw new ValidationError("Invalid stripe color");
  const greeting=body.greeting===undefined?undefined:cleanText(body.greeting,55);
  const mediaFrame=body.mediaFrame===undefined?undefined:validateMediaFrame(body.mediaFrame);
  if(body.localPostmark!==undefined&&typeof body.localPostmark!=="boolean")throw new ValidationError("Invalid postmark option");
  return await db.transaction(async tx=>{
    const [row] = await tx.update(memories).set({ ...fields, updatedAt: new Date() }).where(eq(memories.id, id)).returning();
    if (!row) return fail(404,"Memory not found");
    const key=DESIGN_PREFIX+id;
    const [setting]=await tx.select().from(siteSettings).where(eq(siteSettings.key,key));
    const value=appearance(setting?.value);
    if(mediaFrame!==undefined)value.mediaFrame=mediaFrame;
    if(body.design!==undefined)value.design=body.design;
    if(body.stamp!==undefined)value.stamp=body.stamp;
    if(greeting!==undefined)value.greeting=greeting;
    if(body.localPostmark!==undefined)value.localPostmark=body.localPostmark;
    if(body.stripeA!==undefined)value.stripeA=body.stripeA.toLowerCase();
    if(body.stripeB!==undefined)value.stripeB=body.stripeB.toLowerCase();
    if(mediaFrame!==undefined||body.design!==undefined||body.stamp!==undefined||greeting!==undefined||body.localPostmark!==undefined||body.stripeA!==undefined||body.stripeB!==undefined)await tx.insert(siteSettings).values({key,value}).onConflictDoUpdate({target:siteSettings.key,set:{value,updatedAt:new Date()}});
    return json({memory:publicMemory(row,value)});
  });
}

async function deleteMemory(id: string) {
  const [row] = await db.delete(memories).where(eq(memories.id, id)).returning();
  if (!row) return fail(404, "Memory not found");
  await db.delete(siteSettings).where(eq(siteSettings.key,DESIGN_PREFIX+id));
  await photos().delete(row.imageKey).catch(() => {});
  if (isVideoType(row.imageType)) await Promise.all([clearVideoParts(row.imageKey,row.imageKey.startsWith("v2-")?VIDEO_V2_PART_BYTES:VIDEO_CHUNK_BYTES), videos().delete(manifestKey(row.imageKey)).catch(()=>{})]);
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

    if(parts[0]==="journal-video"&&(method==="GET"||method==="HEAD")){
      if(parts.length===2)return await serveJournalVideo(req,parts[1]);
      if(parts.length===4&&parts[2]==="post")return await serveJournalVideo(req,parts[1],parts[3]);
    }
    // Everything below changes content and needs the authorized admin.
    if (method === "GET" || method === "HEAD") return fail(404, "Not found");
    if (!["POST", "PATCH", "PUT", "DELETE"].includes(method)) return fail(405, "Method not allowed");
    await requireAdmin(req);
    if(parts[0]==="journal-video"&&parts.length===3&&method==="PUT")return await uploadJournalPart(req,parts[1],parts[2]);
    if(parts[0]==="journal-video"&&parts.length===2&&method==="POST")return await finalizeJournalVideo(req,parts[1]);
    if(parts[0]==="journal-video"&&parts.length===2&&method==="DELETE")return await abandonJournalVideo(parts[1]);

    if(parts[0]==="video-upload-v2"&&parts.length===3&&method==="PUT")return await uploadVideoPartV2(req,parts[1],parts[2]);
    if(parts[0]==="video-upload-v2"&&parts.length===2&&method==="DELETE")return await abandonVideoV2(parts[1]);
    if(parts[0]==="memories"&&parts[1]==="video-v2"&&parts.length===2&&method==="POST")return await createVideoMemoryV2(req);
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
