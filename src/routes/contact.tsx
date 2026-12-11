import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { submitContactRequest, TOPICS } from "@/lib/contact.functions";
import { PrivacyNotice } from "@/components/PrivacyNotice";

type Topic = (typeof TOPICS)[number];

export const Route = createFileRoute("/contact")({
  validateSearch: z.object({ topic: z.enum(TOPICS).optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Contact REVERS CANADA — Fathers, events, housing, partners" },
      { name: "description", content: "Reach the REVERS CANADA team about events, housing, employment, partnerships, mentorship or humanitarian aid." },
      { property: "og:title", content: "Contact REVERS CANADA" },
      { property: "og:description", content: "Send a message to the REVERS CANADA team. We reply in English or French." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

const LABELS: Record<Topic, { en: string; fr: string }> = {
  general: { en: "General question", fr: "Question générale" },
  events: { en: "Events & gatherings", fr: "Événements et rencontres" },
  housing: { en: "Housing initiative", fr: "Initiative logement" },
  ventures: { en: "Employment & ventures", fr: "Emploi et entreprises" },
  partners: { en: "Partnership", fr: "Partenariat" },
  humanitarian: { en: "Humanitarian aid", fr: "Aide humanitaire" },
  mentorship: { en: "Mentorship", fr: "Mentorat" },
  privacy: { en: "Privacy & my personal information", fr: "Confidentialité et mes renseignements personnels" },
};

const T = {
  en: { kicker: "Contact", title: "Talk to a real person.", sub: "Tell us what you need. Your message stays inside REVERS CANADA and is read by our team.", topic: "Topic", name: "Your name", email: "Email", phone: "Phone (optional)", message: "Message", send: "Send message", sent: "Message sent. We'll be in touch.", fail: "We couldn't send your message right now. Please try again later." },
  fr: { kicker: "Contact", title: "Parlez à une vraie personne.", sub: "Dites-nous ce dont vous avez besoin. Votre message reste chez REVERS CANADA et est lu par notre équipe.", topic: "Sujet", name: "Votre nom", email: "Courriel", phone: "Téléphone (facultatif)", message: "Message", send: "Envoyer", sent: "Message envoyé. Nous vous répondrons.", fail: "Impossible d'envoyer votre message pour l'instant. Réessayez plus tard." },
};

function ContactPage() {
  const { lang } = useI18n();
  const c = T[lang];
  const search = Route.useSearch();
  const [topic, setTopic] = useState<Topic>(search.topic ?? "general");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const r = await submitContactRequest({
        data: {
          topic,
          name: String(f.get("name") ?? ""),
          email: String(f.get("email") ?? ""),
          phone: String(f.get("phone") ?? ""),
          message: String(f.get("message") ?? ""),
          website: String(f.get("website") ?? ""),
        },
      });
      if (r.ok) { setDone(true); toast.success(c.sent); } else toast.error(c.fail);
    } catch {
      toast.error(c.fail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 pb-24 pt-32 md:pt-40">
      <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">
        <span className="h-px w-8 bg-current" />{c.kicker}
      </span>
      <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-[1.02] tracking-[-0.02em]">{c.title}</h1>
      <p className="mt-4 max-w-xl text-muted-foreground md:text-lg">{c.sub}</p>

      {done ? (
        <div className="mt-10 rounded-2xl border bg-card p-8 text-lg">{c.sent}</div>
      ) : (
        <form onSubmit={onSubmit} className="mt-10 grid gap-5 rounded-2xl border bg-card p-6 md:p-8">
          <label className="grid gap-2 text-sm font-medium">{c.topic}
            <select value={topic} onChange={(e) => setTopic(e.target.value as Topic)} className="h-10 rounded-md border bg-background px-3">
              {TOPICS.map((t) => <option key={t} value={t}>{LABELS[t][lang]}</option>)}
            </select>
          </label>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">{c.name}<Input name="name" required maxLength={120} /></label>
            <label className="grid gap-2 text-sm font-medium">{c.email}<Input name="email" type="email" required maxLength={255} /></label>
          </div>
          <label className="grid gap-2 text-sm font-medium">{c.phone}<Input name="phone" type="tel" maxLength={40} /></label>
          <label className="grid gap-2 text-sm font-medium">{c.message}<Textarea name="message" required minLength={5} maxLength={4000} rows={6} /></label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <PrivacyNotice purpose="contact" />
          <Button type="submit" size="lg" disabled={busy} className="rounded-full">{c.send}</Button>
        </form>
      )}
    </section>
  );
}
