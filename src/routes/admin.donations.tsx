import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAllDonations } from "@/lib/donations.functions";
import { Input } from "@/components/ui/input";
import { cad } from "@/lib/format";

export const Route = createFileRoute("/admin/donations")({
  component: Page,
});

function Page() {
  const fetchAll = useServerFn(getAllDonations);
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll({}).then((r) => setRows(r.donations)).finally(() => setLoading(false));
  }, [fetchAll]);

  const filtered = rows.filter((r) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return [r.donor_name, r.donor_email, r.campaign_id, r.stripe_payment_intent_id]
      .some((v) => String(v ?? "").toLowerCase().includes(s));
  });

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
                <th className="p-3">Campaign</th><th className="p-3">Status</th><th className="p-3">Stripe</th>
                <th className="p-3 text-right">Fee</th><th className="p-3 text-right">Net</th><th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className={`border-t ${r.payment_status === "refunded" ? "bg-red-50/50" : ""}`}>
                  <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString("en-CA")}</td>
                  <td className="p-3 font-mono text-xs">{r.receipt_number ?? "—"}</td>
                  <td className="p-3">{r.donor_name}<div className="text-xs text-muted-foreground">{r.donor_email}</div></td>
                  <td className="p-3 font-mono text-xs">{r.campaign_id?.slice(0, 8)}…</td>
                  <td className="p-3 capitalize">{r.payment_status}</td>
                  <td className="p-3 font-mono text-xs">{r.stripe_payment_intent_id?.slice(0, 14) ?? "—"}</td>
                  <td className="p-3 text-right text-muted-foreground">{r.stripe_fee ? cad(Number(r.stripe_fee)) : "—"}</td>
                  <td className="p-3 text-right">{r.net_amount ? cad(Number(r.net_amount)) : "—"}</td>
                  <td className="p-3 text-right font-semibold">{cad(Number(r.amount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
