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
  MAX_IMAGE_BYTES, MAX_MEMORIES, ValidationError, sniffImage, validateFacts, validateMemoryFields, validateSpotify,
} from "../../lib/content.js";

const SETTINGS: Record<string, (v: unknown) => unknown> = { facts: validateFacts, spotify: validateSpotify };
const photos = () => getStore("memories");
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
const fail = (status: number, error: string) => json({ error }, status);

type Row = typeof memories.$inferSelect;
const publicMemory = (m: Row) => ({
  id: m.id,
  src: `/api/site-content/memory-image/${encodeURIComponent(m.id)}?v=${encodeURIComponent(m.imageKey.slice(0, 8))}`,
  width: m.imageWidth, height: m.imageHeight,
  caption: m.caption, location: m.location, memoryDate: m.memoryDate,
});

const listMemories = () => db.select().from(memories).orderBy(asc(memories.sortOrder), asc(memories.createdAt));

async function readContent() {
  const [rows, settings] = await Promise.all([listMemories(), db.select().from(siteSettings)]);
  const byKey = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return { memories: rows.map(publicMemory), facts: byKey.facts ?? null, spotify: byKey.spotify ?? null };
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

async function updateMemory(req: Request, id: string) {
  const fields = validateMemoryFields(await readBody(req));
  const [row] = await db.update(memories).set({ ...fields, updatedAt: new Date() }).where(eq(memories.id, id)).returning();
  return row ? json({ memory: publicMemory(row) }) : fail(404, "Memory not found");
}

async function deleteMemory(id: string) {
  const [row] = await db.delete(memories).where(eq(memories.id, id)).returning();
  if (!row) return fail(404, "Memory not found");
  await photos().delete(row.imageKey).catch(() => {});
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
  return json({ memories: (await listMemories()).map(publicMemory) });
}

async function serveImage(req: Request, id: string) {
  const [row] = await db.select().from(memories).where(eq(memories.id, id)).limit(1);
  if (!row) return new Response("Not found", { status: 404 });
  const data = await photos().get(row.imageKey, { type: "arrayBuffer" });
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(req.method === "HEAD" ? null : data, {
    headers: {
      "Content-Type": row.imageType, "Cache-Control": "public, max-age=31536000, immutable",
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

    // Everything below changes content and needs the authorized admin.
    if (method === "GET" || method === "HEAD") return fail(404, "Not found");
    if (!["POST", "PATCH", "PUT", "DELETE"].includes(method)) return fail(405, "Method not allowed");
    await requireAdmin(req);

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
