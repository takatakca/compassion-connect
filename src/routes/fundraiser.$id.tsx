import { createFileRoute, Link } from "@tanstack/react-router";
import { cad, pct } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Heart, MapPin, Calendar } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { getCampaignById, getCampaignUpdates } from "@/lib/campaigns";
import { createDonationCheckout, getCampaignDonations } from "@/lib/donations.functions";
import { useAuth } from "@/hooks/use-auth";
import type { Campaign, CampaignUpdate } from "@/lib/types";
import { PLACEHOLDER_COVER } from "@/lib/types";
import { supabaseConfigured } from "@/lib/supabase";
import { ShareButtons } from "@/components/ShareButtons";
import { ReportFundraiserModal } from "@/components/ReportFundraiserModal";
import { VerificationBadges, type CampaignVerificationStatus } from "@/components/VerificationBadges";
import { getCampaignVerificationStatus } from "@/lib/verification.functions";
import { CaptchaGate } from "@/components/CaptchaGate";
import { Honeypot } from "@/components/Honeypot";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { useI18n, type UiLang } from "@/lib/i18n";
import { PUBLIC_COPY } from "@/lib/copy/public";
import { localizeError } from "@/lib/copy/errors";

// Donation path in the three offered languages (the essential to translate).
const DONATE_COPY: Record<UiLang, {
  amount: string; tip: string; tipHint: string; name: string; email: string; message: string;
  anon: string; redirecting: string; donate: string;
}> = {
  en: { amount: "Amount (CAD)", tip: "Platform tip (optional)", tipHint: "Help keep REVERS free", name: "Your name", email: "Email", message: "Message (optional)", anon: "Donate anonymously", redirecting: "Redirecting…", donate: "Donate" },
  fr: { amount: "Montant (CAD)", tip: "Pourboire à la plateforme (facultatif)", tipHint: "Aidez REVERS à rester gratuit", name: "Votre nom", email: "Courriel", message: "Message (facultatif)", anon: "Donner anonymement", redirecting: "Redirection…", donate: "Donner" },
  es: { amount: "Importe (CAD)", tip: "Propina a la plataforma (opcional)", tipHint: "Ayude a que REVERS siga siendo gratuito", name: "Su nombre", email: "Correo electrónico", message: "Mensaje (opcional)", anon: "Donar de forma anónima", redirecting: "Redirigiendo…", donate: "Donar" },
};

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

export const Route = createFileRoute("/fundraiser/$id")({
  head: ({ params }) => ({
    meta: [{ title: `Fundraiser — REVERS CANADA` }, { name: "description", content: `Support fundraiser ${params.id}` }],
  }),
  component: CampaignDetail,
});

function CampaignDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const [c, setC] = useState<Campaign | null>(null);
  const [updates, setUpdates] = useState<CampaignUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [donations, setDonations] = useState<any[]>([]);
  const [donationsTotal, setDonationsTotal] = useState(0);
  const [donationsLimit, setDonationsLimit] = useState(10);
  const [verif, setVerif] = useState<CampaignVerificationStatus | undefined>(undefined);

  const fetchDonations = useServerFn(getCampaignDonations);
  const fetchVerif = useServerFn(getCampaignVerificationStatus);

  useEffect(() => {
    setLoading(true);
    Promise.all([getCampaignById(id), getCampaignUpdates(id)]).then(([camp, ups]) => {
      setC(camp); setUpdates(ups); setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!supabaseConfigured) return;
    fetchDonations({ data: { campaign_id: id, limit: donationsLimit, offset: 0 } })
      .then((r) => { setDonations(r.donations); setDonationsTotal(r.total); })
      .catch(() => {});
  }, [id, donationsLimit, fetchDonations]);

  useEffect(() => {
    if (!supabaseConfigured) return;
    fetchVerif({ data: { campaign_id: id } }).then((r) => setVerif(r.status)).catch(() => {});
  }, [id, fetchVerif]);

  if (loading) return <div className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">Loading…</div>;

  if (!c) return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Fundraiser not found</h1>
      <Button asChild className="mt-4"><Link to="/browse">Browse fundraisers</Link></Button>
    </div>
  );

  const isOrganizer = user && c.organizer_id === user.id;
  const isPublic = c.status === "active" || c.status === "completed";
  if (!isPublic && !isOrganizer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Not available</h1>
        <p className="mt-2 text-muted-foreground">This fundraiser is currently {c.status} and not publicly visible.</p>
        <Button asChild className="mt-4"><Link to="/browse">Browse fundraisers</Link></Button>
      </div>
    );
  }

  const p = pct(c.raised_amount, c.goal_amount);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {!isPublic && (
        <div className="mb-4 rounded-md border border-amber-500/50 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
          Status: <strong>{c.status}</strong> — only you and admins can see this page.
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="aspect-video overflow-hidden rounded-2xl bg-muted">
            <img src={c.cover_image_url || PLACEHOLDER_COVER} alt={c.title} className="h-full w-full object-cover" />
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs">
            <span className="rounded-full bg-accent px-3 py-1 font-medium">{c.category}</span>
            {c.urgency !== "normal" && (
              <span className="rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">
                {c.urgency === "critical" ? "Critical" : "Urgent"}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-bold md:text-4xl">{c.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{c.city}, {c.province}</span>
            <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />Started {new Date(c.created_at).toLocaleDateString("en-CA")}</span>
            {c.organizer_name && <span>Organized by <strong className="text-foreground">{c.organizer_name}</strong></span>}
          </div>

          <div className="mt-4">
            <VerificationBadges status={verif} />
          </div>

          {(c.beneficiary_name || c.organizer_relationship) && (
            <div className="mt-4 rounded-lg border bg-muted/40 p-4 text-sm">
              <div className="font-semibold">Beneficiary</div>
              <div className="mt-1 text-muted-foreground">
                {c.beneficiary_name && <>For <strong className="text-foreground">{c.beneficiary_name}</strong>. </>}
                {c.organizer_relationship && <>Organizer is the beneficiary's <strong className="text-foreground">{c.organizer_relationship}</strong>.</>}
              </div>
            </div>
          )}

          <article className="prose prose-slate mt-8 max-w-none whitespace-pre-line text-base leading-relaxed">
            {c.story}
          </article>

          <Section title="Updates">
            {updates.length === 0 ? (
              <p className="text-sm text-muted-foreground">No updates yet. Check back soon for news from the organizer.</p>
            ) : (
              <ul className="space-y-4">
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
          </Section>

          <Section title={`Recent donations${donationsTotal ? ` (${donationsTotal})` : ""}`}>
            {donations.length === 0 ? (
              <p className="text-sm text-muted-foreground">Be the first to donate.</p>
            ) : (
              <>
                <ul className="space-y-3">
                  {donations.map((d) => (
                    <li key={d.id} className="flex items-start justify-between gap-3 rounded-lg border bg-card p-4">
                      <div>
                        <div className="font-semibold">{d.anonymous ? "Anonymous" : d.donor_name}</div>
                        {d.message && <p className="mt-1 text-sm text-muted-foreground">{d.message}</p>}
                        <div className="mt-1 text-xs text-muted-foreground">{new Date(d.created_at).toLocaleString("en-CA")}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">{cad(Number(d.amount))}</div>
                      </div>
                    </li>
                  ))}
                </ul>
                {donationsTotal > donations.length && (
                  <div className="mt-4 text-center">
                    <Button variant="outline" onClick={() => setDonationsLimit((n) => n + 10)}>Load more</Button>
                  </div>
                )}
              </>
            )}
          </Section>

          <div className="mt-10 space-y-3">
            <div className="text-sm font-semibold">Share this fundraiser</div>
            <ShareButtons
              url={typeof window !== "undefined" ? window.location.href : `/fundraiser/${c.id}`}
              title={c.title}
            />
            <div className="flex flex-wrap gap-2 pt-2">
              <ReportFundraiserModal campaignId={c.id} />
              {isOrganizer && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/dashboard/campaigns/$id/edit" params={{ id: c.id }}>Edit fundraiser</Link>
                </Button>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DonateCard campaign={c} />
        </aside>
      </div>
    </div>
  );
}

function DonateCard({ campaign }: { campaign: Campaign }) {
  const p = pct(campaign.raised_amount, campaign.goal_amount);
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm">
      <div className="text-3xl font-bold">{cad(campaign.raised_amount)}</div>
      <div className="text-sm text-muted-foreground">raised of {cad(campaign.goal_amount)} goal</div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary" style={{ width: `${p}%` }} />
      </div>
      <div className="mt-2 text-xs text-muted-foreground">{campaign.donation_count} donations · {p}% funded</div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="mt-6 w-full" size="lg">
            <Heart className="h-4 w-4" fill="currentColor" /> Donate now
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Donate to this fundraiser</DialogTitle></DialogHeader>
          <DonateForm campaignId={campaign.id} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
      <p className="mt-3 text-xs text-muted-foreground text-center">
        Secure card payments via Stripe. Optional platform tip.
      </p>
    </div>
  );
}

function DonateForm({ campaignId, onClose }: { campaignId: string; onClose: () => void }) {
  const { uiLang } = useI18n();
  const d = DONATE_COPY[uiLang];
  const pd = PUBLIC_COPY[uiLang].donation;
  const checkout = useServerFn(createDonationCheckout);
  const [amount, setAmount] = useState("50");
  const [tip, setTip] = useState("0");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [anon, setAnon] = useState(false);
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [busy, setBusy] = useState(false);

  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!(amt >= 1)) { toast.error(pd.vMin); return; }
    if (!name.trim() || !email.trim()) { toast.error(pd.vNameEmail); return; }
    if (!consent) { toast.error(pd.vAccept); return; }
    if (CAPTCHA_REQUIRED && !captchaToken) { toast.error(pd.vCaptcha); return; }
    setBusy(true);
    try {
      const res = await checkout({
        data: {
          campaign_id: campaignId,
          amount: amt,
          platform_tip: Number(tip) || 0,
          donor_name: name.trim(),
          donor_email: email.trim(),
          message: message.trim(),
          anonymous: anon,
          hp,
          captcha_token: captchaToken,
        },
      });
      if (!res.ok) {
        toast.error(res.error ? localizeError(res.error, uiLang) : pd.startFailed);
        if (res.error?.toLowerCase().includes("not configured")) {
          toast.message(pd.previewPayments);
        }
        return;
      }
      if (res.url) window.location.href = res.url;
      else toast.error(pd.noCheckout);
    } catch (e: any) {
      toast.error(e?.message ? localizeError(e.message, uiLang) : pd.checkoutFailed);
    } finally { setBusy(false); onClose(); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <Honeypot value={hp} onChange={setHp} />
      <div>
        <Label>{d.amount}</Label>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {["25", "50", "100"].map((v) => (
            <Button key={v} type="button" variant={amount === v ? "default" : "outline"} onClick={() => setAmount(v)}>
              {cad(Number(v))}
            </Button>
          ))}
        </div>
        <Input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-2" />
      </div>
      <div>
        <Label>{d.tip}</Label>
        <Input type="number" min={0} value={tip} onChange={(e) => setTip(e.target.value)} placeholder={d.tipHint} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>{d.name}</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
        </div>
        <div>
          <Label>{d.email}</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} />
        </div>
      </div>
      <div>
        <Label>{d.message}</Label>
        <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={1000} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={anon} onCheckedChange={(v) => setAnon(Boolean(v))} />
        {d.anon}
      </label>
      <label className="flex items-start gap-2 rounded-md border bg-muted/40 p-3 text-xs">
        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(Boolean(v))} className="mt-0.5" />
        <span>
          {pd.consentA}{" "}
          <Link to="/terms" className="text-primary underline">{pd.paymentTerms}</Link> {pd.consentAnd}{" "}
          <Link to="/refund-policy" className="text-primary underline">{pd.refundPolicy}</Link> {pd.consentB}
        </span>
      </label>
      <CaptchaGate onToken={onToken} />
      {!SITE_KEY && (
        <p className="text-[11px] text-muted-foreground">{pd.captchaOff}</p>
      )}
      <PrivacyNotice purpose="donation" />
      <Button type="submit" className="w-full" size="lg" disabled={busy || (CAPTCHA_REQUIRED && !captchaToken)}>
        {busy ? d.redirecting : `${d.donate} ${cad((Number(amount) || 0) + (Number(tip) || 0))}`}
      </Button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-10">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </div>
  );
}
