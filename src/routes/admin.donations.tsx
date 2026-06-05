import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAllDonations } from "@/lib/donations.functions";
import { adminCreateRefundRequest, getRefundStatusesForDonations } from "@/lib/refunds.functions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { cad } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/donations")({
  component: Page,
});

function Page() {
  const fetchAll = useServerFn(getAllDonations);
  const fetchRefunds = useServerFn(getRefundStatusesForDonations);
  const [rows, setRows] = useState<any[]>([]);
  const [refundMap, setRefundMap] = useState<Record<string, { status: string; id: string }>>({});
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const r = await fetchAll({});
    setRows(r.donations);
    const ids = (r.donations as any[]).map((d) => d.id);
    if (ids.length) {
      const rr = await fetchRefunds({ data: { donation_ids: ids } });
      setRefundMap(rr.map);
    } else {
      setRefundMap({});
    }
    setLoading(false);
  }
  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const filtered = useMemo(() => rows.filter((r) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return [r.donor_name, r.donor_email, r.campaign_id, r.stripe_payment_intent_id]
      .some((v) => String(v ?? "").toLowerCase().includes(s));
  }), [rows, q]);

  return (
    <div>
      <h1 className="text-2xl font-bold">All donations</h1>
      <Input className="mt-4 max-w-sm" placeholder="Search donor / campaign / Stripe ID" value={q} onChange={(e) => setQ(e.target.value)} />
      {loading ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No donations.</div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Date</th><th className="p-3">Receipt</th><th className="p-3">Donor</th>
                <th className="p-3">Campaign</th><th className="p-3">Status</th><th className="p-3">Refund</th><th className="p-3">Stripe</th>
                <th className="p-3 text-right">Amount</th><th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const refund = refundMap[r.id];
                const alreadyRefunded = r.payment_status === "refunded";
                const hasOpen = refund && (refund.status === "pending" || refund.status === "approved");
                const canRefund = r.payment_status === "succeeded" && !alreadyRefunded && !hasOpen;
                return (
                  <tr key={r.id} className={`border-t ${alreadyRefunded ? "bg-red-50/50" : ""}`}>
                    <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString("en-CA")}</td>
                    <td className="p-3 font-mono text-xs">{r.receipt_number ?? "—"}</td>
                    <td className="p-3">{r.donor_name}<div className="text-xs text-muted-foreground">{r.donor_email}</div></td>
                    <td className="p-3 font-mono text-xs">{r.campaign_id?.slice(0, 8)}…</td>
                    <td className="p-3 capitalize">{r.payment_status}</td>
                    <td className="p-3 text-xs">{refund ? <span className="rounded-full bg-muted px-2 py-0.5 capitalize">{refund.status}</span> : "—"}</td>
                    <td className="p-3 font-mono text-xs">{r.stripe_payment_intent_id?.slice(0, 14) ?? "—"}</td>
                    <td className="p-3 text-right font-semibold">{cad(Number(r.amount))}</td>
                    <td className="p-3 text-right">
                      {canRefund ? <RefundButton donationId={r.id} onCreated={refresh} /> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function RefundButton({ donationId, onCreated }: { donationId: string; onCreated: () => void }) {
  const create = useServerFn(adminCreateRefundRequest);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!reason.trim()) { toast.error("Reason is required"); return; }
    setBusy(true);
    const res = await create({ data: { donation_id: donationId, reason: reason.trim(), admin_notes: notes.trim() } });
    setBusy(false);
    if (!res.ok) { toast.error(res.error || "Failed"); return; }
    toast.success("Refund request created — manage it in Refunds");
    setOpen(false); setReason(""); setNotes(""); onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Request refund</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Request refund</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Creates a pending refund request. The actual Stripe refund must still be issued and marked Processed in Refunds.
          </p>
          <div>
            <Label>Reason</Label>
            <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={2000} required />
          </div>
          <div>
            <Label>Admin notes (optional)</Label>
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy ? "Creating…" : "Create refund request"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
