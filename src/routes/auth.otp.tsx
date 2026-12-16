import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Honeypot } from "@/components/Honeypot";
import { CaptchaGate } from "@/components/CaptchaGate";
import { useServerFn } from "@tanstack/react-start";
import { validateOtpRequestSecurity } from "@/lib/auth-security.functions";
import { localizeError } from "@/lib/copy/errors";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

export const Route = createFileRoute("/auth/otp")({
  head: () => ({ meta: [{ title: "Email OTP — REVERS CANADA" }] }),
  component: EmailOtpPage,
});

function EmailOtpPage() {
  const navigate = useNavigate();
  const precheck = useServerFn(validateOtpRequestSecurity);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");

  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return;
    if (!supabaseConfigured || !supabase) return toast.error(localizeError("Auth not configured."));
    if (CAPTCHA_REQUIRED && !captchaToken) return toast.error("Please complete the security check.");
    setLoading(true);
    const pre = await precheck({ data: { email, hp, captcha_token: captchaToken } });
    if (!pre.ok) { setLoading(false); return toast.error(localizeError(pre.error)); }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("Code sent. Check your email.");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Signed in!");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Sign in with email code</h1>
      <p className="mt-1 text-muted-foreground">We'll email you a one-time code.</p>
      {!sent ? (
        <form onSubmit={sendCode} className="mt-8 space-y-4">
          <Honeypot value={hp} onChange={setHp} />
          <div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <CaptchaGate onToken={onToken} />
          {!SITE_KEY && (
            <p className="text-[11px] text-muted-foreground">Security check disabled in preview.</p>
          )}
          <Button type="submit" className="w-full" disabled={loading || (CAPTCHA_REQUIRED && !captchaToken)}>
            {loading ? "Sending…" : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-8 space-y-4">
          <div><Label>6-digit code</Label><Input required value={token} onChange={(e) => setToken(e.target.value)} /></div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Verifying…" : "Verify"}</Button>
          <button type="button" className="text-sm text-muted-foreground underline" onClick={() => setSent(false)}>Use a different email</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Prefer password? <Link to="/login" className="text-primary">Log in</Link>
      </p>
    </div>
  );
}
