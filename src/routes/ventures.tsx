import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import workshop from "@/assets/ventures-workshop.jpg";
import training from "@/assets/seed/training-winnipeg.jpg";
import van from "@/assets/seed/van-calgary.jpg";

export const Route = createFileRoute("/ventures")({
  head: () => ({
    meta: [
      { title: "Employment & Ventures — REVERS CANADA" },
      {
        name: "description",
        content:
          "CV and interview support, trades training and certifications, equipment help, mentorship and backing for father-led ventures across Canada.",
      },
      { property: "og:title", content: "Employment & Ventures — REVERS CANADA" },
      {
        property: "og:description",
        content: "A new chapter starts with opportunity — not charity.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VenturesPage,
});

const COPY = {
  es: {
    statement: "Una oportunidad puede abrir una nueva etapa.",
    statementSub:
      "Una formación, un oficio y una primera entrevista pueden ayudarle a volver al trabajo.",
    blocks: [
      {
        n: "01",
        img: workshop,
        kicker: "Empleo",
        title: "Preparar la búsqueda de trabajo.",
        items: [
          "Redactar y revisar el currículum",
          "Practicar entrevistas",
          "Planificar la búsqueda de empleo",
          "Identificar posibles empleadores",
        ],
      },
      {
        n: "02",
        img: training,
        kicker: "Formación",
        title: "Aprender un oficio.",
        items: [
          "Oficios y aprendizaje",
          "Certificados y licencias",
          "Formaciones cortas para el empleo",
          "Herramientas y equipos",
        ],
      },
      {
        n: "03",
        img: van,
        kicker: "Emprendimiento",
        title: "Desarrollar un proyecto propio.",
        items: [
          "Convertir una idea en un plan realista",
          "Buscar orientación empresarial",
          "Crear una pequeña empresa",
          "Preparar el equipo y el primer contrato",
        ],
      },
    ],
    outcomesKicker: "Objetivos",
    outcomesTitle: "El trabajo y la vida familiar.",
    outcomes: [
      "Contar con ingresos estables.",
      "Mantener una vivienda adecuada para la familia.",
      "Aprender a afrontar cambios laborales.",
      "Compartir lo aprendido con sus hijos.",
    ],
    ctaAsk: "Pedir apoyo",
    ctaEmployer: "Colaborar como empleador",
    ctaTitle: "Solicite apoyo o proponga una oportunidad de empleo.",
  },
  en: {
    statement: "A new chapter starts with opportunity.",
    statementSub:
      "Not charity. Fathers don't need pity — they need a door that opens, a skill that pays, and someone who bets on them once.",
    blocks: [
      {
        n: "01",
        img: workshop,
        kicker: "Employment",
        title: "Back into work, fast and with dignity.",
        items: [
          "CV writing and rewriting",
          "Interview preparation and practice",
          "Structured job search with a real plan",
          "Direct connections to partner employers",
        ],
      },
      {
        n: "02",
        img: training,
        kicker: "Skills",
        title: "A trade is a future you own.",
        items: [
          "Trades pathways and apprenticeships",
          "Certifications and licences",
          "Short training programmes that lead to hiring",
          "Tools, equipment and gear support",
        ],
      },
      {
        n: "03",
        img: van,
        kicker: "Entrepreneurship",
        title: "Father-led ventures, backed properly.",
        items: [
          "Turning an idea into a workable plan",
          "One-to-one mentorship from operators",
          "Micro-business and small-business support",
          "Help with the first vehicle, tools or contract",
        ],
      },
    ],
    outcomesKicker: "What changes",
    outcomesTitle: "Work does more than pay.",
    outcomes: [
      "A stable income means a stable address.",
      "A stable address means custody time that holds.",
      "A skill means the next setback isn't the end.",
      "A child watching his father work learns something no programme can teach.",
    ],
    ctaAsk: "Ask for support",
    ctaEmployer: "Become a partner employer",
    ctaTitle: "Whether you need the opportunity or you can create one.",
  },
  fr: {
    statement: "Un nouveau chapitre commence par une occasion.",
    statementSub:
      "Pas de la charité. Les pères n'ont pas besoin de pitié — ils ont besoin d'une porte qui s'ouvre, d'un métier qui paie et de quelqu'un qui mise sur eux une fois.",
    blocks: [
      {
        n: "01",
        img: workshop,
        kicker: "Emploi",
        title: "Retourner au travail, vite et dignement.",
        items: [
          "Rédaction et refonte du CV",
          "Préparation et pratique d'entrevue",
          "Recherche d'emploi structurée, avec un vrai plan",
          "Liens directs avec des employeurs partenaires",
        ],
      },
      {
        n: "02",
        img: training,
        kicker: "Compétences",
        title: "Un métier, c'est un avenir qui vous appartient.",
        items: [
          "Parcours de métiers et apprentissage",
          "Certifications et licences",
          "Formations courtes menant à l'embauche",
          "Soutien pour outils et équipement",
        ],
      },
      {
        n: "03",
        img: van,
        kicker: "Entrepreneuriat",
        title: "Des entreprises menées par des pères, bien épaulées.",
        items: [
          "Transformer une idée en plan réaliste",
          "Mentorat individuel par des entrepreneurs",
          "Soutien aux micro et petites entreprises",
          "Aide pour le premier véhicule, les outils ou le premier contrat",
        ],
      },
    ],
    outcomesKicker: "Ce qui change",
    outcomesTitle: "Le travail fait plus que payer.",
    outcomes: [
      "Un revenu stable, c'est une adresse stable.",
      "Une adresse stable, c'est un temps de garde qui tient.",
      "Un métier, c'est un prochain revers qui n'est pas la fin.",
      "Un enfant qui voit son père travailler apprend ce qu'aucun programme n'enseigne.",
    ],
    ctaAsk: "Demander du soutien",
    ctaEmployer: "Devenir employeur partenaire",
    ctaTitle: "Que vous ayez besoin de l'occasion ou que vous puissiez en créer une.",
  },
};

function VenturesPage() {
  const { t, uiLang: lang } = useI18n();
  const c = COPY[lang];

  return (
    <article lang={lang}>
      <PageHero
        image={workshop}
        kicker={lang === "es" ? "Empleo y proyectos" : t("pg.ventures.kicker")}
        title={c.statement}
        sub={
          lang === "es"
            ? "Currículum, formación, certificación y proyectos de padres emprendedores."
            : t("pg.ventures.sub")
        }
        primary={{ to: "/get-help", label: c.ctaAsk }}

        secondary={{ to: "/get-involved", label: c.ctaEmployer }}
        tone="gold"
      />

      {/* Statement band */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1200px] px-4 py-20 md:px-8 md:py-28">
          <Reveal>
            <p className="font-display text-[clamp(1.9rem,4.6vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.025em]">
              {c.statement}
            </p>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{c.statementSub}</p>
          </Reveal>
        </div>
      </section>

      {/* Zigzag pillars */}
      <section className="bg-muted/30">
        <div className="mx-auto max-w-[1500px] space-y-16 px-4 py-20 md:space-y-24 md:px-8 md:py-28">
          {c.blocks.map((b, i) => (
            <Reveal key={b.n} delay={40}>
              <div
                className={`grid items-center gap-10 md:grid-cols-2 md:gap-16 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink">
                  <img src={b.img} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                  <span className="absolute bottom-5 left-6 font-display text-6xl font-medium text-ink-foreground/70">
                    {b.n}
                  </span>
                </div>
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">
                    <span className="h-px w-8 bg-current" />
                    {b.kicker}
                  </span>
                  <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,3rem)] font-medium leading-[1.05] tracking-[-0.02em]">
                    {b.title}
                  </h2>
                  <ul className="mt-7 divide-y divide-border border-y border-border">
                    {b.items.map((it) => (
                      <li key={it} className="py-3.5 text-muted-foreground">
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Outcomes on dark */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 md:grid-cols-[0.85fr_1.15fr] md:px-8 md:py-28">
          <SectionHead kicker={c.outcomesKicker} title={c.outcomesTitle} light size="lg" />
          <div>
            {c.outcomes.map((o, i) => (
              <Reveal key={o} delay={i * 70}>
                <p className="border-b border-white/10 py-6 font-display text-[clamp(1.2rem,2.2vw,1.9rem)] font-medium leading-snug tracking-[-0.01em]">
                  {o}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-24">
        <div className="flex flex-wrap items-center justify-between gap-8 rounded-3xl border border-border bg-card px-8 py-12 md:px-14">
          <p className="max-w-xl font-display text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-tight tracking-[-0.02em]">
            {c.ctaTitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="btn-sweep min-h-12 h-auto whitespace-normal rounded-full px-5 py-3"
            >
              <Link to="/contact" search={{ topic: "ventures" }}>
                {c.ctaAsk}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="min-h-12 h-auto whitespace-normal rounded-full px-5 py-3"
            >
              <Link to="/contact" search={{ topic: "partners" }}>
                {c.ctaEmployer}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </article>
  );
}
