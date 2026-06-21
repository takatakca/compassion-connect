import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCallback, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { toast } from "sonner";
import { Honeypot } from "@/components/Honeypot";
import { CaptchaGate } from "@/components/CaptchaGate";
import { useServerFn } from "@tanstack/react-start";
import { validateSignupSecurity } from "@/lib/auth-security.functions";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — REVERS CANADA" }] }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const precheck = useServerFn(validateSignupSecurity);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [loading, setLoading] = useState(false);

  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return;
    if (!supabaseConfigured || !supabase) return toast.error("Auth not configured.");
    if (CAPTCHA_REQUIRED && !captchaToken) return toast.error("Please complete the security check.");
    setLoading(true);
    const pre = await precheck({ data: { email, hp, captcha_token: captchaToken } });
    if (!pre.ok) { setLoading(false); return toast.error(pre.error); }
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined,
        data: { full_name: fullName },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created! Check your email to confirm.");
    navigate({ to: "/dashboard" });
  }

  async function signInGoogle() {
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined },
    });
    if (error) toast.error(error.message);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Sign up</h1>
      <p className="mt-1 text-muted-foreground">Join Canadians supporting each other.</p>

      <div className="mt-6 space-y-2">
        <Button type="button" variant="outline" className="w-full" onClick={signInGoogle}>Continue with Google</Button>
        <Button type="button" variant="outline" className="w-full" asChild><Link to="/auth/otp">Sign up with email code</Link></Button>
      </div>
      <div className="my-4 flex items-center gap-2 text-xs text-muted-foreground"><div className="flex-1 border-t" /> or <div className="flex-1 border-t" /></div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Honeypot value={hp} onChange={setHp} />
        <div><Label>Full name</Label><Input required value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
        <div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label>Password</Label><Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <CaptchaGate onToken={onToken} />
        {!SITE_KEY && (
          <p className="text-[11px] text-muted-foreground">Security check disabled in preview.</p>
        )}
        <Button type="submit" className="w-full" disabled={loading || (CAPTCHA_REQUIRED && !captchaToken)}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/login" className="text-primary font-medium">Log in</Link>
      </p>
    </div>
  );
}
