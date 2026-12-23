// Validation and sanitization for editable site content. Everything is stored and returned as plain
// text; the browser renders it with textContent only, so no HTML is ever interpreted.

export class ValidationError extends Error {}

/** Strip control characters / zero-width oddities, collapse runaway whitespace, trim, enforce a length. */
export function cleanText(value: unknown, max: number, { multiline = false } = {}): string {
  if (value == null) return "";
  if (typeof value !== "string") throw new ValidationError("Expected text");
  let s = value.normalize("NFC").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  s = s.trim();
  if ([...s].length > max) throw new ValidationError(`Text is longer than ${max} characters`);
  return s;
}

export function cleanDate(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new ValidationError("Use a valid date");
  const d = new Date(value + "T00:00:00Z");
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) throw new ValidationError("Use a valid date");
  const y = d.getUTCFullYear();
  if (y < 1900 || y > 2100) throw new ValidationError("Use a valid date");
  return value;
}

function list(value: unknown, { min, max, each }: { min: number; max: number; each: number }) {
  if (!Array.isArray(value)) throw new ValidationError("Expected a list");
  const out = value.map((v) => cleanText(v, each)).filter(Boolean);
  if (out.length < min || out.length > max) throw new ValidationError(`Add between ${min} and ${max} entries`);
  return out;
}

export type Facts = {
  favorites: string[]; originStory: string; happyPlace: string; moods: string[]; traits: string[]; creative: string[];
};

export function validateFacts(input: any): Facts {
  if (!input || typeof input !== "object") throw new ValidationError("Expected facts");
  const facts: Facts = {
    favorites: list(input.favorites, { min: 1, max: 12, each: 160 }),
    originStory: cleanText(input.originStory, 300),
    happyPlace: cleanText(input.happyPlace, 300),
    moods: list(input.moods, { min: 1, max: 12, each: 160 }),
    traits: list(input.traits, { min: 3, max: 3, each: 24 }),
    creative: list(input.creative, { min: 3, max: 3, each: 60 }),
  };
  if (!facts.originStory || !facts.happyPlace) throw new ValidationError("Both story answers are required");
  return facts;
}

const SPOTIFY_TYPES = ["track", "album", "playlist", "artist", "episode", "show"] as const;
export type Spotify = { type: (typeof SPOTIFY_TYPES)[number]; id: string; label: string };

/** Accepts open.spotify.com links (incl. /intl-xx/ and /embed/), or spotify:type:id URIs. */
export function parseSpotify(raw: unknown): { type: Spotify["type"]; id: string } {
  const s = cleanText(raw, 500);
  let m = /^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{22})$/.exec(s);
  if (!m) {
    let url: URL;
    try { url = new URL(s); } catch { throw new ValidationError("Paste a Spotify link, e.g. https://open.spotify.com/playlist/…"); }
    if (url.protocol !== "https:" || url.hostname !== "open.spotify.com") throw new ValidationError("Only open.spotify.com links are allowed");
    m = /^\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{22})\/?$/i.exec(url.pathname);
    if (!m) throw new ValidationError("That Spotify link isn't a track, album, playlist, artist, episode or show");
  }
  return { type: m[1].toLowerCase() as Spotify["type"], id: m[2] };
}

export function validateRecord(input: unknown): { message: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ValidationError("Expected a record message");
  return { message: cleanText((input as { message?: unknown }).message, 64) };
}

export function validateSpotify(input: any): Spotify {
  if (!input || typeof input !== "object") throw new ValidationError("Expected Spotify settings");
  return { ...parseSpotify(input.url), label: cleanText(input.label, 80) };
}

export function validateMemoryFields(input: any) {
  return {
    caption: cleanText(input?.caption, 280, { multiline: true }),
    location: cleanText(input?.location, 100),
    memoryDate: cleanDate(input?.memoryDate),
  };
}

/** Detects the image type from magic bytes; never trusts the client-provided type. */
export function sniffImage(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return "image/png";
  if (bytes.length > 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_MEMORIES = 60;

export const VIDEO_CHUNK_BYTES = 3 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 12 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;
export type VideoType = (typeof VIDEO_TYPES)[number];
export const isVideoType = (type: string): type is VideoType => VIDEO_TYPES.includes(type as VideoType);
export const validUploadId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
export function sniffVideo(bytes: Uint8Array): VideoType | null {
  if (bytes.length < 16) return null;
  if ([0x1a, 0x45, 0xdf, 0xa3].every((b, i) => bytes[i] === b)) return "video/webm";
  if (String.fromCharCode(...bytes.slice(4, 8)) === "ftyp") {
    const brand = String.fromCharCode(...bytes.slice(8, 12));
    return brand === "qt  " ? "video/quicktime" : "video/mp4";
  }
  return null;
}
export function videoParts(size: number) {
  if (!Number.isSafeInteger(size) || size < 16 || size > MAX_VIDEO_BYTES)
    throw new ValidationError("Use a video up to 12 MB.");
  return Array.from({ length: Math.ceil(size / VIDEO_CHUNK_BYTES) }, (_, i) => Math.min(VIDEO_CHUNK_BYTES, size - i * VIDEO_CHUNK_BYTES));
}
/** Single HTTP byte ranges, including Safari's bytes=0-1 probe. */
export function videoRange(header: string | null, size: number): { start: number; end: number; partial: boolean } | null {
  if (!header) return { start: 0, end: size - 1, partial: false };
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (!m[1] && !m[2])) return null;
  let start: number, end: number;
  if (!m[1]) { const suffix = Number(m[2]); if (!Number.isSafeInteger(suffix) || suffix <= 0) return null; start = Math.max(0, size - suffix); end = size - 1; }
  else { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) return null;
  return { start, end, partial: true };
}


// Non-destructive framing for saved media. Older postcards retain their original fit.
export type MediaFrame = { fit: "contain"|"cover"; x: number; y: number; zoom: number };
export function validateMediaFrame(value: unknown): MediaFrame {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new ValidationError("Invalid media frame");
  const v = value as Record<string,unknown>;
  if (v.fit!=="contain" && v.fit!=="cover") throw new ValidationError("Choose Fit or Fill");
  const n=(key:string,min:number,max:number)=>{const x=v[key];if(typeof x!=="number"||!Number.isFinite(x)||x<min||x>max)throw new ValidationError("Invalid framing value");return Math.round(x*100)/100};
  return {fit:v.fit,x:n("x",0,100),y:n("y",0,100),zoom:n("zoom",1,3)};
}
export const DEFAULT_MEDIA_FRAME: MediaFrame = {fit:"contain",x:50,y:50,zoom:1};
export const VIDEO_V2_PART_BYTES=2*1024*1024;
export function videoPartsV2(size:number){
  if(!Number.isSafeInteger(size)||size<16||size>MAX_VIDEO_BYTES)throw new ValidationError("Use a clip up to 12 MB");
  return Array.from({length:Math.ceil(size/VIDEO_V2_PART_BYTES)},(_,i)=>Math.min(VIDEO_V2_PART_BYTES,size-i*VIDEO_V2_PART_BYTES));
}
