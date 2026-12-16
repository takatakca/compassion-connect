import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listMyVerifications } from "@/lib/verification.functions";
import { getMySecurityStatus } from "@/lib/fraud.functions";
import { CheckCircle2, AlertTriangle, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY } from "@/lib/copy/dashboard";

export const Route = createFileRoute("/dashboard/payout-security")({
  head: () => ({ meta: [{ title: "Payout security — REVERS CANADA" }] }),
  component: PayoutSecurityPage,
});

function Item({ ok, label, action }: { ok: boolean; label: string; action?: React.ReactNode }) {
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

function PayoutSecurityPage() {
  const { uiLang } = useI18n();
  const t = DASHBOARD_COPY[uiLang].payout;
  const { data: vs } = useQuery({ queryKey: ["my-verifications"], queryFn: () => listMyVerifications() });
  const { data: sec } = useQuery({ queryKey: ["my-security"], queryFn: () => getMySecurityStatus() });
  const rows = vs?.rows ?? [];
  const has = (t: string) => rows.some((r: any) => r.type === t && r.status === "approved");
  const identity = has("identity");
  const beneficiary = has("beneficiary");
  const payout = has("payout");
  const profile = sec?.profile;
  const score = Number(profile?.fraud_score || 0);
  const risk = score >= 60 ? "high" : score >= 30 ? "medium" : "low";
  const canWithdraw = identity && payout && !profile?.suspended && risk !== "high";

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2">
        <Banknote className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">{t.title}</h1>
      </header>

      <div className={`rounded-md border-2 p-4 ${canWithdraw ? "border-green-500 bg-green-50 dark:bg-green-950/20" : "border-amber-500 bg-amber-50 dark:bg-amber-950/20"}`}>
        <p className="font-semibold">{canWithdraw ? t.unlocked : t.locked}</p>
        <p className="text-sm text-muted-foreground">{t.score} {100 - score}/100 · {t.risk} {t.riskLevels[risk] ?? risk}</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t.required}</h2>
        <Item ok={identity} label={t.identity} action={!identity && <Button asChild size="sm" variant="outline"><Link to="/dashboard/verification">{t.submit}</Link></Button>} />
        <Item ok={beneficiary} label={t.beneficiary} action={!beneficiary && <Button asChild size="sm" variant="outline"><Link to="/dashboard/verification">{t.submit}</Link></Button>} />
        <Item ok={payout} label={t.payoutCheck} action={!payout && <Button asChild size="sm" variant="outline"><Link to="/dashboard/verification">{t.submit}</Link></Button>} />
        <Item ok={false} label={t.stripe} />
        <Item ok={!profile?.suspended} label={t.standing} />
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">{t.checklist}</h2>
        <ul className="list-disc pl-5 text-sm text-muted-foreground">
          {t.docs.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </section>
    </div>
  );
}
