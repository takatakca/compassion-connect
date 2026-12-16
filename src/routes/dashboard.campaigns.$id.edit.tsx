import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { CATEGORIES, PROVINCES, type Campaign, type Urgency } from "@/lib/types";
import { getCampaignById } from "@/lib/campaigns";
import { updateCampaignDetails } from "@/lib/campaign-editor.functions";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY } from "@/lib/copy/dashboard";
import { categoryLabel } from "@/lib/copy/home";

export const Route = createFileRoute("/dashboard/campaigns/$id/edit")({
  head: () => ({ meta: [{ title: "Edit fundraiser — REVERS CANADA" }] }),
  component: EditCampaign,
});

function EditCampaign() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { uiLang } = useI18n();
  const t = DASHBOARD_COPY[uiLang].edit;
  const [c, setC] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { getCampaignById(id).then((x) => { setC(x); setLoading(false); }); }, [id]);

  if (loading) return <div className="py-20 text-center text-sm text-muted-foreground">{t.loading}</div>;
  if (!c) return <div className="py-20 text-center"><p>{t.notFound}</p><Button asChild className="mt-4"><Link to="/dashboard/campaigns">{t.back}</Link></Button></div>;
  if (user && c.organizer_id !== user.id) return <div className="py-20 text-center"><p>{t.noPermission}</p></div>;

  const set = <K extends keyof Campaign>(k: K, v: Campaign[K]) => setC((p) => p ? { ...p, [k]: v } : p);

  async function save() {
    if (!c) return;
    setSaving(true);
    try {
      const result = await updateCampaignDetails({ data: {
        id: c.id, title: c.title, story: c.story, goal_amount: c.goal_amount,
        category: c.category, city: c.city, province: c.province, urgency: c.urgency,
        cover_image_url: c.cover_image_url,
      } });
      if (!result.ok) throw new Error(result.error);
      toast.success(t.saved);
      navigate({ to: "/dashboard/campaigns" });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : t.saveFailed);
    } finally { setSaving(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <div className="mt-6 space-y-4 rounded-xl border bg-card p-6">
        <div><Label>{t.fTitle}</Label><Input value={c.title} onChange={(e) => set("title", e.target.value)} /></div>
        <div><Label>{t.story}</Label><Textarea rows={10} value={c.story} onChange={(e) => set("story", e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>{t.goal}</Label><Input type="number" value={c.goal_amount} onChange={(e) => set("goal_amount", Number(e.target.value))} /></div>
          <div>
            <Label>{t.category}</Label>
            <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm" value={c.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((x) => <option key={x} value={x}>{categoryLabel(x, uiLang).name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div><Label>{t.city}</Label><Input value={c.city} onChange={(e) => set("city", e.target.value)} /></div>
          <div>
            <Label>{t.province}</Label>
            <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm" value={c.province} onChange={(e) => set("province", e.target.value)}>
              {PROVINCES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <Label>{t.urgency}</Label>
            <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm" value={c.urgency} onChange={(e) => set("urgency", e.target.value as Urgency)}>
              <option value="normal">{t.urgencyLabels.normal}</option><option value="urgent">{t.urgencyLabels.urgent}</option><option value="critical">{t.urgencyLabels.critical}</option>
            </select>
          </div>
        </div>
        <div><Label>{t.cover}</Label><Input value={c.cover_image_url} onChange={(e) => set("cover_image_url", e.target.value)} /></div>
      </div>
      <div className="mt-6 flex justify-between">
        <Button asChild variant="outline"><Link to="/dashboard/campaigns">{t.cancel}</Link></Button>
        <Button onClick={save} disabled={saving}>{saving ? t.saving : t.save}</Button>
      </div>
    </div>
  );
}
