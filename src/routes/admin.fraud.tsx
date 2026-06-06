import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { listRiskReviews, listFraudEvents, updateRiskReview } from "@/lib/fraud.functions";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/fraud")({
  head: () => ({ meta: [{ title: "Fraud — Admin" }] }),
  component: FraudPage,
});

function FraudPage() {
  const [statusFilter, setStatusFilter] = useState("open");
  const [sevFilter, setSevFilter] = useState<string | undefined>(undefined);
  const reviews = useQuery({ queryKey: ["risk-reviews", statusFilter], queryFn: () => listRiskReviews({ data: { status: statusFilter } }) });
  const events = useQuery({ queryKey: ["fraud-events", sevFilter], queryFn: () => listFraudEvents({ data: { severity: sevFilter } }) });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Fraud &amp; risk</h1>

      <Tabs defaultValue="reviews">
        <TabsList>
          <TabsTrigger value="reviews">Risk reviews</TabsTrigger>
          <TabsTrigger value="events">Fraud events</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews" className="space-y-3">
          <div className="flex gap-2">
            {["open", "reviewing", "cleared", "restricted", "escalated"].map((s) => (
              <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)}>{s}</Button>
            ))}
          </div>
          {(reviews.data?.rows ?? []).map((r: any) => (
            <ReviewRow key={r.id} r={r} onChange={() => reviews.refetch()} />
          ))}
          {(reviews.data?.rows ?? []).length === 0 && <p className="text-sm text-muted-foreground">No reviews.</p>}
        </TabsContent>

        <TabsContent value="events" className="space-y-3">
          <div className="flex gap-2">
            {[undefined, "low", "medium", "high", "critical"].map((s) => (
              <Button key={String(s)} variant={sevFilter === s ? "default" : "outline"} size="sm" onClick={() => setSevFilter(s)}>{s ?? "all"}</Button>
            ))}
          </div>
          {(events.data?.rows ?? []).map((e: any) => (
            <div key={e.id} className="rounded-md border p-3 text-sm">
              <div className="flex justify-between"><strong>{e.event_type}</strong><span className="text-xs">{e.severity} · score {e.score}</span></div>
              <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString()}</p>
              <pre className="mt-1 overflow-x-auto text-xs">{JSON.stringify(e.metadata, null, 2)}</pre>
            </div>
          ))}
          {(events.data?.rows ?? []).length === 0 && <p className="text-sm text-muted-foreground">No events.</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReviewRow({ r, onChange }: { r: any; onChange: () => void }) {
  const [notes, setNotes] = useState(r.admin_notes || "");
  async function update(status: string) {
    const res = await updateRiskReview({ data: { id: r.id, status: status as any, admin_notes: notes } });
    if (!res.ok) return toast.error(res.error || "Failed");
    toast.success("Updated"); onChange();
  }
  return (
    <div className="rounded-md border p-3">
      <div className="flex justify-between">
        <div>
          <strong className="text-sm">{r.target_type}</strong> <span className="text-xs">{r.target_id.slice(0, 8)}…</span>
          <p className="text-xs text-muted-foreground">{r.reason} · score {r.risk_score} · {r.status}</p>
        </div>
      </div>
      <Textarea className="mt-2" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Admin notes" />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => update("reviewing")}>Reviewing</Button>
        <Button size="sm" variant="outline" onClick={() => update("cleared")}>Cleared</Button>
        <Button size="sm" variant="outline" onClick={() => update("restricted")}>Restrict</Button>
        <Button size="sm" variant="destructive" onClick={() => update("escalated")}>Escalate</Button>
      </div>
    </div>
  );
}
