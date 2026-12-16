import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getMyCampaigns } from "@/lib/campaigns";
import { listMyWithdrawals, requestWithdrawal } from "@/lib/withdrawals.functions";
import { cad } from "@/lib/format";
import type { Campaign } from "@/lib/types";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY, DATE_LOCALE } from "@/lib/copy/dashboard";
import { localizeError } from "@/lib/copy/errors";

export const Route = createFileRoute("/dashboard/withdrawals")({
  head: () => ({ meta: [{ title: "Withdrawals — REVERS CANADA" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const { uiLang } = useI18n();
  const d = DASHBOARD_COPY[uiLang];
  const t = d.withdrawals;
  const list = useServerFn(listMyWithdrawals);
  const submit = useServerFn(requestWithdrawal);

  const [rows, setRows] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignId, setCampaignId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Direct deposit (CAD bank)");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    if (!user) return;
    const [w, cs] = await Promise.all([list({ data: { organizer_id: user.id } }), getMyCampaigns(user.id)]);
    setRows(w.rows); setCampaigns(cs);
  }
  useEffect(() => { refresh(); }, [user]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !campaignId || !amount) { toast.error(t.pick); return; }
    setBusy(true);
    const res = await submit({ data: {
      campaign_id: campaignId, organizer_id: user.id, amount: Number(amount), payout_method: method,
    } });
    setBusy(false);
    if (!res.ok) { toast.error(localizeError(res.error)); return; }
    toast.success(t.requested);
    setAmount(""); refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="text-muted-foreground">{t.sub}</p>

      <form onSubmit={send} className="mt-6 grid gap-3 rounded-xl border bg-card p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label>{t.campaign}</Label>
          <Select value={campaignId} onValueChange={setCampaignId}>
            <SelectTrigger><SelectValue placeholder={t.selectCampaign} /></SelectTrigger>
            <SelectContent>
              {campaigns.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.title} — {cad(Number(c.raised_amount))} {t.raised}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t.amount}</Label>
          <Input type="number" min={10} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <Label>{t.method}</Label>
          <Select value={method} onValueChange={setMethod}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Direct deposit (CAD bank)">{t.methods["Direct deposit (CAD bank)"]}</SelectItem>
              <SelectItem value="Interac e-Transfer">{t.methods["Interac e-Transfer"]}</SelectItem>
              <SelectItem value="Cheque">{t.methods.Cheque}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2 flex justify-end">
          <Button disabled={busy}>{busy ? t.submitting : t.request}</Button>
        </div>
      </form>

      <h2 className="mt-10 text-lg font-semibold">{t.history}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">{t.date}</th><th className="p-3">{t.amount}</th><th className="p-3">{t.methodCol}</th><th className="p-3">{t.status}</th><th className="p-3">{t.notes}</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-3">{new Date(r.created_at).toLocaleDateString(DATE_LOCALE[uiLang])}</td>
                  <td className="p-3 font-semibold">{cad(Number(r.amount))}</td>
                  <td className="p-3">{t.methods[r.payout_method] ?? r.payout_method}</td>
                  <td className="p-3"><StatusPill status={r.status} label={d.status[r.status] ?? r.status} /></td>
                  <td className="p-3 text-muted-foreground">{r.admin_notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusPill({ status, label }: { status: string; label: string }) {
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-900",
    approved: "bg-blue-100 text-blue-900",
    paid: "bg-green-100 text-green-900",
    rejected: "bg-red-100 text-red-900",
  };
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${map[status] ?? "bg-muted"}`}>{label}</span>;
}
