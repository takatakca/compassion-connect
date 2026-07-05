import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { CATEGORIES, PROVINCES, BENEFICIARY_TYPES, PLACEHOLDER_COVER, type Urgency } from "@/lib/types";
import { toast } from "sonner";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { uploadCoverImage } from "@/lib/campaigns";
import { saveDraftCampaign, getDraftCampaignById, publishDraftCampaign } from "@/lib/drafts.functions";
import { useAuth } from "@/hooks/use-auth";
import { cad, pct } from "@/lib/format";

export const Route = createFileRoute("/start")({
  validateSearch: (s: Record<string, unknown>) => ({ draft: typeof s.draft === "string" ? s.draft : undefined }),
  head: () => ({ meta: [{ title: "Start a fundraiser — REVERS CANADA" }] }),
  component: StartPage,
});

const STEPS = ["Beneficiary", "Category", "Basics", "Story", "Organizer", "Media", "Preview"] as const;

interface FormData {
  beneficiary_type: string;
  category: string;
  title: string;
  goal_amount: number;
  city: string;
  province: string;
  urgency: Urgency;
  deadline: string;
  story: string;
  organizer_name: string;
  organizer_email: string;
  organizer_phone: string;
  organizer_relationship: string;
  beneficiary_name: string;
  cover_image_url: string;
  consent_truthful: boolean;
  consent_permission: boolean;
  consent_verification: boolean;
  consent_terms: boolean;
}

const empty: FormData = {
  beneficiary_type: "myself",
  category: "",
  title: "",
  goal_amount: 5000,
  city: "",
  province: "ON",
  urgency: "normal",
  deadline: "",
  story: "",
  organizer_name: "",
  organizer_email: "",
  organizer_phone: "",
  organizer_relationship: "",
  beneficiary_name: "",
  cover_image_url: "",
  consent_truthful: false,
  consent_permission: false,
  consent_verification: false,
  consent_terms: false,
};

const DRAFT_KEY = "revers_draft_campaign";

const STORY_PROMPTS = [
  "Who are the funds for?",
  "What happened?",
  "Why is support needed now?",
  "How will the money be used?",
  "What impact will donations make?",
];

function wordCount(s: string) { return s.trim() ? s.trim().split(/\s+/).length : 0; }
function emailValid(e: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

function StartPage() {
  const navigate = useNavigate();
  const { user, configured } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(empty);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setData({ ...empty, ...JSON.parse(raw) });
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch {}
  }, [data]);

  const set = <K extends keyof FormData>(k: K, v: FormData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  function validateForPublish(): string | null {
    if (data.title.trim().length < 10) return "Title must be at least 10 characters";
    if (!data.category) return "Please choose a category";
    if (!data.goal_amount || data.goal_amount < 100) return "Goal amount must be at least $100";
    if (!data.city.trim()) return "City is required";
    if (!data.province) return "Province is required";
    if (!data.organizer_name.trim()) return "Organizer name is required";
    if (!emailValid(data.organizer_email)) return "Valid organizer email is required";
    if (!data.story.trim()) return "Please tell your story";
    if (!data.consent_truthful || !data.consent_permission || !data.consent_verification || !data.consent_terms) {
      return "Please accept all four legal consent checkboxes in the Preview step";
    }
    return null;
  }

  async function handleImageUpload(file: File) {
    if (!configured || !user) {
      toast.error("Sign in and connect Supabase to upload images. Use an image URL instead for now.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadCoverImage(file, user.id);
      set("cover_image_url", url);
      toast.success("Image uploaded");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      toast.error(`Upload failed: ${msg}. You can paste an image URL instead.`);
    } finally { setUploading(false); }
  }

  async function save(status: "draft" | "pending") {
    if (status === "pending") {
      const err = validateForPublish();
      if (err) { toast.error(err); return; }
      if (wordCount(data.story) < 100) {
        if (!confirm("Your story is under 100 words. Publish anyway?")) return;
      }
    }
    if (!configured) {
      toast.success("Preview mode only — connect Supabase to save campaigns.");
      return;
    }
    if (!user) {
      toast.error("Please sign in to save a campaign.");
      navigate({ to: "/signup" });
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...data,
        cover_image_url: data.cover_image_url || PLACEHOLDER_COVER,
        organizer_id: user.id,
        raised_amount: 0,
        donation_count: 0,
        status,
        deadline: data.deadline || null,
      };
      const created = await createCampaign(payload);
      if (status === "draft") {
        toast.success("Draft saved");
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
      } else if (created) {
        toast.success("Fundraiser submitted for review!");
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
        navigate({ to: "/fundraiser/$id", params: { id: created.id } });
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Save failed";
      toast.error(msg);
    } finally { setSubmitting(false); }
  }

  const wc = wordCount(data.story);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      {!configured && (
        <div className="mb-6 rounded-md border border-dashed bg-muted/40 p-3 text-xs text-muted-foreground">
          Preview mode — drafts saved locally. Connect Supabase to publish real fundraisers.
        </div>
      )}
      <div className="mb-8 flex items-center gap-1">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-1">
            <div className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
              i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}>{i + 1}</div>
            {i < STEPS.length - 1 && <div className={`h-1 flex-1 rounded ${i < step ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>
      <h1 className="text-2xl font-bold">{STEPS[step]}</h1>

      <div className="mt-6 space-y-4 rounded-xl border bg-card p-6">
        {step === 0 && (
          <div className="grid gap-3">
            <Label>Who are you fundraising for?</Label>
            {BENEFICIARY_TYPES.map((b) => (
              <label key={b.value} className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 hover:bg-accent ${data.beneficiary_type === b.value ? "border-primary bg-accent" : ""}`}>
                <input type="radio" checked={data.beneficiary_type === b.value} onChange={() => set("beneficiary_type", b.value)} />
                <span>{b.label}</span>
              </label>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" onClick={() => set("category", c)}
                className={`rounded-md border p-4 text-left text-sm font-semibold ${data.category === c ? "border-primary bg-accent" : ""}`}>
                {c}
              </button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div><Label>Fundraiser title</Label><Input value={data.title} onChange={(e) => set("title", e.target.value)} placeholder="A clear, hopeful title" /></div>
            <div><Label>Goal amount (CAD)</Label><Input type="number" min={100} value={data.goal_amount} onChange={(e) => set("goal_amount", Number(e.target.value))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>City</Label><Input value={data.city} onChange={(e) => set("city", e.target.value)} /></div>
              <div>
                <Label>Province</Label>
                <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm"
                  value={data.province} onChange={(e) => set("province", e.target.value)}>
                  {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Urgency</Label>
                <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm"
                  value={data.urgency} onChange={(e) => set("urgency", e.target.value as Urgency)}>
                  <option value="normal">Normal</option><option value="urgent">Urgent</option><option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <Label>Deadline (optional)</Label>
                <Input type="date" value={data.deadline} onChange={(e) => set("deadline", e.target.value)} />
              </div>
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <Label>Tell your story</Label>
            <Textarea rows={12} value={data.story} onChange={(e) => set("story", e.target.value)} placeholder="Share why this fundraiser matters." />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className={wc < 100 ? "text-muted-foreground" : "text-success"}>{wc} words {wc < 100 && `(at least 100 recommended)`}</span>
            </div>
            <div className="mt-4 rounded-md bg-muted/50 p-3 text-xs">
              <strong className="block mb-1">Helpful prompts:</strong>
              <ul className="list-disc pl-5 space-y-0.5 text-muted-foreground">
                {STORY_PROMPTS.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Organizer full name</Label><Input value={data.organizer_name} onChange={(e) => set("organizer_name", e.target.value)} /></div>
              <div><Label>Organizer email</Label><Input type="email" value={data.organizer_email} onChange={(e) => set("organizer_email", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Organizer phone</Label><Input type="tel" value={data.organizer_phone} onChange={(e) => set("organizer_phone", e.target.value)} /></div>
              <div><Label>Relationship to beneficiary</Label><Input value={data.organizer_relationship} onChange={(e) => set("organizer_relationship", e.target.value)} placeholder="e.g. parent, friend" /></div>
            </div>
            <div><Label>Beneficiary name (optional)</Label><Input value={data.beneficiary_name} onChange={(e) => set("beneficiary_name", e.target.value)} /></div>
            <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
              Identity verification will be required before any funds can be withdrawn. We may contact you for documentation.
            </p>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-4">
            <div>
              <Label>Cover image (upload)</Label>
              <Input type="file" accept="image/*" disabled={uploading}
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }} />
              {uploading && <p className="mt-1 text-xs text-muted-foreground">Uploading…</p>}
            </div>
            <div>
              <Label>Or paste an image URL</Label>
              <Input value={data.cover_image_url} onChange={(e) => set("cover_image_url", e.target.value)} placeholder="https://..." />
            </div>
            {(data.cover_image_url || PLACEHOLDER_COVER) && (
              <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
                <img src={data.cover_image_url || PLACEHOLDER_COVER} alt="Preview" className="h-full w-full object-cover" />
              </div>
            )}
          </div>
        )}
        {step === 6 && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border bg-card">
              <div className="aspect-video bg-muted">
                <img src={data.cover_image_url || PLACEHOLDER_COVER} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <div className="text-xs uppercase text-muted-foreground">{data.category || "Category"}</div>
                <h3 className="mt-1 font-semibold">{data.title || "Untitled fundraiser"}</h3>
                <div className="mt-1 text-xs text-muted-foreground">{data.city}, {data.province}</div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${pct(0, data.goal_amount)}%` }} />
                </div>
                <div className="mt-2 text-xs"><strong>{cad(0)}</strong> raised of {cad(data.goal_amount)}</div>
              </div>
            </div>
            <div className="rounded-md border p-4 text-sm">
              <div className="font-semibold">{data.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">By {data.organizer_name || "—"} · {data.urgency}</div>
              <p className="mt-3 line-clamp-5 whitespace-pre-line text-muted-foreground">{data.story || "No story yet."}</p>
            </div>
            <div className="space-y-3 rounded-md border bg-muted/30 p-4 text-sm">
              <div className="font-semibold">Legal consent</div>
              {[
                ["consent_truthful", "All information I've provided is truthful and accurate."],
                ["consent_permission", "I have permission from the beneficiary (or am the beneficiary)."],
                ["consent_verification", "I agree to identity and beneficiary verification if requested."],
                ["consent_terms", "I agree to the Terms, Refund Policy, and Community Guidelines."],
              ].map(([key, label]) => (
                <label key={key} className="flex items-start gap-2">
                  <Checkbox
                    checked={(data as any)[key]}
                    onCheckedChange={(v) => set(key as keyof typeof data, Boolean(v) as any)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save("draft")} disabled={submitting}>Save draft</Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Next</Button>
          ) : (
            <Button onClick={() => save("pending")} disabled={submitting}>{submitting ? "Publishing…" : "Publish for review"}</Button>
          )}
        </div>
      </div>

      {!user && configured && (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          You'll need an account to publish. <Link to="/signup" className="text-primary">Sign up</Link>
        </p>
      )}
    </div>
  );
}
