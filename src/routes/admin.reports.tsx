import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listReports, updateReport } from "@/lib/reports.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/reports")({ component: Page });

function Page() {
  const list = useServerFn(listReports);
  const upd = useServerFn(updateReport);
  const [rows, setRows] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() { setLoading(true); const r = await list({ data: { status: statusFilter } }); setRows(r.rows); setLoading(false); }
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [statusFilter]);

  async function save(id: string, status: string, notes: string, suspendCampaignId?: string) {
    const res = await upd({ data: { id, status: status as any, admin_notes: notes, suspend_campaign_id: suspendCampaignId } });
    if (!res.ok) toast.error(res.error || "Failed"); else { toast.success("Updated"); refresh(); }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reports</h1>
        <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="reviewing">Reviewing</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="dismissed">Dismissed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {loading ? <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">Loading…</div>
        : rows.length === 0 ? <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No reports.</div>
        : (
          <div className="mt-6 space-y-3">
            {rows.map((r) => <Row key={r.id} r={r} onSave={save} />)}
          </div>
        )}
    </div>
  );
}

function Row({ r, onSave }: { r: any; onSave: (id: string, status: string, notes: string, suspendCampaignId?: string) => void }) {
  const [status, setStatus] = useState(r.status);
  const [notes, setNotes] = useState(r.admin_notes ?? "");
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{r.reason}</div>
          <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("en-CA")} · {r.reporter_email}</div>
          <p className="mt-2 whitespace-pre-line text-sm">{r.details || <em className="text-muted-foreground">No details provided</em>}</p>
          <div className="mt-2 text-xs text-muted-foreground">Campaign <code className="font-mono">{r.campaign_id?.slice(0, 8)}…</code></div>
        </div>
        <div className="w-full max-w-sm space-y-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="open">open</SelectItem>
              <SelectItem value="reviewing">reviewing</SelectItem>
              <SelectItem value="resolved">resolved</SelectItem>
              <SelectItem value="dismissed">dismissed</SelectItem>
            </SelectContent>
          </Select>
          <Input placeholder="Admin notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => onSave(r.id, status, notes)}>Save</Button>
            <Button size="sm" variant="outline" onClick={() => onSave(r.id, "resolved", notes, r.campaign_id)}>
              Suspend campaign
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
