import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useCallback, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { toast } from "sonner";
import { Honeypot } from "@/components/Honeypot";
import { CaptchaGate } from "@/components/CaptchaGate";
import { useServerFn } from "@tanstack/react-start";
import { validateSignupSecurity } from "@/lib/auth-security.functions";
import { ShieldCheck, Lock, Mail } from "lucide-react";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { useI18n } from "@/lib/i18n";
import { PUBLIC_COPY } from "@/lib/copy/public";
import { localizeError } from "@/lib/copy/errors";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create your account — REVERS CANADA" }] }),
  component: SignupPage,
});

function SignupPage() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].signup;
  const navigate = useNavigate();
  const precheck = useServerFn(validateSignupSecurity);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [loading, setLoading] = useState(false);

  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  function validate(): string | null {
    if (!fullName.trim()) return t.vName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return t.vEmail;
    if (!/^\+?[0-9\s().-]{7,}$/.test(phone)) return t.vPhone;
    if (password.length < 8) return t.vPassword;
    if (password !== confirm) return t.vMatch;
    if (!terms) return t.vTerms;
    if (!consent) return t.vConsent;
    if (CAPTCHA_REQUIRED && !captchaToken) return t.vCaptcha;
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return;
    if (!supabaseConfigured || !supabase) return toast.error(t.notConfigured);
    const err = validate();
    if (err) return toast.error(err);

    setLoading(true);
    const pre = await precheck({ data: { email, hp, captcha_token: captchaToken } });
    if (!pre.ok) { setLoading(false); return toast.error(localizeError(pre.error, uiLang)); }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined,
        data: { full_name: fullName, phone },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(t.created);
    if (data.session) navigate({ to: "/dashboard" });
    else navigate({ to: "/auth/verify-email", search: { email } as never });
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
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Join Canadians raising funds for what matters.
        </p>
      </div>

      <div className="space-y-2">
        <Button type="button" variant="outline" className="w-full" onClick={signInGoogle}>
          {t.google}
        </Button>
        <Button type="button" variant="outline" className="w-full" asChild>
          <Link to="/auth/otp">{t.emailCode}</Link>
        </Button>
      </div>

      <div className="my-4 flex items-center gap-2 text-xs text-muted-foreground">
        <div className="flex-1 border-t" /> {t.orPassword} <div className="flex-1 border-t" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Honeypot value={hp} onChange={setHp} />
        <div>
          <Label>{t.fullName}</Label>
          <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
        </div>
        <div>
          <Label>{t.email}</Label>
          <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div>
          <Label>{t.phone}</Label>
          <Input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 416 555 1234" autoComplete="tel" />
          <p className="mt-1 text-[11px] text-muted-foreground">{t.phoneHint}</p>
        </div>
        <div>
          <Label>{t.password}</Label>
          <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </div>
        <div>
          <Label>{t.confirm}</Label>
          <Input type="password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </div>

        <label className="flex items-start gap-2 text-xs text-muted-foreground">
          <Checkbox checked={terms} onCheckedChange={(v) => setTerms(Boolean(v))} className="mt-0.5" />
          <span>
            {t.agree} <Link to="/terms" className="text-primary underline">{t.terms}</Link> {t.and} <Link to="/privacy" className="text-primary underline">{t.privacy}</Link>.
          </span>
        </label>
        <label className="flex items-start gap-2 text-xs text-muted-foreground">
          <Checkbox checked={consent} onCheckedChange={(v) => setConsent(Boolean(v))} className="mt-0.5" />
          <span>
            {t.fraudConsent}
          </span>
        </label>

        <CaptchaGate onToken={onToken} />
        {!SITE_KEY && (
          <p className="text-[11px] text-muted-foreground">{t.captchaOff}</p>
        )}

        <PrivacyNotice purpose="signup" />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t.creating : t.create}
        </Button>
      </form>

      <div className="mt-6 space-y-2 rounded-md border bg-muted/30 p-3 text-[11px] text-muted-foreground">
        <div className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5" /> {t.note1}</div>
        <div className="flex items-start gap-2"><Lock className="mt-0.5 h-3.5 w-3.5" /> {t.note2}</div>
        <div className="flex items-start gap-2"><Mail className="mt-0.5 h-3.5 w-3.5" /> {t.note3}</div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t.have} <Link to="/login" className="text-primary font-medium">{t.logIn}</Link>
      </p>
    </div>
  );
}
