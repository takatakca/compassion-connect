import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCallback, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { toast } from "sonner";
import { Honeypot } from "@/components/Honeypot";
import { CaptchaGate } from "@/components/CaptchaGate";
import { useServerFn } from "@tanstack/react-start";
import {
  validateOtpRequestSecurity,
  validateSmsOtpRequestSecurity,
} from "@/lib/auth-security.functions";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { PUBLIC_COPY } from "@/lib/copy/public";
import { localizeError } from "@/lib/copy/errors";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in — REVERS CANADA" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].login;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold">{t.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.sub}</p>
      </div>

      <Button type="button" variant="outline" className="w-full" onClick={signInGoogle}>
        {t.google}
      </Button>

      <div className="my-4 flex items-center gap-2 text-xs text-muted-foreground">
        <div className="flex-1 border-t" /> {t.or} <div className="flex-1 border-t" />
      </div>

      <Tabs defaultValue="password" className="w-full">
        <TabsList className="grid grid-cols-3">
          <TabsTrigger value="password">{t.tabPassword}</TabsTrigger>
          <TabsTrigger value="email">{t.tabEmail}</TabsTrigger>
          <TabsTrigger value="sms">{t.tabSms}</TabsTrigger>
        </TabsList>
        <TabsContent value="password" className="mt-4"><PasswordForm /></TabsContent>
        <TabsContent value="email" className="mt-4"><EmailOtpForm /></TabsContent>
        <TabsContent value="sms" className="mt-4"><SmsOtpForm /></TabsContent>
      </Tabs>

      <div className="mt-6 rounded-md border bg-muted/30 p-3 text-[11px] text-muted-foreground">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5" />
          {t.protectedBy}
        </div>
      </div>

      <p className="mt-6 text-center text-sm">
        <Link to="/signup" className="text-primary font-medium">{t.create}</Link>
      </p>
    </div>
  );
}

async function signInGoogle() {
  if (!supabase) return;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined },
  });
  if (error) toast.error(error.message);
}

function PasswordForm() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].login;
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hp, setHp] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return;
    if (!supabaseConfigured || !supabase) return toast.error(t.notConfigured);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(t.welcome);
    navigate({ to: "/dashboard" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Honeypot value={hp} onChange={setHp} />
      <div><Label>{t.email}</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
      <div><Label>{t.password}</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></div>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? t.signingIn : t.title}</Button>
      <div className="flex justify-between text-sm">
        <Link to="/auth/reset-password" className="text-muted-foreground hover:text-foreground">{t.forgot}</Link>
        <Link to="/signup" className="text-primary">{t.signUp}</Link>
      </div>
    </form>
  );
}

function EmailOtpForm() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].login;
  const navigate = useNavigate();
  const precheck = useServerFn(validateOtpRequestSecurity);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return;
    if (!supabase) return toast.error(t.notConfigured);
    if (CAPTCHA_REQUIRED && !captchaToken) return toast.error(t.captcha);
    setLoading(true);
    const pre = await precheck({ data: { email, hp, captcha_token: captchaToken } });
    if (!pre.ok) { setLoading(false); return toast.error(localizeError(pre.error, uiLang)); }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success(t.codeSent);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(t.signedIn);
    navigate({ to: "/dashboard" });
  }

  return !sent ? (
    <form onSubmit={send} className="space-y-4">
      <Honeypot value={hp} onChange={setHp} />
      <div><Label>{t.email}</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <CaptchaGate onToken={onToken} />
      <Button type="submit" className="w-full" disabled={loading}>{loading ? t.sending : t.sendCode}</Button>
    </form>
  ) : (
    <form onSubmit={verify} className="space-y-4">
      <div><Label>{t.code}</Label><Input required value={token} onChange={(e) => setToken(e.target.value)} inputMode="numeric" /></div>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? t.verifying : t.verify}</Button>
      <button type="button" className="text-xs text-muted-foreground underline" onClick={() => setSent(false)}>{t.otherEmail}</button>
    </form>
  );
}

function SmsOtpForm() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].login;
  const navigate = useNavigate();
  const precheck = useServerFn(validateSmsOtpRequestSecurity);
  const [phone, setPhone] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return;
    if (!supabase) return toast.error(t.notConfigured);
    if (CAPTCHA_REQUIRED && !captchaToken) return toast.error(t.captcha);
    setLoading(true);
    const pre = await precheck({ data: { phone, hp, captcha_token: captchaToken } });
    if (!pre.ok) { setLoading(false); return toast.error(localizeError(pre.error, uiLang)); }
    const { error } = await supabase.auth.signInWithOtp({ phone });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success(t.smsSent);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ phone, token, type: "sms" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success(t.signedIn);
    navigate({ to: "/dashboard" });
  }

  return !sent ? (
    <form onSubmit={send} className="space-y-4">
      <Honeypot value={hp} onChange={setHp} />
      <div>
        <Label>{t.phone}</Label>
        <Input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+14165551234" />
      </div>
      <CaptchaGate onToken={onToken} />
      <Button type="submit" className="w-full" disabled={loading}>{loading ? t.sending : t.sendSms}</Button>
    </form>
  ) : (
    <form onSubmit={verify} className="space-y-4">
      <div><Label>{t.code}</Label><Input required value={token} onChange={(e) => setToken(e.target.value)} inputMode="numeric" /></div>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? t.verifying : t.verify}</Button>
    </form>
  );
}
