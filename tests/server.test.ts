import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createSign } from "node:crypto";
import { verifyFirebaseToken, requireAdmin, ADMIN_UID, FIREBASE_PROJECT_ID } from "../lib/firebase-auth.ts";
import { cleanText, cleanDate, parseSpotify, validateRecord, validateFacts, validateMemoryFields, sniffImage } from "../lib/content.ts";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const other = generateKeyPairSync("rsa", { modulusLength: 2048 });
const keys = async () => new Map([["k1", publicKey]]);
const now = Date.now();
function token(claims: Record<string, unknown> = {}, { kid = "k1", key = privateKey, alg = "RS256" } = {}) {
  const t = Math.floor(now / 1000);
  const h = Buffer.from(JSON.stringify({ alg, kid, typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify({ aud: FIREBASE_PROJECT_ID, iss: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`, sub: ADMIN_UID, iat: t - 10, exp: t + 3600, auth_time: t - 10, ...claims })).toString("base64url");
  const sig = createSign("RSA-SHA256").update(h + "." + p).sign(key).toString("base64url");
  return `${h}.${p}.${sig}`;
}
const req = (t?: string) => new Request("https://x/api", { headers: t ? { authorization: "Bearer " + t } : {} });

test("accepts a valid admin token", async () => {
  const c = await requireAdmin(req(token()), { getKeys: keys, now });
  assert.equal(c.sub, ADMIN_UID);
});
test("rejects missing, malformed, forged and wrong-claim tokens", async () => {
  const bad = [undefined, "abc", token({}, { key: other.privateKey }), token({}, { kid: "nope" }), token({}, { alg: "HS256" }),
    token({ aud: "other-project" }), token({ iss: "https://evil" }), token({ exp: Math.floor(now / 1000) - 600 }),
    token({ iat: Math.floor(now / 1000) + 600 }), token({ sub: "someone-else" })];
  for (const t of bad) await assert.rejects(requireAdmin(req(t), { getKeys: keys, now }));
});
test("tampered payload fails signature", async () => {
  const [h, , s] = token().split(".");
  const p = Buffer.from(JSON.stringify({ sub: ADMIN_UID, aud: FIREBASE_PROJECT_ID })).toString("base64url");
  await assert.rejects(verifyFirebaseToken(`${h}.${p}.${s}`, { getKeys: keys, now }));
});

test("cleanText strips control chars, trims and limits", () => {
  assert.equal(cleanText("  hi\u0000 <b>there</b>‮ ", 50), "hi <b>there</b>");
  assert.equal(cleanText("a\r\n\r\n\r\n\r\nb", 50, { multiline: true }), "a\n\nb");
  assert.throws(() => cleanText("x".repeat(11), 10));
  assert.throws(() => cleanText({}, 10));
});
test("dates", () => {
  assert.equal(cleanDate("2024-06-19"), "2024-06-19");
  assert.equal(cleanDate(""), null);
  for (const d of ["2024-02-30", "19-06-2024", "2024-6-1", "3000-01-01"]) assert.throws(() => cleanDate(d));
});
test("spotify links", () => {
  const id = "37i9dQZF1DXcBWIGoYBM5M";
  assert.deepEqual(parseSpotify(`https://open.spotify.com/playlist/${id}?si=abc`), { type: "playlist", id });
  assert.deepEqual(parseSpotify(`https://open.spotify.com/intl-de/track/${id}`), { type: "track", id });
  assert.deepEqual(parseSpotify(`https://open.spotify.com/embed/album/${id}`), { type: "album", id });
  assert.deepEqual(parseSpotify(`spotify:artist:${id}`), { type: "artist", id });
  for (const u of [`http://open.spotify.com/track/${id}`, `https://evil.com/track/${id}`, `https://open.spotify.com.evil.com/track/${id}`,
    "javascript:alert(1)", `https://open.spotify.com/user/${id}`, "https://open.spotify.com/track/short"]) assert.throws(() => parseSpotify(u), u);
});
test("facts validation", () => {
  const ok = { favorites: ["a", " ", "b"], originStory: "o", happyPlace: "h", moods: ["m"], traits: ["x", "y", "z"], creative: ["1", "2", "3"] };
  assert.deepEqual(validateFacts(ok).favorites, ["a", "b"]);
  assert.throws(() => validateFacts({ ...ok, traits: ["x", "y"] }));
  assert.throws(() => validateFacts({ ...ok, originStory: "" }));
  assert.throws(() => validateFacts({ ...ok, favorites: "nope" }));
});
test("memory fields and image sniffing", () => {
  assert.deepEqual(validateMemoryFields({ caption: " Hi ", location: "ATL", memoryDate: "" }), { caption: "Hi", location: "ATL", memoryDate: null });
  assert.equal(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0])), "image/jpeg");
  assert.equal(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "image/png");
  assert.equal(sniffImage(new TextEncoder().encode("RIFF1234WEBPVP8 ")), "image/webp");
  assert.equal(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>")), null);
});

import { MAX_VIDEO_BYTES, VIDEO_CHUNK_BYTES, sniffVideo, isVideoType, videoParts, validUploadId, videoRange } from "../lib/content.ts";
test("video size, type, and chunk validation", ()=>{
  const mp4=new Uint8Array(32);mp4.set(new TextEncoder().encode("ftypisom"),4);
  assert.equal(sniffVideo(mp4),"video/mp4");
  mp4.set(new TextEncoder().encode("qt  "),8);
  assert.equal(sniffVideo(mp4),"video/quicktime");
  const webm=new Uint8Array(20);webm.set([0x1a,0x45,0xdf,0xa3]);
  assert.equal(sniffVideo(webm),"video/webm");
  assert.equal(sniffVideo(new TextEncoder().encode("<html><script>hello")),null);
  assert.equal(isVideoType("text/html"),false);
  assert.deepEqual(videoParts(VIDEO_CHUNK_BYTES+12),[VIDEO_CHUNK_BYTES,12]);
  assert.equal(videoParts(MAX_VIDEO_BYTES).length,4);
  assert.throws(()=>videoParts(MAX_VIDEO_BYTES+1));
  assert.equal(validUploadId("../x"),false);
  assert.equal(validUploadId("12345678-1234-4234-9234-123456789abc"),true);
});
test("video byte ranges and Safari media probe",()=>{
  assert.deepEqual(videoRange(null,100),{start:0,end:99,partial:false});
  assert.deepEqual(videoRange("bytes=0-1",100),{start:0,end:1,partial:true});
  assert.deepEqual(videoRange("bytes=4-",100),{start:4,end:99,partial:true});
  assert.deepEqual(videoRange("bytes=-12",100),{start:88,end:99,partial:true});
  assert.deepEqual(videoRange("bytes=10-500",100),{start:10,end:99,partial:true});
  for(const bad of ["bytes=100-","bytes=12-1","bytes=0-1,4-5","bytes=-0","bytes=-","garbage"])assert.equal(videoRange(bad,100),null);
});

test("record message is separate, plain text and limited", () => {
  assert.deepEqual(validateRecord({message:"  Music   is life!  "}), {message:"Music is life!"});
  assert.deepEqual(validateRecord({message:""}), {message:""});
  assert.throws(()=>validateRecord({message:"x".repeat(65)}));
  assert.throws(()=>validateRecord({message:{html:"no"}}));
  assert.throws(()=>validateRecord(null));
});

import {validateMediaFrame,DEFAULT_MEDIA_FRAME,VIDEO_V2_PART_BYTES,videoPartsV2} from "../lib/content.ts";
test("postcard framing validates bounds without changing existing defaults",()=>{
  assert.deepEqual(validateMediaFrame(DEFAULT_MEDIA_FRAME),DEFAULT_MEDIA_FRAME);
  assert.deepEqual(validateMediaFrame({fit:"cover",x:12.345,y:85,zoom:1.457}),{fit:"cover",x:12.35,y:85,zoom:1.46});
  for(const frame of [{fit:"stretch",x:50,y:50,zoom:1},{fit:"contain",x:-1,y:50,zoom:1},{fit:"cover",x:50,y:101,zoom:1},{fit:"cover",x:50,y:50,zoom:3.01},{fit:"cover",x:"50",y:50,zoom:1},null])assert.throws(()=>validateMediaFrame(frame));
});
test("v2 smaller retryable chunks preserve old video chunk size",()=>{
  assert.equal(VIDEO_CHUNK_BYTES,3*1024*1024);
  assert.equal(VIDEO_V2_PART_BYTES,2*1024*1024);
  assert.equal(videoPartsV2(MAX_VIDEO_BYTES).length,6);
  assert.deepEqual(videoPartsV2(VIDEO_V2_PART_BYTES+12),[VIDEO_V2_PART_BYTES,12]);
  assert.throws(()=>videoPartsV2(MAX_VIDEO_BYTES+1));
});
