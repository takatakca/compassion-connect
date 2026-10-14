import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listRefundRequests, updateRefundRequest } from "@/lib/refunds.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/refunds")({ component: Page });

function Page() {
  const list = useServerFn(listRefundRequests);
  const upd = useServerFn(updateRefundRequest);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() { setLoading(true); const r = await list({}); setRows(r.rows ?? []); setLoading(false); }
  useEffect(() => { refresh(); }, []);

  async function save(id: string, status: string, admin_notes: string, stripe_refund_id: string) {
    const res = await upd({ data: { id, status: status as any, admin_notes, stripe_refund_id } });
    if (!res.ok) toast.error(res.error || "Failed"); else { toast.success("Updated"); refresh(); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Refund requests</h1>
      <p className="mt-1 text-sm text-muted-foreground">Approve or reject requests. To mark one processed, provide a completed full refund ID verified directly against Stripe.</p>
      <div className="mt-6 space-y-3">
        {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {!loading && rows.length === 0 && <p className="text-sm text-muted-foreground">No refund requests.</p>}
        {rows.map((r) => (
          <RefundRow key={r.id} row={r} onSave={save} />
        ))}
      </div>
    </div>
  );
}

function RefundRow({ row, onSave }: { row: any; onSave: (id: string, status: string, notes: string, stripeId: string) => void }) {
  const [status, setStatus] = useState(row.status);
  const [notes, setNotes] = useState(row.admin_notes || "");
  const [stripeId, setStripeId] = useState(row.stripe_refund_id || "");
  return (
    <div className="rounded-md border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Donation: {row.donation_id?.slice(0, 8)}… · {new Date(row.created_at).toLocaleString()}</span>
        <span className="rounded-full bg-muted px-2 py-0.5">{row.status}</span>
      </div>
      <p className="mt-2 text-sm">{row.reason}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="processed">Processed</SelectItem>
          </SelectContent>
        </Select>
        <Input placeholder="Stripe refund ID (re_…)" value={stripeId} onChange={(e) => setStripeId(e.target.value)} />
        <Button onClick={() => onSave(row.id, status, notes, stripeId)}>Save</Button>
      </div>
      <Textarea className="mt-2" rows={2} placeholder="Admin notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
    </div>
  );
}
