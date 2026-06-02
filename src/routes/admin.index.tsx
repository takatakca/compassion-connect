import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { cad } from "@/lib/format";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getPlatformOverview, listAuditLog } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/")({ component: Page });

function Page() {
  const get = useServerFn(getPlatformOverview);
  const audit = useServerFn(listAuditLog);
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  useEffect(() => {
    get({}).then((r: any) => setStats(r.stats));
    audit({}).then((r) => setLogs(r.rows));
  }, [get, audit]);

  const items = stats ? [
    ["Total users", String(stats.users)],
    ["Campaigns", String(stats.campaigns)],
    ["Donations", String(stats.donations)],
    ["Total raised", cad(stats.raised)],
    ["Pending verifications", String(stats.pendingVerifications)],
    ["Pending withdrawals", String(stats.pendingWithdrawals)],
    ["Open reports", String(stats.openReports)],
  ] : [];

  return (
    <div>
      <h1 className="text-2xl font-bold">Platform overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.length === 0 ? (
          <Card className="p-4 text-sm text-muted-foreground">Loading…</Card>
        ) : items.map(([l, v]) => (
          <Card key={l} className="p-4">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="mt-1 text-2xl font-bold">{v}</div>
          </Card>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold">Recent admin activity</h2>
      {logs.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No admin actions recorded yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">When</th><th className="p-3">Action</th><th className="p-3">Target</th></tr>
            </thead>
            <tbody>
              {logs.slice(0, 25).map((l) => (
                <tr key={l.id} className="border-t">
                  <td className="p-3 text-xs">{new Date(l.created_at).toLocaleString("en-CA")}</td>
                  <td className="p-3 font-mono text-xs">{l.action}</td>
                  <td className="p-3 text-xs text-muted-foreground">{l.target_type} {l.target_id ? `· ${String(l.target_id).slice(0, 8)}…` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
