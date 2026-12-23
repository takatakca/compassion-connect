import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getMySecurityStatus } from "@/lib/fraud.functions";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AccountDataSection } from "@/components/AccountDataSection";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY, DATE_LOCALE } from "@/lib/copy/dashboard";
import { CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/dashboard/security")({
  head: () => ({ meta: [{ title: "Security — REVERS CANADA" }] }),
  component: SecurityPage,
});

function Row({ ok, label, action }: { ok: boolean; label: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-md border p-3">
      <div className="flex items-center gap-2">
        {ok ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}
        <span className="text-sm">{label}</span>
      </div>
      {action}
    </div>
  );
}

function SecurityPage() {
  const { uiLang } = useI18n();
  const t = DASHBOARD_COPY[uiLang].security;
  const { data } = useQuery({ queryKey: ["my-security"], queryFn: () => getMySecurityStatus() });
  const p = data?.profile;
  const [newPwd, setNewPwd] = useState("");

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    if (error) return toast.error(error.message);
    toast.success(t.pwdUpdated);
    setNewPwd("");
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">{t.title}</h1>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t.verification}</h2>
        <Row ok={!!p?.email_verified} label={t.emailVerified} action={!p?.email_verified && <Button asChild size="sm" variant="outline"><Link to="/auth/otp">{t.verify}</Link></Button>} />
        <Row ok={!!p?.phone_verified} label={t.phoneVerified} action={!p?.phone_verified && <Button asChild size="sm" variant="outline"><Link to="/auth/verify-phone">{t.verify}</Link></Button>} />
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t.accountStatus}</h2>
        <div className="grid gap-2 rounded-md border p-3 text-sm sm:grid-cols-2">
          <div><span className="text-muted-foreground">{t.level} </span><span className="font-medium capitalize">{p?.security_level ?? "basic"}</span></div>
          <div><span className="text-muted-foreground">{t.fraud} </span><span className="font-medium">{Number(p?.fraud_score ?? 0).toFixed(0)}</span></div>
          <div><span className="text-muted-foreground">{t.account} </span><span className={`font-medium ${p?.suspended ? "text-destructive" : ""}`}>{p?.suspended ? t.suspended : t.active}</span></div>
          <div><span className="text-muted-foreground">{t.email} </span><span className="font-medium">{p?.email ?? "—"}</span></div>
        </div>
        <p className="text-xs text-muted-foreground">{t.mfa}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t.recent}</h2>
        <div className="rounded-md border p-3 text-sm text-muted-foreground">
          {p?.last_login_at ? `${t.lastLogin} ${new Date(p.last_login_at).toLocaleString(DATE_LOCALE[uiLang])}` : t.noLogin}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t.changePwd}</h2>
        <form onSubmit={changePassword} className="flex gap-2">
          <div className="flex-1"><Label className="sr-only">{t.newPwd}</Label><Input type="password" minLength={8} required value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder={t.newPwd} /></div>
          <Button type="submit">{t.update}</Button>
        </form>
      </section>

      <AccountDataSection />
    </div>
  );
}
