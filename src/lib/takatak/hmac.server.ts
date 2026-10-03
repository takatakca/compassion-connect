// HMAC signing per the TAKATAK integration contract:
// signature = HMAC_SHA256(secret, timestamp + nonce + METHOD + path + SHA256(body))
import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

export const MAX_SKEW_SECONDS = 300;

export function sha256Hex(body: string): string {
  return createHash("sha256").update(body).digest("hex");
}

export function signingInput(ts: string, nonce: string, method: string, path: string, body: string) {
  return `${ts}${nonce}${method.toUpperCase()}${path}${sha256Hex(body)}`;
}

export function sign(secret: string, ts: string, nonce: string, method: string, path: string, body: string) {
  return createHmac("sha256", secret).update(signingInput(ts, nonce, method, path, body)).digest("hex");
}

export function buildSignedHeaders(integrationId: string, secret: string, method: string, path: string, body: string) {
  const ts = Math.floor(Date.now() / 1000).toString();
  const nonce = randomBytes(16).toString("hex");
  return {
    "X-TAKATAK-Integration": integrationId,
    "X-TAKATAK-Timestamp": ts,
    "X-TAKATAK-Nonce": nonce,
    "X-TAKATAK-Signature": sign(secret, ts, nonce, method, path, body),
  };
}

// In-memory replay guard (per worker instance). Durable replay protection belongs in TAKATAK.
const seenNonces = new Map<string, number>();

/** Verify an inbound signed request from TAKATAK (e.g. future webhooks). */
export function verifySignature(opts: {
  secret: string;
  timestamp: string | null;
  nonce: string | null;
  signature: string | null;
  method: string;
  path: string;
  body: string;
}): { ok: true } | { ok: false; reason: "missing" | "stale" | "replay" | "bad_signature" } {
  const { secret, timestamp, nonce, signature, method, path, body } = opts;
  if (!timestamp || !nonce || !signature) return { ok: false, reason: "missing" };
  const now = Math.floor(Date.now() / 1000);
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(now - ts) > MAX_SKEW_SECONDS) return { ok: false, reason: "stale" };
  for (const [n, exp] of seenNonces) if (exp < now) seenNonces.delete(n);
  if (seenNonces.has(nonce)) return { ok: false, reason: "replay" };
  const expected = Buffer.from(sign(secret, timestamp, nonce, method, path, body), "hex");
  const given = Buffer.from(signature, "hex");
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: "bad_signature" };
  seenNonces.set(nonce, now + MAX_SKEW_SECONDS);
  return { ok: true };
}
