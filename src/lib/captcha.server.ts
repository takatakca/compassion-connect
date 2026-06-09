// Cloudflare Turnstile-compatible CAPTCHA verification.
// If TURNSTILE_SECRET_KEY is unset, verification is skipped (preview/dev mode).
// In production, set the secret key and the gate becomes mandatory.

export async function verifyCaptchaToken(token: string | null | undefined, remoteip?: string | null): Promise<{ ok: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Dev/preview: accept anything. Production deploys MUST set TURNSTILE_SECRET_KEY.
    return { ok: true };
  }
  if (!token) return { ok: false, reason: "missing-token" };
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteip) body.append("remoteip", remoteip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const json: any = await res.json();
    if (!json.success) return { ok: false, reason: (json["error-codes"] ?? []).join(",") || "failed" };
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}
