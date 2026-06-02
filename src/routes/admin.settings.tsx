import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getPlatformSettings, updatePlatformSettings } from "@/lib/settings.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({ component: Page });

function Page() {
  const get = useServerFn(getPlatformSettings);
  const save = useServerFn(updatePlatformSettings);
  const [s, setS] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { get({}).then((r) => setS(r.settings)); }, [get]);

  if (!s) return <div className="rounded-xl border p-10 text-center text-muted-foreground">Loading settings…</div>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await save({ data: {
      platform_tip_enabled: !!s.platform_tip_enabled,
      suggested_tips: Array.isArray(s.suggested_tips) ? s.suggested_tips.map(Number) : [5, 10, 15],
      processing_fee_text: s.processing_fee_text || "",
      minimum_donation: Number(s.minimum_donation),
      max_goal_warning: Number(s.max_goal_warning),
      require_admin_approval: !!s.require_admin_approval,
      require_verification_for_withdrawal: !!s.require_verification_for_withdrawal,
    } });
    setBusy(false);
    if (!res.ok) toast.error(res.error || "Failed"); else toast.success("Settings saved");
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5">
      <h1 className="text-2xl font-bold">Platform settings</h1>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div><Label>Platform tip enabled</Label><p className="text-xs text-muted-foreground">Show optional tip on the donation form.</p></div>
        <Switch checked={!!s.platform_tip_enabled} onCheckedChange={(v) => setS({ ...s, platform_tip_enabled: v })} />
      </div>

      <div>
        <Label>Suggested tip percentages (comma separated)</Label>
        <Input value={Array.isArray(s.suggested_tips) ? s.suggested_tips.join(",") : "5,10,15"}
          onChange={(e) => setS({ ...s, suggested_tips: e.target.value.split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n)) })} />
      </div>

      <div>
        <Label>Processing fee display text</Label>
        <Input value={s.processing_fee_text ?? ""} onChange={(e) => setS({ ...s, processing_fee_text: e.target.value })} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Minimum donation (CAD)</Label>
          <Input type="number" min={0} value={s.minimum_donation} onChange={(e) => setS({ ...s, minimum_donation: e.target.value })} />
        </div>
        <div>
          <Label>Max fundraiser goal warning</Label>
          <Input type="number" min={1000} value={s.max_goal_warning} onChange={(e) => setS({ ...s, max_goal_warning: e.target.value })} />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div><Label>Require admin approval</Label><p className="text-xs text-muted-foreground">Campaigns start as draft → pending until approved.</p></div>
        <Switch checked={!!s.require_admin_approval} onCheckedChange={(v) => setS({ ...s, require_admin_approval: v })} />
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div><Label>Require verification before withdrawal</Label><p className="text-xs text-muted-foreground">Block withdrawals until organizer is verified.</p></div>
        <Switch checked={!!s.require_verification_for_withdrawal} onCheckedChange={(v) => setS({ ...s, require_verification_for_withdrawal: v })} />
      </div>

      <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save settings"}</Button>
    </form>
  );
}
