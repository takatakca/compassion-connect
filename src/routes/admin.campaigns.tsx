import { createFileRoute } from "@tanstack/react-router";
import { cad, pct } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listModerationCampaigns, moderateCampaign } from "@/lib/moderation.functions";
import type { CampaignStatus } from "@/lib/types";
import type { ModerationCampaign } from "@/lib/moderation.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/campaigns")({
  component: AdminCampaigns,
});

const STATUSES: (CampaignStatus | "all")[] = ["all", "pending", "active", "suspended", "completed"];

function AdminCampaigns() {
  const list = useServerFn(listModerationCampaigns);
  const moderate = useServerFn(moderateCampaign);
  const [items, setItems] = useState<ModerationCampaign[]>([]);
  const [filter, setFilter] = useState<CampaignStatus | "all">("all");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const result = await list({});
      if ("error" in result && result.error) {
        toast.error(result.error);
        setItems([]);
      } else {
        setItems(result.rows as ModerationCampaign[]);
      }
    } catch {
      setItems([]);
      toast.error("Unable to load campaigns.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { void load(); }, []);

  const filtered = filter === "all" ? items : items.filter((c) => c.status === filter);

  async function patch(id: string, update: { status?: "active" | "suspended"; featured?: boolean }) {
    try {
      const result = await moderate({ data: { id, ...update } });
      if (!result.ok) { toast.error(result.error); return; }
      toast.success("Updated");
      await load();
    } catch {
      toast.error("Unable to update campaign.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Campaigns</h1>
        <div className="flex gap-1 text-sm">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`rounded-md px-3 py-1 capitalize ${filter === s ? "bg-primary text-primary-foreground" : "border"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr>
            <th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Consent</th><th className="p-3">Raised</th><th className="p-3">%</th><th className="p-3">Featured</th><th className="p-3">Actions</th>
          </tr></thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">Loading…</td></tr>}
            {!loading && filtered.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">None.</td></tr>}
            {filtered.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3">{c.title}</td>
                <td className="p-3 capitalize">{c.status}</td>
                <td className="p-3">{c.status === "pending"
                  ? c.has_legal_consent ? "Recorded" : "Awaiting organizer"
                  : "—"}</td>
                <td className="p-3">{cad(c.raised_amount)}</td>
                <td className="p-3">{pct(c.raised_amount, c.goal_amount)}%</td>
                <td className="p-3">{c.featured ? "Yes" : "No"}</td>
                <td className="space-x-1 p-3">
                  {c.status === "pending" && (c.has_legal_consent
                    ? <Button size="sm" variant="outline" onClick={() => patch(c.id, { status: "active" })}>Approve</Button>
                    : <span className="text-xs text-muted-foreground">Organizer consent required</span>)}
                  {!["suspended", "completed"].includes(c.status) && <Button size="sm" variant="outline" onClick={() => patch(c.id, { status: "suspended" })}>Suspend</Button>}
                  {c.status === "active" && <Button size="sm" variant="ghost" onClick={() => patch(c.id, { featured: !c.featured })}>{c.featured ? "Unfeature" : "Feature"}</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
