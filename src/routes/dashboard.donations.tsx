import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { getOrganizerDonations } from "@/lib/donations.functions";
import { Button } from "@/components/ui/button";
import { cad } from "@/lib/format";

export const Route = createFileRoute("/dashboard/donations")({
  head: () => ({ meta: [{ title: "Donations received — REVERS CANADA" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const fetchFn = useServerFn(getOrganizerDonations);
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchFn({ data: { organizer_id: user.id } })
      .then((r) => {
        if ("error" in r && r.error) { setError(r.error); return; }
        setError(null);
        setRows(r.donations);
        setTotal(r.total_amount);
      })
      .catch(() => setError("Unable to load donations. Please try again."))
      .finally(() => setLoading(false));
  }, [user, fetchFn]);

  function exportCsv() {
    // Spreadsheet-safe CSV escaping: untrusted donor text must not be evaluated as a formula.
    const csvCell = (value: unknown) => {
      const raw = String(value ?? "");
      const safe = /^[\\s]*[=+@\\-\\t\\r]/.test(raw) ? "'" + raw : raw;
      return '"' + safe.replaceAll('"', '""') + '"';
    };
    const header = "Date,Campaign,Donor,Email,Amount,Message,Anonymous\n";
    const body = rows.map((r) =>
      [r.created_at, r.campaign_title, r.donor_name, r.donor_email, r.amount, r.message ?? "", r.anonymous]
        .map(csvCell).join(",")
    ).join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "donations.csv"; a.click();
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Donations received</h1>
          <p className="text-sm text-muted-foreground">Total raised across your campaigns: <strong>{cad(total)}</strong></p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>Export CSV</Button>
      </div>
      {loading ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">Loading…</div>
      ) : error ? (
        <div role="alert" className="mt-6 rounded-xl border p-10 text-center text-destructive">{error}</div>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No donations yet.</div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">Date</th><th className="p-3">Campaign</th><th className="p-3">Donor</th><th className="p-3">Message</th><th className="p-3 text-right">Amount</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-3 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString("en-CA")}</td>
                  <td className="p-3">{r.campaign_title}</td>
                  <td className="p-3">{r.anonymous ? "Anonymous" : r.donor_name}</td>
                  <td className="p-3 text-muted-foreground">{r.message || "—"}</td>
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
