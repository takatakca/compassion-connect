import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { getCampaignById, getCampaignUpdates, createCampaignUpdate } from "@/lib/campaigns";
import { useAuth } from "@/hooks/use-auth";
import type { Campaign, CampaignUpdate } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/campaigns/$id/updates")({
  head: () => ({ meta: [{ title: "Post update — REVERS CANADA" }] }),
  component: UpdatesPage,
});

function UpdatesPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const [c, setC] = useState<Campaign | null>(null);
  const [updates, setUpdates] = useState<CampaignUpdate[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const [cc, ups] = await Promise.all([getCampaignById(id), getCampaignUpdates(id)]);
    setC(cc); setUpdates(ups);
  }
  useEffect(() => { refresh(); }, [id]);

  if (c && user && c.organizer_id !== user.id)
    return <div className="py-20 text-center"><p>You don't have permission to post updates.</p></div>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) { toast.error("Title and content required"); return; }
    setSaving(true);
    try {
      await createCampaignUpdate(id, title, content);
      toast.success("Update posted");
      setTitle(""); setContent("");
      refresh();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setSaving(false); }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Updates</h1>
        <Button asChild variant="outline"><Link to="/dashboard/campaigns">Back</Link></Button>
      </div>
      {c && <p className="mt-1 text-sm text-muted-foreground">{c.title}</p>}

      <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl border bg-card p-6">
        <div><Label>Update title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Day 7: thank you!" /></div>
        <div><Label>Content</Label><Textarea rows={6} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Share progress, photos descriptions, news…" /></div>
        <div className="flex justify-end"><Button disabled={saving}>{saving ? "Posting…" : "Post update"}</Button></div>
      </form>

      <h2 className="mt-10 text-lg font-semibold">Posted updates</h2>
      {updates.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No updates yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {updates.map((u) => (
            <li key={u.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{u.title}</h3>
                <span className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-CA")}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{u.content}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
