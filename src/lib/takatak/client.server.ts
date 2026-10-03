// Server-only signed TAKATAK client. Only the contract's documented resources are exposed.
// When not configured, every method returns NOT_CONFIGURED — never a fake success.
import { getTakatakConfig } from "./config.server";
import { buildSignedHeaders } from "./hmac.server";
import type { IdentityResolveInput, IdentityResolveOutput, TakatakResult } from "./types";

const TIMEOUT_MS = 8000;

async function signedPost<T>(path: string, payload: unknown, idempotencyKey?: string): Promise<TakatakResult<T>> {
  const c = getTakatakConfig();
  if (!c.apiBaseUrl || !c.integrationId || !c.secret) {
    return { ok: false, code: "NOT_CONFIGURED", message: "TAKATAK integration is not configured." };
  }
  const body = JSON.stringify(payload);
  const url = new URL(path, c.apiBaseUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
        ...buildSignedHeaders(c.integrationId, c.secret, "POST", url.pathname, body),
      },
      body,
    });
    if (!res.ok) return { ok: false, code: "HTTP_ERROR", status: res.status, message: `TAKATAK responded ${res.status}` };
    try {
      return { ok: true, data: (await res.json()) as T };
    } catch {
      return { ok: false, code: "INVALID_RESPONSE", message: "TAKATAK returned invalid JSON." };
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return { ok: false, code: "TIMEOUT", message: "TAKATAK request timed out." };
    return { ok: false, code: "NETWORK_ERROR", message: "Could not reach TAKATAK." };
  } finally {
    clearTimeout(timer);
  }
}

export const takatak = {
  resolveIdentity: (input: IdentityResolveInput, key?: string) =>
    signedPost<IdentityResolveOutput>("/api/v1/identity/resolve", input, key),
  upsertRelationship: (input: { masterCustomerId: string; reversProfileId: string }, key?: string) =>
    signedPost<{ relationshipId: string }>("/api/v1/relationships", input, key),
  sendEvent: (input: { type: string; occurredAt: string; relationshipId?: string; data: Record<string, unknown> }, key?: string) =>
    signedPost<{ accepted: boolean }>("/api/v1/events", input, key),
  recordConsent: (input: { relationshipId: string; scope: string; granted: boolean }, key?: string) =>
    signedPost<{ recorded: boolean }>("/api/v1/consents", input, key),
};
