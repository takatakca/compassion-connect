import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import community from "@/assets/fathers-community.jpg";
import parkDay from "@/assets/park-day.jpg";
import cooking from "@/assets/father-cooking.jpg";
import montreal from "@/assets/father-montreal.jpg";
import workshop from "@/assets/ventures-workshop.jpg";
import hockey from "@/assets/seed/hockey-scarborough.jpg";
import training from "@/assets/seed/training-winnipeg.jpg";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — REVERS CANADA" },
      { name: "description", content: "Fathers' suppers, father-and-child activities, sports outings, workshops, mentorship evenings and support circles across Canada." },
      { property: "og:title", content: "Events — REVERS CANADA" },
      { property: "og:description", content: "Together, fathers build stronger communities. See what's coming up near you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EventsPage,
});

type Filter = "all" | "fathers" | "families" | "workshops" | "sports" | "community";

const EVENTS: {
  img: string;
  tags: Filter[];
  type: { en: string; fr: string };
  title: { en: string; fr: string };
  when: { en: string; fr: string };
  where: string;
  who: { en: string; fr: string };
}[] = [
  {
    img: community,
    tags: ["fathers", "community"],
    type: { en: "Fathers' supper", fr: "Souper de pères" },
    title: { en: "Monthly fathers' supper", fr: "Souper mensuel des pères" },
    when: { en: "First Thursday · 6:30 pm", fr: "Premier jeudi · 18 h 30" },
    where: "Montréal, QC",
    who: { en: "Fathers only", fr: "Pères seulement" },
  },
  {
    img: parkDay,
    tags: ["families", "community"],
    type: { en: "Father + child day", fr: "Journée père-enfant" },
    title: { en: "Saturday park day", fr: "Journée au parc du samedi" },
    when: { en: "Every other Saturday · 10 am", fr: "Un samedi sur deux · 10 h" },
    where: "Laval, QC",
    who: { en: "Fathers + children", fr: "Pères + enfants" },
  },
  {
    img: hockey,
    tags: ["sports", "families"],
    type: { en: "Sports outing", fr: "Sortie sportive" },
    title: { en: "Hockey morning & skate", fr: "Matinée hockey et patin" },
    when: { en: "Sunday · 8 am", fr: "Dimanche · 8 h" },
    where: "Scarborough, ON",
    who: { en: "Fathers + children", fr: "Pères + enfants" },
  },
  {
    img: workshop,
    tags: ["workshops", "fathers"],
    type: { en: "Workshop", fr: "Atelier" },
    title: { en: "CV, interview & job-search clinic", fr: "Clinique CV, entrevue et recherche d'emploi" },
    when: { en: "Wednesday · 6 pm", fr: "Mercredi · 18 h" },
    where: "Winnipeg, MB",
    who: { en: "Fathers only", fr: "Pères seulement" },
  },
  {
    img: cooking,
    tags: ["families", "workshops"],
    type: { en: "Cooking night", fr: "Soirée cuisine" },
    title: { en: "Cook with your kids", fr: "Cuisiner avec ses enfants" },
    when: { en: "Friday · 5:30 pm", fr: "Vendredi · 17 h 30" },
    where: "Trois-Rivières, QC",
    who: { en: "Fathers + children", fr: "Pères + enfants" },
  },
  {
    img: montreal,
    tags: ["fathers", "community"],
    type: { en: "Support circle", fr: "Cercle de soutien" },
    title: { en: "Separated fathers circle", fr: "Cercle des pères séparés" },
    when: { en: "Every Tuesday · 7 pm", fr: "Chaque mardi · 19 h" },
    where: "Québec, QC",
    who: { en: "Fathers only", fr: "Pères seulement" },
  },
  {
    img: training,
    tags: ["workshops", "fathers"],
    type: { en: "Mentorship evening", fr: "Soirée de mentorat" },
    title: { en: "Mentor & father pairing night", fr: "Soirée de jumelage mentor-père" },
    when: { en: "Last Monday · 7 pm", fr: "Dernier lundi · 19 h" },
    where: "Calgary, AB",
    who: { en: "Fathers only", fr: "Pères seulement" },
  },
  {
    img: parkDay,
    tags: ["community", "families"],
    type: { en: "Community supper", fr: "Souper communautaire" },
    title: { en: "Neighbourhood community supper", fr: "Souper communautaire de quartier" },
    when: { en: "Third Saturday · 5 pm", fr: "Troisième samedi · 17 h" },
    where: "Halifax, NS",
    who: { en: "Everyone welcome", fr: "Ouvert à tous" },
  },
];

const COPY = {
  en: {
    notice: "Preview programme — dates below illustrate the kinds of gatherings REVERS runs. Nothing here is a confirmed booking yet; registration opens as each event is scheduled.",
    discoverKicker: "Event discovery",
    discoverTitle: "What's happening for fathers.",
    filters: { all: "All", fathers: "Fathers", families: "Families", workshops: "Workshops", sports: "Sports", community: "Community" },
    register: "Request a spot",
    kindsKicker: "Kinds of gatherings",
    kindsTitle: "Seven ways fathers gather.",
    kinds: ["Father gatherings", "Father + child activities", "Sports", "Workshops", "Community suppers", "Mentorship", "Support meetings"],
    hostTitle: "Want to host a gathering in your city?",
    hostCta: "Get involved",
  },
  fr: {
    notice: "Programmation en aperçu — les dates ci-dessous illustrent le type de rassemblements de REVERS. Rien n'est encore confirmé; l'inscription ouvre lorsque chaque activité est planifiée.",
    discoverKicker: "Découvrir les activités",
    discoverTitle: "Ce qui se passe pour les pères.",
    filters: { all: "Tout", fathers: "Pères", families: "Familles", workshops: "Ateliers", sports: "Sports", community: "Communauté" },
    register: "Demander une place",
    kindsKicker: "Types de rassemblements",
    kindsTitle: "Sept façons de se rassembler.",
    kinds: ["Rassemblements de pères", "Activités père-enfant", "Sports", "Ateliers", "Soupers communautaires", "Mentorat", "Rencontres de soutien"],
    hostTitle: "Envie d'organiser un rassemblement dans votre ville ?",
    hostCta: "S'impliquer",
  },
};

function EventsPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];
  const [filter, setFilter] = useState<Filter>("all");

  const shown = useMemo(
    () => (filter === "all" ? EVENTS : EVENTS.filter((e) => e.tags.includes(filter))),
    [filter],
  );

  const keys: Filter[] = ["all", "fathers", "families", "workshops", "sports", "community"];

  return (
    <>
      <PageHero
        image={community}
        kicker={t("pg.events.kicker")}
        title={lang === "fr" ? "Ensemble, les pères bâtissent des communautés plus fortes." : "Together, fathers build stronger communities."}
        sub={t("pg.events.sub")}
        primary={{ to: "/get-involved", label: c.hostCta }}
        secondary={{ to: "/community", label: t("pg.community.kicker") }}
        tone="gold"
      />

      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.discoverKicker} title={c.discoverTitle} size="lg" />

          <Reveal delay={80}>
            <p className="mt-8 max-w-3xl rounded-2xl border border-gold/30 bg-gold/10 px-5 py-4 text-sm leading-relaxed text-foreground/80">
              {c.notice}
            </p>
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-10 flex flex-wrap gap-2">
              {keys.map((k) => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
                    filter === k
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {c.filters[k]}
                </button>
              ))}
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((e, i) => (
              <Reveal key={`${e.title.en}-${i}`} delay={i * 60}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_1px_0_hsl(0_0%_100%/0.6)_inset] transition duration-500 hover:-translate-y-1 hover:shadow-2xl">
                  <div className="relative aspect-[16/10] overflow-hidden bg-ink">
                    <img
                      src={e.img}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-[1.07]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
                      {e.type[lang]}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl font-medium leading-tight tracking-[-0.01em]">{e.title[lang]}</h3>
                    <dl className="mt-4 space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />{e.when[lang]}</div>
                      <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{e.where}</div>
                      <div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" />{e.who[lang]}</div>
                    </dl>
                    <Button asChild variant="outline" className="mt-6 w-full rounded-full">
                      <Link to="/contact" search={{ topic: "events" }}>{c.register}</Link>
                    </Button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-24">
          <SectionHead kicker={c.kindsKicker} title={c.kindsTitle} light size="lg" />
          <div className="mt-12 flex flex-wrap gap-3">
            {c.kinds.map((k, i) => (
              <Reveal key={k} delay={i * 50}>
                <span className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium">{k}</span>
              </Reveal>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-10">
            <p className="font-display text-[clamp(1.5rem,3vw,2.4rem)] font-medium tracking-[-0.02em]">{c.hostTitle}</p>
            <Button asChild size="lg" className="btn-sweep h-13 rounded-full px-7">
              <Link to="/contact" search={{ topic: "events" }}>{c.hostCta}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
