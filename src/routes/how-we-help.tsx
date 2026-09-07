import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import heroImg from "@/assets/get-help.jpg";
import cooking from "@/assets/father-cooking.jpg";
import montreal from "@/assets/father-montreal.jpg";
import community from "@/assets/fathers-community.jpg";

export const Route = createFileRoute("/how-we-help")({
  head: () => ({
    meta: [
      { title: "How We Help — REVERS CANADA" },
      { name: "description", content: "One door, every kind of help: tell us what's happening and REVERS builds a support path around you and your children." },
      { property: "og:title", content: "How We Help — REVERS CANADA" },
      { property: "og:description", content: "The father's journey through REVERS: listen, understand, build a path, connect resources, fundraise, belong, move forward." },
    ],
  }),
  component: HowWeHelpPage,
});

const COPY = {
  en: {
    journeyKicker: "The journey",
    journeyTitle: "Seven steps, one father at a time.",
    steps: [
      { n: "01", title: "Tell us what's happening", text: "One message, one call. No forms in triplicate, no proving you deserve it.", img: heroImg },
      { n: "02", title: "We understand the need", text: "A real person listens for the whole picture — children, housing, work, court dates, health.", img: montreal },
      { n: "03", title: "We build a support path", text: "Concrete steps written around your children, with dates and someone accountable.", img: null },
      { n: "04", title: "We connect the resources", text: "Legal-resource referrals, food, transportation, clinics, employers, housing contacts.", img: null },
      { n: "05", title: "We fundraise when appropriate", text: "Only for approved, verified needs — and only when it genuinely helps your situation.", img: cooking },
      { n: "06", title: "You join the community", text: "Suppers, park days, mentorship. The part most fathers say changed the most.", img: community },
      { n: "07", title: "You move forward", text: "Stable, present and standing on your own — for your kids, and for yourself.", img: null },
    ],
    confKicker: "What stays private",
    confTitle: "Confidential means confidential.",
    confCopy: "Case notes, documents, youth-protection details, medical and legal information stay inside REVERS. They are never published, never shared with donors, and never attached to a public fundraiser.",
    confPoints: ["Private case file", "Documents encrypted and restricted", "No public child directory", "You decide what is ever made public"],
    ctaHelp: "Start a confidential conversation",
    ctaFund: "Start a fundraiser",
  },
  fr: {
    journeyKicker: "Le parcours",
    journeyTitle: "Sept étapes, un père à la fois.",
    steps: [
      { n: "01", title: "Dites-nous ce qui se passe", text: "Un message, un appel. Aucun formulaire en trois copies, rien à prouver.", img: heroImg },
      { n: "02", title: "Nous comprenons le besoin", text: "Une vraie personne écoute l'ensemble — enfants, logement, travail, tribunal, santé.", img: montreal },
      { n: "03", title: "Nous bâtissons un plan", text: "Des étapes concrètes autour de vos enfants, avec des dates et une personne responsable.", img: null },
      { n: "04", title: "Nous connectons les ressources", text: "Références juridiques, alimentation, transport, cliniques, employeurs, logement.", img: null },
      { n: "05", title: "Une collecte, si c'est pertinent", text: "Uniquement pour des besoins approuvés et vérifiés, et seulement si ça aide vraiment.", img: cooking },
      { n: "06", title: "Vous rejoignez la communauté", text: "Soupers, journées au parc, mentorat. Ce que les pères disent avoir le plus changé.", img: community },
      { n: "07", title: "Vous avancez", text: "Stable, présent et debout — pour vos enfants et pour vous.", img: null },
    ],
    confKicker: "Ce qui reste privé",
    confTitle: "Confidentiel veut dire confidentiel.",
    confCopy: "Les notes de dossier, documents, informations DPJ, médicales et juridiques restent à l'intérieur de REVERS. Jamais publiés, jamais partagés avec les donateurs, jamais rattachés à une collecte publique.",
    confPoints: ["Dossier privé", "Documents chiffrés et restreints", "Aucun répertoire public d'enfants", "Vous décidez de ce qui devient public"],
    ctaHelp: "Commencer une conversation confidentielle",
    ctaFund: "Démarrer une collecte",
  },
};

function HowWeHelpPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      <PageHero
        image={heroImg}
        kicker={t("pg.howWeHelp.kicker")}
        title={t("pg.howWeHelp.title")}
        sub={t("pg.howWeHelp.sub")}
        primary={{ to: "/get-help", label: c.ctaHelp }}
        secondary={{ to: "/for-fathers", label: t("nav.fathers") }}
        imagePosition="center 35%"
      />

      {/* Journey — alternating editorial timeline */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.journeyKicker} title={c.journeyTitle} size="lg" />
          <div className="mt-16 space-y-4">
            {c.steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 60}>
                <div
                  className={`group relative grid items-center gap-6 rounded-3xl border border-border/70 bg-card p-6 transition-all duration-500 hover:border-primary/40 md:p-8 ${
                    s.img ? "md:grid-cols-[8rem_1fr_18rem]" : "md:grid-cols-[8rem_1fr]"
                  } ${i % 2 ? "md:ml-12" : "md:mr-12"}`}
                >
                  <span className="font-display text-[clamp(2.6rem,6vw,4.4rem)] font-medium leading-none tracking-[-0.04em] text-primary/25 transition-colors group-hover:text-primary/60">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-medium tracking-[-0.01em] md:text-3xl">{s.title}</h3>
                    <p className="mt-2 max-w-xl text-muted-foreground">{s.text}</p>
                  </div>
                  {s.img && (
                    <div className="hidden aspect-[4/3] overflow-hidden rounded-2xl md:block">
                      <img
                        src={s.img}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105"
                      />
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Confidentiality — dark split */}
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img src={montreal} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/40" />
        <div className="relative mx-auto grid max-w-[1500px] gap-12 px-4 py-20 md:grid-cols-2 md:px-8 md:py-28">
          <SectionHead kicker={c.confKicker} title={c.confTitle} sub={c.confCopy} light size="lg" />
          <div className="grid gap-3 self-center sm:grid-cols-2">
            {c.confPoints.map((p, i) => (
              <Reveal key={p} delay={i * 80}>
                <div className="glass h-full rounded-2xl border border-white/10 p-5 text-sm font-medium">{p}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-[1500px] px-4 py-20 md:px-8">
        <div className="card-depth flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary px-8 py-12 text-primary-foreground md:flex-row md:items-center md:px-14">
          <p className="max-w-xl font-display text-[clamp(1.8rem,3.6vw,3rem)] font-medium leading-[1.05]">
            {t("pg.howWeHelp.cta")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary" className="h-13 rounded-full px-7">
              <Link to="/get-help">{c.ctaHelp} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-13 rounded-full border-white/40 bg-transparent px-7 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground">
              <Link to="/start">{c.ctaFund}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
