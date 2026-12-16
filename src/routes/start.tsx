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
import { validateDraftForReview } from "@/lib/fundraiser-review";
import { useI18n } from "@/lib/i18n";
import { START_COPY } from "@/lib/copy/start";
import { categoryLabel } from "@/lib/copy/home";
import { localizeError } from "@/lib/copy/errors";

export const Route = createFileRoute("/start")({
  validateSearch: (s: Record<string, unknown>): { draft?: string } =>
    typeof s.draft === "string" ? { draft: s.draft } : {},
  head: () => ({ meta: [{ title: "Start a fundraiser — REVERS CANADA" }] }),
  component: StartPage,
});

const STEP_COUNT = 7;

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


function wordCount(s: string) { return s.trim() ? s.trim().split(/\s+/).length : 0; }
function emailValid(e: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

function StartPage() {
  const navigate = useNavigate();
  const { uiLang } = useI18n();
  const c = START_COPY[uiLang];
  const { draft: draftId } = Route.useSearch();
  const { user, configured } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(empty);
  const [currentDraftId, setCurrentDraftId] = useState<string | undefined>(draftId);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  // Load a saved DB draft when ?draft=<id> is in the URL and user is signed in
  useEffect(() => {
    let cancelled = false;
    async function loadFromDb() {
      if (!draftId || !user || !configured) return;
      const res = await getDraftCampaignById({ data: { id: draftId } });
      const row = res.row;
      if (cancelled || !row) return;
      setData({
        beneficiary_type: row.beneficiary_type ?? "myself",
        category: row.category ?? "",
        title: row.title ?? "",
        goal_amount: Number(row.goal_amount) || 5000,
        city: row.city ?? "",
        province: row.province ?? "ON",
        urgency: (row.urgency as Urgency) ?? "normal",
        deadline: row.deadline ?? "",
        story: row.story ?? "",
        organizer_name: row.organizer_name ?? "",
        organizer_email: row.organizer_email ?? "",
        organizer_phone: row.organizer_phone ?? "",
        organizer_relationship: row.organizer_relationship ?? "",
        beneficiary_name: row.beneficiary_name ?? "",
        cover_image_url: row.cover_image_url ?? "",
        consent_truthful: false,
        consent_permission: false,
        consent_verification: false,
        consent_terms: false,
      });
      setCurrentDraftId(row.id);
    }
    void loadFromDb();
    return () => { cancelled = true; };
  }, [draftId, user, configured]);

  // Local fallback (only when not editing a DB draft)
  useEffect(() => {
    if (draftId) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setData({ ...empty, ...JSON.parse(raw) });
    } catch { /* noop */ }
  }, [draftId]);
  useEffect(() => {
    if (currentDraftId) return; // once persisted, stop mirroring to localStorage
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch { /* noop */ }
  }, [data, currentDraftId]);

  const set = <K extends keyof FormData>(k: K, v: FormData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  function validateForPublish(): string | null {
    const invalid = validateDraftForReview(data);
    if (invalid) return localizeError(invalid, uiLang);
    if (!data.consent_truthful || !data.consent_permission || !data.consent_verification || !data.consent_terms) {
      return c.tConsents;
    }
    return null;
  }

  async function handleImageUpload(file: File) {
    if (!configured || !user) {
      toast.error(c.tSignInUpload);
      return;
    }
    setUploading(true);
    try {
      const url = await uploadCoverImage(file, user.id, currentDraftId);
      set("cover_image_url", url);
      toast.success(c.tUploaded);
    } catch (e: unknown) {
      console.error("cover upload failed", e instanceof Error ? e.message : e);
      toast.error(c.tUploadFailed);
    } finally { setUploading(false); }
  }

  function toDraftPayload() {
    return {
      id: currentDraftId,
      title: data.title,
      story: data.story,
      category: data.category,
      goal_amount: Number(data.goal_amount) || 0,
      city: data.city,
      province: data.province,
      urgency: data.urgency,
      deadline: data.deadline || null,
      cover_image_url: data.cover_image_url,
      beneficiary_type: data.beneficiary_type,
      beneficiary_name: data.beneficiary_name,
      organizer_name: data.organizer_name,
      organizer_email: data.organizer_email,
      organizer_phone: data.organizer_phone,
      organizer_relationship: data.organizer_relationship,
    };
  }

  async function saveDraft() {
    if (!configured || !user) {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch { /* noop */ }
      toast.success(c.tDraftLocal);
      return;
    }
    setSavingDraft(true);
    try {
      const res = await saveDraftCampaign({ data: toDraftPayload() });
      if (!res.ok) { toast.error(localizeError(res.error)); return; }
      setCurrentDraftId(res.id);
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* noop */ }
      toast.success(c.tDraftSaved);
    } finally { setSavingDraft(false); }
  }

  async function publish() {
    const err = validateForPublish();
    if (err) { toast.error(err); return; }
    if (wordCount(data.story) < 100) {
      if (!confirm(c.confirmShort)) return;
    }
    if (!configured) {
      toast.success(c.tPreviewOnly);
      return;
    }
    if (!user) {
      toast.error(c.tSignInPublish);
      navigate({ to: "/signup" });
      return;
    }
    setSubmitting(true);
    try {
      // Ensure draft exists in DB, then publish
      const saved = await saveDraftCampaign({ data: toDraftPayload() });
      if (!saved.ok) { toast.error(localizeError(saved.error)); return; }
      const pub = await publishDraftCampaign({ data: {
        id: saved.id,
        consent_truthful: data.consent_truthful,
        consent_permission: data.consent_permission,
        consent_verification: data.consent_verification,
        consent_terms: data.consent_terms,
      } });
      if (!pub.ok) { toast.error(localizeError(pub.error)); return; }
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* noop */ }
      toast.success(c.tSubmitted);
      navigate({ to: "/fundraiser/$id", params: { id: pub.id } });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : c.tPublishFailed;
      toast.error(msg);
    } finally { setSubmitting(false); }
  }



  const wc = wordCount(data.story);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      {!configured && (
        <div className="mb-6 rounded-md border border-dashed bg-muted/40 p-3 text-xs text-muted-foreground">
          {c.previewMode}
        </div>
      )}
      <div className="mb-8 flex items-center gap-1">
        {c.steps.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-1">
            <div className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
              i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}>{i + 1}</div>
            {i < STEP_COUNT - 1 && <div className={`h-1 flex-1 rounded ${i < step ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>
      <h1 className="text-2xl font-bold">{c.steps[step]}</h1>

      <div className="mt-6 space-y-4 rounded-xl border bg-card p-6">
        {step === 0 && (
          <div className="grid gap-3">
            <Label>{c.who}</Label>
            {BENEFICIARY_TYPES.map((b) => (
              <label key={b.value} className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 hover:bg-accent ${data.beneficiary_type === b.value ? "border-primary bg-accent" : ""}`}>
                <input type="radio" checked={data.beneficiary_type === b.value} onChange={() => set("beneficiary_type", b.value)} />
                <span>{c.beneficiary[b.value] ?? b.label}</span>
              </label>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => (
              <button key={cat} type="button" onClick={() => set("category", cat)}
                className={`rounded-md border p-4 text-left text-sm font-semibold ${data.category === cat ? "border-primary bg-accent" : ""}`}>
                {categoryLabel(cat, uiLang).name}
              </button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div><Label>{c.title}</Label><Input value={data.title} onChange={(e) => set("title", e.target.value)} placeholder={c.titlePh} /></div>
            <div><Label>{c.goal}</Label><Input type="number" min={100} value={data.goal_amount} onChange={(e) => set("goal_amount", Number(e.target.value))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{c.city}</Label><Input value={data.city} onChange={(e) => set("city", e.target.value)} /></div>
              <div>
                <Label>{c.province}</Label>
                <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm"
                  value={data.province} onChange={(e) => set("province", e.target.value)}>
                  {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{c.urgency}</Label>
                <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm"
                  value={data.urgency} onChange={(e) => set("urgency", e.target.value as Urgency)}>
                  <option value="normal">{c.urgencyLabels.normal}</option><option value="urgent">{c.urgencyLabels.urgent}</option><option value="critical">{c.urgencyLabels.critical}</option>
                </select>
              </div>
              <div>
                <Label>{c.deadline}</Label>
                <Input type="date" value={data.deadline} onChange={(e) => set("deadline", e.target.value)} />
              </div>
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <Label>{c.story}</Label>
            <Textarea rows={12} value={data.story} onChange={(e) => set("story", e.target.value)} placeholder={c.storyPh} />
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className={wc < 100 ? "text-muted-foreground" : "text-success"}>{wc} {c.words} {wc < 100 && c.wordsHint}</span>
            </div>
            <div className="mt-4 rounded-md bg-muted/50 p-3 text-xs">
              <strong className="block mb-1">{c.promptsTitle}</strong>
              <ul className="list-disc pl-5 space-y-0.5 text-muted-foreground">
                {c.prompts.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{c.orgName}</Label><Input value={data.organizer_name} onChange={(e) => set("organizer_name", e.target.value)} /></div>
              <div><Label>{c.orgEmail}</Label><Input type="email" value={data.organizer_email} onChange={(e) => set("organizer_email", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{c.orgPhone}</Label><Input type="tel" value={data.organizer_phone} onChange={(e) => set("organizer_phone", e.target.value)} /></div>
              <div><Label>{c.orgRel}</Label><Input value={data.organizer_relationship} onChange={(e) => set("organizer_relationship", e.target.value)} placeholder={c.orgRelPh} /></div>
            </div>
            <div><Label>{c.benName}</Label><Input value={data.beneficiary_name} onChange={(e) => set("beneficiary_name", e.target.value)} /></div>
            <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
              {c.verifyNote}
            </p>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-4">
            <div>
              <Label>{c.cover}</Label>
              <Input type="file" accept="image/*" disabled={uploading}
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }} />
              {uploading && <p className="mt-1 text-xs text-muted-foreground">{c.uploading}</p>}
            </div>
            <div>
              <Label>{c.coverUrl}</Label>
              <Input value={data.cover_image_url} onChange={(e) => set("cover_image_url", e.target.value)} placeholder="https://..." />
            </div>
            {(data.cover_image_url || PLACEHOLDER_COVER) && (
              <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
                <img src={data.cover_image_url || PLACEHOLDER_COVER} alt={c.previewAlt} className="h-full w-full object-cover" />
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
                <div className="text-xs uppercase text-muted-foreground">{data.category ? categoryLabel(data.category, uiLang).name : c.category}</div>
                <h3 className="mt-1 font-semibold">{data.title || c.untitled}</h3>
                <div className="mt-1 text-xs text-muted-foreground">{data.city}, {data.province}</div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${pct(0, data.goal_amount)}%` }} />
                </div>
                <div className="mt-2 text-xs"><strong>{cad(0)}</strong> {c.raisedOf} {cad(data.goal_amount)}</div>
              </div>
            </div>
            <div className="rounded-md border p-4 text-sm">
              <div className="font-semibold">{data.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{c.by} {data.organizer_name || "—"} · {c.urgencyLabels[data.urgency] ?? data.urgency}</div>
              <p className="mt-3 line-clamp-5 whitespace-pre-line text-muted-foreground">{data.story || c.noStory}</p>
            </div>
            <div className="space-y-3 rounded-md border bg-muted/30 p-4 text-sm">
              <div className="font-semibold">{c.legal}</div>
              {(["consent_truthful", "consent_permission", "consent_verification", "consent_terms"] as const).map((key) => (
                <label key={key} className="flex items-start gap-2">
                  <Checkbox
                    checked={data[key]}
                    onCheckedChange={(v) => set(key, Boolean(v))}
                  />
                  <span>{c.consents[key]}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>{c.back}</Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={saveDraft} disabled={savingDraft || submitting}>
            {savingDraft ? c.saving : c.saveDraft}
          </Button>
          {step < STEP_COUNT - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>{c.next}</Button>
          ) : (
            <Button onClick={publish} disabled={submitting}>{submitting ? c.publishing : c.publish}</Button>
          )}
        </div>
      </div>

      {!user && configured && (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {c.needAccount} <Link to="/signup" className="text-primary">{c.signUp}</Link>
        </p>
      )}
    </div>
  );
}
