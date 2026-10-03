import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import housing from "@/assets/housing-concept.jpg";
import montreal from "@/assets/father-montreal.jpg";

export const Route = createFileRoute("/housing")({
  head: () => ({
    meta: [
      { title: "Housing Initiative — REVERS CANADA" },
      { name: "description", content: "REVERS CANADA is exploring long-term housing designed so fathers rebuilding stability can keep their children close. Concept and feasibility stage." },
      { property: "og:title", content: "Housing Initiative — REVERS CANADA" },
      { property: "og:description", content: "A stable home can change everything. Exploring father-focused housing in Canada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HousingPage,
});

const COPY = {
  en: {
    leadKicker: "The intention",
    leadTitle: "A stable home can change everything.",
    lead: "REVERS CANADA is exploring long-term housing initiatives designed to support fathers rebuilding stability and remaining present in their children's lives.",
    disclaimerTitle: "Where this actually stands",
    disclaimer: "This is an exploration. No land has been acquired, no housing programme has been approved, no government financing has been granted, no construction has been approved, and no number of units has been confirmed. What follows describes a vision and a feasibility process — nothing more.",
    roadmapKicker: "The path",
    roadmapTitle: "Six honest stages.",
    steps: [
      { k: "Vision", d: "Define what father-focused housing must do: room for children, dignity, proximity to schools and work." },
      { k: "Feasibility", d: "Study needs, costs, regulation and demand before making any commitment." },
      { k: "Partners", d: "Open conversations with municipalities, housing bodies, builders and community organizations." },
      { k: "Funding", d: "Explore the mix of philanthropic, institutional and public funding a project would require." },
      { k: "Planning", d: "If feasibility and partners align, move to site selection, design and formal approvals." },
      { k: "Future development", d: "Only after every stage above — never announced before it is real." },
    ],
    principlesKicker: "Design principles",
    principlesTitle: "Built for a father and his children.",
    principles: [
      { t: "Room for the kids", d: "Housing that a father can bring his children to — not a bed in a shared hall." },
      { t: "Stability first", d: "Longer tenure, predictable cost, and a foundation to rebuild from." },
      { t: "Near what matters", d: "Proximity to schools, transit and work so custody time is actually possible." },
      { t: "Dignity by design", d: "Quality light, space and materials. Support housing should not look like punishment." },
    ],
    interestTitle: "Register your interest",
    interestText: "Registering tells us what fathers actually need and where. It is not an application and does not reserve housing.",
    interestCta: "Register housing interest",
    partnerTitle: "Become a partner",
    partnerText: "Municipalities, builders, housing organizations, landlords and funders — we want the earliest conversations.",
    partnerCta: "Become a partner",
  },
  fr: {
    leadKicker: "L'intention",
    leadTitle: "Un logement stable peut tout changer.",
    lead: "REVERS CANADA explore des initiatives de logement à long terme conçues pour soutenir les pères qui rebâtissent leur stabilité et restent présents dans la vie de leurs enfants.",
    disclaimerTitle: "Où en sommes-nous vraiment",
    disclaimer: "Il s'agit d'une exploration. Aucun terrain n'a été acquis, aucun programme de logement n'a été approuvé, aucun financement gouvernemental n'a été accordé, aucune construction n'a été autorisée et aucun nombre de logements n'est confirmé. Ce qui suit décrit une vision et une démarche de faisabilité — rien de plus.",
    roadmapKicker: "Le parcours",
    roadmapTitle: "Six étapes honnêtes.",
    steps: [
      { k: "Vision", d: "Définir ce qu'un logement pensé pour les pères doit offrir : de la place pour les enfants, de la dignité, la proximité des écoles et du travail." },
      { k: "Faisabilité", d: "Étudier les besoins, les coûts, la réglementation et la demande avant tout engagement." },
      { k: "Partenaires", d: "Amorcer des discussions avec les municipalités, les organismes de logement, les constructeurs et les organismes communautaires." },
      { k: "Financement", d: "Explorer le montage philanthropique, institutionnel et public qu'un projet exigerait." },
      { k: "Planification", d: "Si la faisabilité et les partenaires s'alignent : choix de site, conception et approbations formelles." },
      { k: "Développement futur", d: "Seulement après toutes les étapes précédentes — jamais annoncé avant d'être réel." },
    ],
    principlesKicker: "Principes de conception",
    principlesTitle: "Pensé pour un père et ses enfants.",
    principles: [
      { t: "De la place pour les enfants", d: "Un logement où un père peut accueillir ses enfants — pas un lit dans un dortoir." },
      { t: "La stabilité d'abord", d: "Une occupation plus longue, un coût prévisible, une base pour rebâtir." },
      { t: "Près de l'essentiel", d: "Proche des écoles, du transport et du travail, pour que le temps de garde soit possible." },
      { t: "La dignité par le design", d: "Lumière, espace et matériaux de qualité. Un logement de soutien ne doit pas ressembler à une punition." },
    ],
    interestTitle: "Inscrire votre intérêt",
    interestText: "S'inscrire nous indique ce dont les pères ont réellement besoin et où. Ce n'est pas une demande et cela ne réserve aucun logement.",
    interestCta: "Inscrire mon intérêt",
    partnerTitle: "Devenir partenaire",
    partnerText: "Municipalités, constructeurs, organismes de logement, propriétaires et bailleurs de fonds — parlons-nous tôt.",
    partnerCta: "Devenir partenaire",
  },
};

function HousingPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      <PageHero
        image={housing}
        kicker={t("pg.housing.kicker")}
        title={c.leadTitle}
        sub={t("pg.housing.sub")}
        primary={{ to: "/get-involved", label: c.partnerCta }}
        secondary={{ to: "/how-we-help", label: t("pg.howWeHelp.kicker") }}
        tone="teal"
      />

      {/* Lead + honest status, two-column editorial */}
      <section className="bg-background">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:py-28">
          <SectionHead kicker={c.leadKicker} title={c.leadTitle} sub={c.lead} size="lg" />
          <Reveal delay={120}>
            <div className="rounded-3xl border border-border bg-muted/40 p-8 md:p-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">{c.disclaimerTitle}</p>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">{c.disclaimer}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Vertical roadmap over dark architectural imagery */}
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img src={housing} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/85 to-ink" />
        <div className="relative mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.roadmapKicker} title={c.roadmapTitle} light size="lg" />
          <ol className="mt-14 space-y-0 border-l border-white/15 pl-6 md:pl-10">
            {c.steps.map((s, i) => (
              <Reveal key={s.k} delay={i * 70}>
                <li className="relative py-7 md:py-9">
                  <span className="absolute -left-[31px] top-9 h-3 w-3 rounded-full bg-gold md:-left-[47px]" />
                  <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-10">
                    <p className="font-display text-[clamp(1.7rem,3.4vw,3rem)] font-medium uppercase leading-none tracking-[-0.02em] md:w-[38%]">
                      {s.k}
                    </p>
                    <p className="max-w-xl text-ink-foreground/70">{s.d}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Principles */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.principlesKicker} title={c.principlesTitle} size="lg" />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {c.principles.map((p, i) => (
              <Reveal key={p.t} delay={i * 70}>
                <div className={`h-full rounded-3xl border border-border bg-card p-8 md:p-10 ${i % 2 ? "md:translate-y-8" : ""}`}>
                  <h3 className="font-display text-2xl font-medium tracking-[-0.01em] md:text-3xl">{p.t}</h3>
                  <p className="mt-3 text-muted-foreground">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Split CTA */}
      <section className="mx-auto max-w-[1500px] px-4 pb-24 md:px-8 md:pb-32">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="relative h-full overflow-hidden rounded-3xl bg-ink p-8 text-ink-foreground md:p-12">
              <img src={montreal} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />
              <div className="relative">
                <h3 className="font-display text-3xl font-medium tracking-[-0.02em]">{c.interestTitle}</h3>
                <p className="mt-3 max-w-md text-ink-foreground/75">{c.interestText}</p>
                <Button asChild size="lg" className="btn-sweep mt-7 h-13 rounded-full px-7">
                  <Link to="/contact" search={{ topic: "housing" }}>{c.interestCta}</Link>
                </Button>
              </div>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="h-full rounded-3xl border border-border bg-card p-8 md:p-12">
              <h3 className="font-display text-3xl font-medium tracking-[-0.02em]">{c.partnerTitle}</h3>
              <p className="mt-3 max-w-md text-muted-foreground">{c.partnerText}</p>
              <Button asChild size="lg" variant="outline" className="mt-7 h-13 rounded-full px-7">
                <Link to="/contact" search={{ topic: "partners" }}>{c.partnerCta}</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
