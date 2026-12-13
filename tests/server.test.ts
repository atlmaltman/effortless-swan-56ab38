import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createSign } from "node:crypto";
import { verifyFirebaseToken, requireAdmin, ADMIN_UID, FIREBASE_PROJECT_ID } from "../lib/firebase-auth.ts";
import { cleanText, cleanDate, parseSpotify, validateFacts, validateMemoryFields, sniffImage } from "../lib/content.ts";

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
