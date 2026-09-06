import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import heroImg from "@/assets/father-montreal.jpg";
import cooking from "@/assets/father-cooking.jpg";
import community from "@/assets/fathers-community.jpg";
import legal from "@/assets/seed/legal-montreal.jpg";
import hockey from "@/assets/seed/hockey-scarborough.jpg";
import housing from "@/assets/seed/housing-trois-rivieres.jpg";

export const Route = createFileRoute("/for-fathers")({
  head: () => ({
    meta: [
      { title: "For Fathers — REVERS CANADA" },
      { name: "description", content: "REVERS CANADA exists for fathers: DPJ navigation, custody and legal costs, children's needs, housing, employment, community and mentorship." },
      { property: "og:title", content: "For Fathers — REVERS CANADA" },
      { property: "og:description", content: "Every REVERS program exists to help a father move forward and stay present in his children's lives." },
    ],
  }),
  component: ForFathersPage,
});

const COPY = {
  en: {
    statement: "REVERS exists for fathers.",
    statementSub: "Not for a cause in the abstract. For the man who is trying to stay present when everything is pulling him away.",
    needsKicker: "What fathers come to us with",
    needsTitle: "Whatever the chapter, there is a place to start.",
    groups: [
      { title: "Family & legal", items: ["DPJ / youth-protection navigation", "Custody and family challenges", "Legal-cost fundraising", "Rebuilding after separation"] },
      { title: "Children's needs", items: ["Medical expenses", "Food and essentials", "School and uniforms", "Sports and activities"] },
      { title: "Stability", items: ["Housing", "Transportation", "Employment", "Emergency fundraising"] },
      { title: "Belonging", items: ["Community", "Mentorship", "Father-child activities", "Fathers supporting fathers"] },
    ],
    storiesKicker: "Real fathers",
    storiesTitle: "Three chapters we walk through every week.",
    stories: [
      { img: legal, tag: "Custody & legal", title: "Staying in his daughters' lives", text: "A contested custody process, legal bills, and a two-hour drive every second weekend." },
      { img: hockey, tag: "Sports & activities", title: "One more hockey season", text: "A single father who refuses to let money be the reason his son leaves the team." },
      { img: housing, tag: "Housing stability", title: "A first apartment with a second bedroom", text: "Because the court asks where the children will sleep — and he wants a real answer." },
    ],
    promiseKicker: "Our promise",
    promiseTitle: "You will speak to a person. It stays confidential. Nobody will make you prove you deserve help.",
    promises: ["Confidential from the first message", "A real person, not a queue", "Support built around your children", "No program to diagnose — we do that"],
    ctaHelp: "Get help",
    ctaFund: "Start a fundraiser",
    ctaHow: "See how we help",
  },
  fr: {
    statement: "REVERS existe pour les pères.",
    statementSub: "Pas pour une cause abstraite. Pour l'homme qui essaie de rester présent quand tout le tire ailleurs.",
    needsKicker: "Ce avec quoi les pères viennent nous voir",
    needsTitle: "Peu importe le chapitre, il y a un point de départ.",
    groups: [
      { title: "Famille & juridique", items: ["Navigation DPJ / protection de la jeunesse", "Garde et défis familiaux", "Collecte pour frais juridiques", "Se reconstruire après une séparation"] },
      { title: "Besoins des enfants", items: ["Dépenses médicales", "Alimentation et essentiels", "École et uniformes", "Sports et activités"] },
      { title: "Stabilité", items: ["Logement", "Transport", "Emploi", "Collecte d'urgence"] },
      { title: "Appartenance", items: ["Communauté", "Mentorat", "Activités père-enfant", "Des pères qui soutiennent des pères"] },
    ],
    storiesKicker: "De vrais pères",
    storiesTitle: "Trois chapitres que nous traversons chaque semaine.",
    stories: [
      { img: legal, tag: "Garde & juridique", title: "Rester dans la vie de ses filles", text: "Un processus de garde contesté, des factures d'avocat et deux heures de route une fin de semaine sur deux." },
      { img: hockey, tag: "Sports & activités", title: "Une saison de hockey de plus", text: "Un père seul qui refuse que l'argent soit la raison pour laquelle son fils quitte l'équipe." },
      { img: housing, tag: "Stabilité résidentielle", title: "Un premier appartement avec une deuxième chambre", text: "Parce que le tribunal demande où dormiront les enfants — et qu'il veut une vraie réponse." },
    ],
    promiseKicker: "Notre promesse",
    promiseTitle: "Vous parlerez à une personne. Ça reste confidentiel. Personne ne vous demandera de prouver que vous méritez de l'aide.",
    promises: ["Confidentiel dès le premier message", "Une vraie personne, pas une file d'attente", "Un soutien bâti autour de vos enfants", "Aucun programme à deviner — on s'en occupe"],
    ctaHelp: "Obtenir de l'aide",
    ctaFund: "Démarrer une collecte",
    ctaHow: "Voir comment nous aidons",
  },
};

function ForFathersPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      <PageHero
        image={heroImg}
        kicker={t("pg.fathers.kicker")}
        title={t("pg.fathers.title")}
        sub={t("pg.fathers.sub")}
        primary={{ to: "/get-help", label: c.ctaHelp }}
        secondary={{ to: "/start", label: c.ctaFund }}
        imagePosition="center 30%"
      />

      {/* Oversized statement */}
      <section className="relative overflow-hidden bg-background">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-20 md:grid-cols-[1.2fr_1fr] md:px-8 md:py-28">
          <Reveal>
            <p className="font-display text-[clamp(2.6rem,7vw,6.5rem)] font-medium leading-[0.95] tracking-[-0.03em]">
              {c.statement}
            </p>
          </Reveal>
          <Reveal delay={120} className="flex flex-col justify-end">
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{c.statementSub}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {t("pg.fathers.points") && (Array.isArray((t as unknown as () => unknown)()) ? null : null)}
              {(["0", "1", "2", "3"] as const).map((i) => (
                <span key={i} className="rounded-xl border border-border bg-card p-4 text-sm font-medium">
                  {t(`pg.fathers.points.${i}`)}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Needs — editorial columns over a photograph */}
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img src={cooking} alt="" loading="lazy" width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/85 to-ink" />
        <div className="relative mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.needsKicker} title={c.needsTitle} light />
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2 xl:grid-cols-4">
            {c.groups.map((g, gi) => (
              <Reveal key={g.title} delay={gi * 80} className="bg-ink/80 p-7 backdrop-blur-sm">
                <span className="font-display text-4xl text-white/15">0{gi + 1}</span>
                <h3 className="mt-3 font-display text-2xl">{g.title}</h3>
                <ul className="mt-5 space-y-3">
                  {g.items.map((it) => (
                    <li key={it} className="flex items-start gap-3 text-[15px] text-ink-foreground/80">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {it}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stories — offset editorial */}
      <section className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
        <SectionHead kicker={c.storiesKicker} title={c.storiesTitle} />
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {c.stories.map((s, i) => (
            <Reveal key={s.title} delay={i * 100} className={i === 1 ? "md:translate-y-12" : ""}>
              <Link to="/browse" className="group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-ink card-depth">
                  <img src={s.img} alt={s.title} loading="lazy" width={1200} height={800} className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 text-ink-foreground">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">{s.tag}</span>
                    <h3 className="mt-2 font-display text-2xl leading-tight">{s.title}</h3>
                    <p className="mt-2 text-sm text-ink-foreground/70">{s.text}</p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Promise — split with community photo */}
      <section className="relative overflow-hidden bg-secondary text-secondary-foreground">
        <div className="mx-auto grid max-w-[1500px] md:grid-cols-2">
          <div className="relative min-h-[360px] md:min-h-[560px]">
            <img src={community} alt="" loading="lazy" width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-secondary md:bg-gradient-to-l" />
          </div>
          <div className="flex flex-col justify-center px-4 py-16 md:px-12 md:py-24">
            <SectionHead kicker={c.promiseKicker} title={c.promiseTitle} light size="md" />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {c.promises.map((p) => (
                <li key={p} className="glass-light rounded-xl px-4 py-3 text-sm font-medium">✓ {p}</li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg" className="btn-sweep h-12 rounded-full px-7">
                <Link to="/get-help">{c.ctaHelp}<ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/25 bg-transparent px-7 text-secondary-foreground hover:bg-white/10 hover:text-secondary-foreground">
                <Link to="/how-we-help">{c.ctaHow}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
