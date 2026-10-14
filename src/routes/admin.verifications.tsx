import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listAllVerifications, updateVerification } from "@/lib/verification.functions";
import { AdminVerificationDocuments } from "@/components/AdminVerificationDocuments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/verifications")({ component: Page });

function Page() {
  const list = useServerFn(listAllVerifications);
  const upd = useServerFn(updateVerification);
  const [rows, setRows] = useState<any[]>([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);

  async function refresh() { setLoading(true); const r = await list({ data: { status } }); setRows(r.rows); setLoading(false); }
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [status]);

  async function save(id: string, newStatus: string, notes: string) {
    const res = await upd({ data: { id, status: newStatus as any, admin_notes: notes } });
    if (!res.ok) toast.error(res.error || "Failed"); else { toast.success("Updated"); refresh(); }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Verifications</h1>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="needs_more_info">Needs more info</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {loading ? <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">Loading…</div>
        : rows.length === 0 ? <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No verifications.</div>
        : <div className="mt-6 space-y-3">{rows.map((r) => <Row key={r.id} r={r} onSave={save} />)}</div>}
    </div>
  );
}

function Row({ r, onSave }: { r: any; onSave: (id: string, status: string, notes: string) => void }) {
  const [s, setS] = useState(r.status);
  const [n, setN] = useState(r.admin_notes ?? "");
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-semibold capitalize">{r.type} — {r.legal_name}</div>
          <div className="text-xs text-muted-foreground">User <code className="font-mono">{r.user_id?.slice(0, 8)}…</code> · {new Date(r.created_at).toLocaleString("en-CA")}</div>
          <div className="mt-2 text-sm">
            {r.address_line1 && <>{r.address_line1}, </>}{r.city} {r.province} {r.postal_code} {r.country}
          </div>
          {r.notes && <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{r.notes}</p>}
          <AdminVerificationDocuments requestId={r.id} requestStatus={r.status} />
        </div>
        <div className="w-full max-w-sm space-y-2">
          <Select value={s} onValueChange={setS}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">pending</SelectItem>
              <SelectItem value="approved">approved</SelectItem>
              <SelectItem value="rejected">rejected</SelectItem>
              <SelectItem value="needs_more_info">needs_more_info</SelectItem>
            </SelectContent>
          </Select>
          <Input placeholder="Admin notes" value={n} onChange={(e) => setN(e.target.value)} />
          <Button size="sm" onClick={() => onSave(r.id, s, n)}>Save</Button>
        </div>
      </div>
    </div>
  );
}
