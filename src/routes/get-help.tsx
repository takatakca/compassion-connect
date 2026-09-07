import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Lock, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import heroImg from "@/assets/get-help.jpg";

export const Route = createFileRoute("/get-help")({
  head: () => ({
    meta: [
      { title: "Get Help — REVERS CANADA" },
      { name: "description", content: "You don't need to know which program you need. Tell us what's happening and a real person will answer, confidentially." },
      { property: "og:title", content: "Get Help — REVERS CANADA" },
      { property: "og:description", content: "Confidential support for fathers in Canada — children, DPJ, legal costs, food, housing, employment and more." },
    ],
  }),
  component: GetHelpPage,
});

const COPY = {
  en: {
    kicker: "Get help",
    line1: "You don't need to know",
    line2: "which program you need.",
    sub: "Tell us what's happening. A real person reads it, it stays confidential, and we build the path from there.",
    pick: "Pick the closest starting point",
    starts: [
      "I need help with my children",
      "I am dealing with DPJ / family issues",
      "I need help with legal costs",
      "I need food or essentials",
      "My child needs medical support",
      "I need help with sports or school costs",
      "I need housing",
      "I need employment",
      "I need transportation",
      "I want to start a fundraiser",
      "I just need to speak with someone",
    ],
    ctaPrimary: "Start a confidential conversation",
    ctaFund: "Start a fundraiser instead",
    reassureTitle: "What happens next",
    reassure: [
      { icon: MessageCircle, title: "A person answers", text: "Not a bot, not a ticket number. Usually within one business day." },
      { icon: Lock, title: "It stays private", text: "What you share stays inside REVERS. Nothing is published without your say." },
      { icon: Phone, title: "We take the next step", text: "We find the resource, make the call, or set up the support with you." },
    ],
    urgent: "If you or your children are in immediate danger, call 911. REVERS is not an emergency service.",
  },
  fr: {
    kicker: "Obtenir de l'aide",
    line1: "Vous n'avez pas besoin de savoir",
    line2: "quel programme vous convient.",
    sub: "Dites-nous ce qui se passe. Une vraie personne vous lit, ça reste confidentiel, et on bâtit le chemin ensemble.",
    pick: "Choisissez le point de départ le plus proche",
    starts: [
      "J'ai besoin d'aide avec mes enfants",
      "Je vis une situation avec la DPJ / la famille",
      "J'ai besoin d'aide pour des frais juridiques",
      "J'ai besoin de nourriture ou d'essentiels",
      "Mon enfant a besoin de soutien médical",
      "J'ai besoin d'aide pour le sport ou l'école",
      "J'ai besoin d'un logement",
      "J'ai besoin d'un emploi",
      "J'ai besoin de transport",
      "Je veux démarrer une collecte de fonds",
      "J'ai simplement besoin de parler à quelqu'un",
    ],
    ctaPrimary: "Commencer une conversation confidentielle",
    ctaFund: "Démarrer une collecte plutôt",
    reassureTitle: "Ce qui arrive ensuite",
    reassure: [
      { icon: MessageCircle, title: "Une personne répond", text: "Pas un robot, pas un numéro de billet. Généralement en un jour ouvrable." },
      { icon: Lock, title: "Ça reste privé", text: "Ce que vous partagez reste chez REVERS. Rien n'est publié sans votre accord." },
      { icon: Phone, title: "On passe à l'action", text: "On trouve la ressource, on fait l'appel, on met le soutien en place avec vous." },
    ],
    urgent: "Si vous ou vos enfants êtes en danger immédiat, composez le 911. REVERS n'est pas un service d'urgence.",
  },
};

function GetHelpPage() {
  const { lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      {/* Hero — quiet, human, not a marketing banner */}
      <section className="relative isolate flex min-h-[76svh] items-end overflow-hidden bg-ink text-ink-foreground">
        <img
          src={heroImg}
          alt=""
          className="animate-kenburns absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: "center 30%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/25" />
        <div className="relative mx-auto w-full max-w-[1500px] px-4 pb-16 pt-32 md:px-8 md:pb-24 md:pt-40">
          <Reveal>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">
              <span className="h-px w-8 bg-current" /> {c.kicker}
            </span>
          </Reveal>
          <Reveal delay={90}>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,6.4vw,5rem)] font-medium leading-[0.98] tracking-[-0.025em]">
              {c.line1}
              <br />
              <span className="text-ink-foreground/55">{c.line2}</span>
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-foreground/75">{c.sub}</p>
          </Reveal>
        </div>
      </section>

      {/* Starting points */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-16 md:px-8 md:py-24">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">{c.pick}</p>
          </Reveal>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {c.starts.map((s, i) => (
              <Reveal key={s} delay={i * 40}>
                <Link
                  to="/start"
                  className="card-depth group flex h-full min-h-[104px] items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary/50"
                >
                  <span className="font-display text-lg font-medium leading-snug tracking-[-0.01em]">{s}</span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="btn-sweep h-13 rounded-full px-7">
              <Link to="/start">{c.ctaPrimary} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-13 rounded-full px-7">
              <Link to="/start">{c.ctaFund}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Reassurance strip */}
      <section className="bg-muted/40">
        <div className="mx-auto max-w-[1500px] px-4 py-16 md:px-8 md:py-20">
          <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-medium tracking-[-0.02em]">{c.reassureTitle}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {c.reassure.map((r, i) => (
              <Reveal key={r.title} delay={i * 90}>
                <div className="h-full rounded-2xl border border-border bg-card p-6">
                  <r.icon className="h-7 w-7 text-primary" />
                  <h3 className="mt-4 font-display text-xl font-medium">{r.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-muted-foreground">
            {c.urgent}
          </p>
        </div>
      </section>
    </>
  );
}
