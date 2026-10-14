import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listAllWithdrawals, updateWithdrawalStatus } from "@/lib/withdrawals.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cad } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/withdrawals")({
  component: Page,
});

function Page() {
  const list = useServerFn(listAllWithdrawals);
  const upd = useServerFn(updateWithdrawalStatus);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() { const r = await list({}); setRows(r.rows); }
  useEffect(() => { refresh().finally(() => setLoading(false)); }, []);

  async function update(id: string, status: string, notes: string) {
    const res = await upd({ data: { id, status: status as any, admin_notes: notes } });
    if (!res.ok) { toast.error(res.error); return; }
    toast.success("Updated"); refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Withdrawal requests</h1>
      <p className="mt-2 text-sm text-muted-foreground">Approval records an authorization, not a bank transfer. Paid status requires a verified payout integration and cannot be set here.</p>
      {loading ? <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">Loading…</div>
        : rows.length === 0 ? <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No requests.</div>
        : (
          <div className="mt-6 space-y-3">
            {rows.map((r) => <Row key={r.id} r={r} onUpdate={update} />)}
          </div>
        )}
    </div>
  );
}

function Row({ r, onUpdate }: { r: any; onUpdate: (id: string, status: string, notes: string) => void }) {
  const [status, setStatus] = useState(r.status);
  const [notes, setNotes] = useState(r.admin_notes ?? "");
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-semibold">{cad(Number(r.amount))} · {r.payout_method}</div>
          <div className="text-xs text-muted-foreground">Campaign {r.campaign_id?.slice(0, 8)}… · Organizer {r.organizer_id?.slice(0, 8)}… · {new Date(r.created_at).toLocaleDateString("en-CA")}</div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">pending</SelectItem>
              <SelectItem value="approved">approved</SelectItem>
              <SelectItem value="rejected">rejected</SelectItem>
            </SelectContent>
          </Select>
          <Input className="w-64" placeholder="Admin notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <Button size="sm" onClick={() => onUpdate(r.id, status, notes)}>Save</Button>
        </div>
      </div>
    </div>
  );
}
