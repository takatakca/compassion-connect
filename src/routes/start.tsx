import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { CATEGORIES, PROVINCES } from "@/lib/types";
import { toast } from "sonner";
import { supabase, supabaseConfigured } from "@/lib/supabase";

export const Route = createFileRoute("/start")({
  head: () => ({ meta: [{ title: "Start a fundraiser — REVERS CANADA" }] }),
  component: StartPage,
});

const STEPS = ["Beneficiary", "Category", "Details", "Story", "Organizer", "Preview"] as const;

function StartPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    beneficiary_type: "myself",
    category: "",
    title: "",
    goal_amount: 5000,
    city: "",
    province: "ON",
    urgency: "normal" as const,
    story: "",
    organizer_name: "",
    organizer_email: "",
    cover_image_url: "",
  });
  const set = <K extends keyof typeof data>(k: K, v: (typeof data)[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  async function publish() {
    if (!supabaseConfigured || !supabase) {
      toast.success("Saved locally (preview). Supabase not configured yet — enable it to persist.");
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("campaigns").insert({
      ...data,
      organizer_id: user?.id ?? null,
      raised_amount: 0,
      donation_count: 0,
      status: "pending",
    });
    if (error) return toast.error(error.message);
    toast.success("Fundraiser submitted for review!");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 items-center gap-2">
            <div className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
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
            {["myself", "someone_else", "charity", "business"].map((v) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 rounded-md border p-3 hover:bg-accent">
                <input type="radio" checked={data.beneficiary_type === v} onChange={() => set("beneficiary_type", v)} />
                <span className="capitalize">{v.replace("_", " ")}</span>
              </label>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" onClick={() => set("category", c)}
                className={`rounded-md border p-4 text-left ${data.category === c ? "border-primary bg-accent" : ""}`}>
                <div className="font-semibold">{c}</div>
              </button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div><Label>Title</Label><Input value={data.title} onChange={(e) => set("title", e.target.value)} placeholder="A clear, hopeful title" /></div>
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
            <div>
              <Label>Urgency</Label>
              <select className="mt-1 h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={data.urgency} onChange={(e) => set("urgency", e.target.value as typeof data.urgency)}>
                <option value="normal">Normal</option><option value="urgent">Urgent</option><option value="critical">Critical</option>
              </select>
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <Label>Tell your story</Label>
            <Textarea rows={10} value={data.story} onChange={(e) => set("story", e.target.value)} placeholder="Share why this fundraiser matters. We recommend at least 100 words." />
            <p className="mt-2 text-xs text-muted-foreground">{data.story.split(/\s+/).filter(Boolean).length} words</p>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <div><Label>Organizer name</Label><Input value={data.organizer_name} onChange={(e) => set("organizer_name", e.target.value)} /></div>
            <div><Label>Organizer email</Label><Input type="email" value={data.organizer_email} onChange={(e) => set("organizer_email", e.target.value)} /></div>
            <div><Label>Cover image URL</Label><Input value={data.cover_image_url} onChange={(e) => set("cover_image_url", e.target.value)} placeholder="https://..." /></div>
          </div>
        )}
        {step === 5 && (
          <div className="space-y-2 text-sm">
            <div><strong>Title:</strong> {data.title || "—"}</div>
            <div><strong>Category:</strong> {data.category || "—"}</div>
            <div><strong>Goal:</strong> ${data.goal_amount}</div>
            <div><strong>Location:</strong> {data.city}, {data.province}</div>
            <div><strong>Urgency:</strong> {data.urgency}</div>
            <div><strong>Story:</strong> <p className="mt-1 line-clamp-4 text-muted-foreground">{data.story}</p></div>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)}>Next</Button>
        ) : (
          <Button onClick={publish}>Publish fundraiser</Button>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Need an account first? <Link to="/signup" className="text-primary">Sign up</Link>
      </p>
    </div>
  );
}
