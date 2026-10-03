// Server-only TAKATAK configuration. Values come from server secrets; nothing is invented.
import type { TakatakProvider, TakatakPublicStatus } from "./types";

const ALLOWED: TakatakProvider[] = ["email_otp", "google", "sms"];

function httpsUrl(v: string | undefined): string | null {
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function getTakatakConfig() {
  const apiBaseUrl = httpsUrl(process.env.TAKATAK_API_BASE_URL);
  const integrationId = process.env.TAKATAK_INTEGRATION_ID || null;
  const secret = process.env.TAKATAK_INTEGRATION_SECRET || null;
  const loginUrl = httpsUrl(process.env.TAKATAK_AUTH_LOGIN_URL);
  const signupUrl = httpsUrl(process.env.TAKATAK_AUTH_SIGNUP_URL);
  const providers = (process.env.TAKATAK_AUTH_PROVIDERS || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is TakatakProvider => (ALLOWED as string[]).includes(s));
  return { apiBaseUrl, integrationId, secret, loginUrl, signupUrl, providers };
}

export function getPublicStatus(): TakatakPublicStatus {
  const c = getTakatakConfig();
  return {
    authConfigured: Boolean(c.loginUrl),
    apiConfigured: Boolean(c.apiBaseUrl && c.integrationId && c.secret),
    loginUrl: c.loginUrl,
    signupUrl: c.signupUrl ?? c.loginUrl,
    providers: c.loginUrl ? c.providers : [],
  };
}
