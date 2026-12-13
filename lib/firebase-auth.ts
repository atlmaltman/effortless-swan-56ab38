// Server-side verification of Firebase Authentication ID tokens.
// The site's existing admin signs in with Firebase Auth (see the journal admin in index.html);
// this checks the same identity on the server before any content is changed.
import { createPublicKey, createVerify, type KeyObject } from "node:crypto";

export const FIREBASE_PROJECT_ID = "the-lukeverse";
// The single authorized admin account (matches the UID the journal admin already enforces).
export const ADMIN_UID = "dss7vqRY5mWaI4tZ217JrZOTAg73";
const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

type Jwk = { kid: string; kty: string; n: string; e: string; alg?: string };
let cache: { keys: Map<string, KeyObject>; expires: number } | null = null;

async function loadKeys(): Promise<Map<string, KeyObject>> {
  if (cache && cache.expires > Date.now()) return cache.keys;
  const res = await fetch(JWKS_URL, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error("Unable to load signing keys");
  const body = (await res.json()) as { keys: Jwk[] };
  const keys = new Map<string, KeyObject>();
  for (const k of body.keys || []) {
    if (k.kty === "RSA" && k.kid) keys.set(k.kid, createPublicKey({ key: { kty: "RSA", n: k.n, e: k.e }, format: "jwk" }));
  }
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") || "")?.[1] || 3600);
  cache = { keys, expires: Date.now() + Math.min(maxAge, 6 * 3600) * 1000 };
  return keys;
}

const b64json = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8"));

export class AuthError extends Error {}

/** Verifies a Firebase ID token. `getKeys` is injectable for tests. */
export async function verifyFirebaseToken(
  token: string,
  opts: { getKeys?: () => Promise<Map<string, KeyObject>>; now?: number } = {},
) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new AuthError("Malformed token");
  let header: any, payload: any;
  try { header = b64json(parts[0]); payload = b64json(parts[1]); } catch { throw new AuthError("Malformed token"); }
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new AuthError("Unexpected token algorithm");
  const keys = await (opts.getKeys || loadKeys)();
  const key = keys.get(header.kid);
  if (!key) throw new AuthError("Unknown signing key");
  const verifier = createVerify("RSA-SHA256");
  verifier.update(parts[0] + "." + parts[1]);
  if (!verifier.verify(key, Buffer.from(parts[2], "base64url"))) throw new AuthError("Invalid signature");
  const now = Math.floor((opts.now ?? Date.now()) / 1000), skew = 60;
  if (payload.aud !== FIREBASE_PROJECT_ID) throw new AuthError("Wrong audience");
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) throw new AuthError("Wrong issuer");
  if (typeof payload.sub !== "string" || !payload.sub) throw new AuthError("Missing subject");
  if (typeof payload.exp !== "number" || payload.exp < now - skew) throw new AuthError("Token expired");
  if (typeof payload.iat !== "number" || payload.iat > now + skew) throw new AuthError("Token issued in the future");
  if (typeof payload.auth_time === "number" && payload.auth_time > now + skew) throw new AuthError("Invalid auth time");
  return payload as { sub: string; email?: string };
}

/** Returns the admin's claims or throws AuthError. */
export async function requireAdmin(req: Request, opts?: Parameters<typeof verifyFirebaseToken>[1]) {
  const m = /^Bearer\s+(\S+)$/i.exec(req.headers.get("authorization") || "");
  if (!m) throw new AuthError("Sign in required");
  const claims = await verifyFirebaseToken(m[1], opts);
  if (claims.sub !== ADMIN_UID) throw new AuthError("Not authorized");
  return claims;
}
