// Server-side prechecks for auth flows (signup, email OTP, SMS OTP).
// Verifies honeypot, CAPTCHA token (Cloudflare Turnstile), and rate limits
// BEFORE the client-side Supabase auth call runs.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequestIP } from "@tanstack/react-start/server";
import { verifyCaptchaToken } from "./captcha.server";
import { checkRateLimit, recordFraudEventInternal } from "./fraud.server";

const Base = {
  hp: z.string().max(0).optional().default(""),
  captcha_token: z.string().max(2048).optional().default(""),
};

function ip() {
  try { return getRequestIP({ xForwardedFor: true }) ?? null; } catch { return null; }
}

export const validateSignupSecurity = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().trim().email().max(255), ...Base }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.hp) return { ok: false as const, error: "Invalid request." };
    const remote = ip();
    const cap = await verifyCaptchaToken(data.captcha_token, remote);
    if (!cap.ok) return { ok: false as const, error: "Captcha verification failed." };
    const rl = await checkRateLimit(`${remote ?? "unknown"}:${data.email.toLowerCase()}`, "auth.signup", 5, 3600, { email: data.email });
    if (!rl.ok) {
      await recordFraudEventInternal({
        event_type: "auth.signup.rate_limited", score: 40,
        metadata: { ip: remote, email: data.email },
      });
      return { ok: false as const, error: "Too many signup attempts. Please wait and try again." };
    }
    return { ok: true as const };
  });

export const validateOtpRequestSecurity = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ email: z.string().trim().email().max(255), ...Base }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.hp) return { ok: false as const, error: "Invalid request." };
    const remote = ip();
    const cap = await verifyCaptchaToken(data.captcha_token, remote);
    if (!cap.ok) return { ok: false as const, error: "Captcha verification failed." };
    // 3 OTP requests per email per 10 min, 10 per IP per hour
    const rlEmail = await checkRateLimit(`email:${data.email.toLowerCase()}`, "auth.otp.email", 3, 600);
    if (!rlEmail.ok) return { ok: false as const, error: "Too many code requests for this email. Wait a few minutes." };
    const rlIp = await checkRateLimit(`${remote ?? "unknown"}`, "auth.otp.ip", 10, 3600);
    if (!rlIp.ok) {
      await recordFraudEventInternal({
        event_type: "auth.otp.rate_limited", score: 40,
        metadata: { ip: remote, email: data.email },
      });
      return { ok: false as const, error: "Too many requests. Please try again later." };
    }
    return { ok: true as const };
  });

export const validateSmsOtpRequestSecurity = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      phone: z.string().trim().regex(/^\+[1-9]\d{6,15}$/, "Phone must be in E.164 format"),
      ...Base,
    }).parse(d),
  )
  .handler(async ({ data }) => {
    if (data.hp) return { ok: false as const, error: "Invalid request." };
    const remote = ip();
    const cap = await verifyCaptchaToken(data.captcha_token, remote);
    if (!cap.ok) return { ok: false as const, error: "Captcha verification failed." };
    // SMS is more abusable — tighter limits
    const rlPhone = await checkRateLimit(`phone:${data.phone}`, "auth.otp.sms.phone", 3, 600);
    if (!rlPhone.ok) return { ok: false as const, error: "Too many code requests for this phone. Wait a few minutes." };
    const rlIp = await checkRateLimit(`${remote ?? "unknown"}`, "auth.otp.sms.ip", 5, 3600);
    if (!rlIp.ok) {
      await recordFraudEventInternal({
        event_type: "auth.otp.sms.rate_limited", score: 50,
        metadata: { ip: remote, phone: data.phone },
      });
      return { ok: false as const, error: "Too many SMS requests. Please try again later." };
    }
    return { ok: true as const };
  });
