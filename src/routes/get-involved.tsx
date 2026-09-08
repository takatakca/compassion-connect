import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import community from "@/assets/fathers-community.jpg";
import parkDay from "@/assets/park-day.jpg";
import montreal from "@/assets/father-montreal.jpg";
import workshop from "@/assets/ventures-workshop.jpg";
import goods from "@/assets/humanitarian-goods.jpg";
import animals from "@/assets/animal-rescue.jpg";
import housing from "@/assets/housing-concept.jpg";
import legal from "@/assets/seed/legal-montreal.jpg";

export const Route = createFileRoute("/get-involved")({
  head: () => ({
    meta: [
      { title: "Get Involved — REVERS CANADA" },
      { name: "description", content: "Volunteer, mentor a father, partner as an organization or employer, donate goods, support a father directly, back animal rescue or future housing." },
      { property: "og:title", content: "Get Involved — REVERS CANADA" },
      { property: "og:description", content: "This mission needs you. Seven ways to become part of it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GetInvolvedPage,
});

type Way = {
  img: string;
  kicker: { en: string; fr: string };
  title: { en: string; fr: string };
  text: { en: string; fr: string };
  cta: { en: string; fr: string };
  href?: string;
  to?: "/get-help" | "/events" | "/browse" | "/housing" | "/humanitarian/cuba" | "/ventures" | "/community";
};

const WAYS: Way[] = [
  {
    img: community,
    kicker: { en: "Volunteer", fr: "Bénévolat" },
    title: { en: "Give a few hours where they land hardest.", fr: "Donnez quelques heures là où elles comptent le plus." },
    text: { en: "Help run suppers, park days, drives and workshops. Setup, cooking, driving, welcoming a father who walked in alone — all of it matters.", fr: "Aidez aux soupers, journées au parc, collectes et ateliers. Montage, cuisine, transport, accueillir un père venu seul — tout compte." },
    cta: { en: "Volunteer at events", fr: "Devenir bénévole" },
    to: "/events",
  },
  {
    img: montreal,
    kicker: { en: "Mentor", fr: "Mentorat" },
    title: { en: "Walk beside one father for a year.", fr: "Marchez un an aux côtés d'un père." },
    text: { en: "Mentorship is the highest-impact hour you can give. Not advice from a distance — months of steady presence with a man rebuilding.", fr: "Le mentorat est l'heure la plus utile que vous puissiez offrir. Pas des conseils à distance — des mois de présence auprès d'un homme qui se reconstruit." },
    cta: { en: "Become a mentor", fr: "Devenir mentor" },
    href: "mailto:mentorship@reverscanada.org",
  },
  {
    img: workshop,
    kicker: { en: "Partner", fr: "Partenaire" },
    title: { en: "Organizations and professionals.", fr: "Organisations et professionnels." },
    text: { en: "Lawyers, counsellors, trainers, community groups and service providers who can open capacity for fathers in your region.", fr: "Avocats, intervenants, formateurs, organismes communautaires et fournisseurs de services capables d'ouvrir des places pour les pères de votre région." },
    cta: { en: "Talk to us", fr: "Parlons-nous" },
    href: "mailto:partners@reverscanada.org",
  },
  {
    img: legal,
    kicker: { en: "Employer partner", fr: "Employeur partenaire" },
    title: { en: "Create the opportunity, not the pity.", fr: "Créez l'occasion, pas la pitié." },
    text: { en: "Post roles, take a placement, offer an apprenticeship, or interview one father this quarter. That single interview changes a household.", fr: "Affichez des postes, accueillez un stage, offrez un apprentissage ou rencontrez un père ce trimestre. Une seule entrevue change un foyer." },
    cta: { en: "Become a partner employer", fr: "Devenir employeur partenaire" },
    to: "/ventures",
  },
  {
    img: goods,
    kicker: { en: "Donate goods", fr: "Donner des biens" },
    title: { en: "Humanitarian support, in things not dollars.", fr: "Un soutien humanitaire, en biens plutôt qu'en argent." },
    text: { en: "Clothing, shoes, hygiene, school supplies and approved essentials for REVERS Humanitarian. Every item is inspected and compliance-reviewed before shipment.", fr: "Vêtements, chaussures, hygiène, fournitures scolaires et essentiels approuvés pour REVERS Humanitaire. Chaque article est inspecté et révisé avant expédition." },
    cta: { en: "Donate goods", fr: "Donner des biens" },
    to: "/humanitarian/cuba",
  },
  {
    img: parkDay,
    kicker: { en: "Support a father", fr: "Soutenir un père" },
    title: { en: "Back one story directly.", fr: "Soutenez une histoire directement." },
    text: { en: "Fundraising and community assistance for a verified father: custody costs, a work vehicle, a child's season, a first apartment.", fr: "Collectes et aide communautaire pour un père vérifié : frais de garde, véhicule de travail, saison sportive d'un enfant, premier appartement." },
    cta: { en: "Browse fathers' stories", fr: "Voir les histoires de pères" },
    to: "/browse",
  },
  {
    img: animals,
    kicker: { en: "Animal rescue", fr: "Sauvetage animalier" },
    title: { en: "A separate humanitarian effort.", fr: "Un effort humanitaire distinct." },
    text: { en: "Supply support for rescue partners — food, bedding, transport crates and care essentials. Run apart from father case work.", fr: "Soutien en fournitures pour nos partenaires de sauvetage — nourriture, litière, cages de transport et essentiels de soins. Géré séparément des dossiers de pères." },
    cta: { en: "Support animal rescue", fr: "Soutenir le sauvetage animalier" },
    href: "mailto:humanitarian@reverscanada.org",
  },
  {
    img: housing,
    kicker: { en: "Housing partner", fr: "Partenaire logement" },
    title: { en: "Help shape what doesn't exist yet.", fr: "Aidez à façonner ce qui n'existe pas encore." },
    text: { en: "Municipalities, builders, landlords and funders exploring father-focused housing with us. Vision and feasibility stage — nothing is approved or built.", fr: "Municipalités, constructeurs, propriétaires et bailleurs explorant avec nous un logement pensé pour les pères. Étape de vision et de faisabilité — rien n'est approuvé ni construit." },
    cta: { en: "Explore the housing vision", fr: "Découvrir la vision logement" },
    to: "/housing",
  },
];

const COPY = {
  en: {
    kicker: "Ways in",
    title: "Eight doors. Pick the one you can actually open.",
    sub: "Every father REVERS supports is supported by someone who chose one of these.",
    closing: "You don't have to fix everything. You have to show up once.",
    closingCta: "Start the conversation",
  },
  fr: {
    kicker: "Façons de s'impliquer",
    title: "Huit portes. Choisissez celle que vous pouvez vraiment ouvrir.",
    sub: "Chaque père soutenu par REVERS l'est grâce à quelqu'un qui a choisi l'une d'elles.",
    closing: "Vous n'avez pas à tout régler. Vous avez à vous présenter une fois.",
    closingCta: "Amorcer la conversation",
  },
};

function GetInvolvedPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      <PageHero
        image={community}
        kicker={t("pg.involved.kicker")}
        title={t("pg.involved.title")}
        sub={t("pg.involved.sub")}
        primary={{ to: "/events", label: WAYS[0].cta[lang] }}
        secondary={{ to: "/browse", label: WAYS[5].cta[lang] }}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.kicker} title={c.title} sub={c.sub} size="lg" />

          <div className="mt-16 space-y-16 md:space-y-24">
            {WAYS.map((w, i) => (
              <Reveal key={w.kicker.en} delay={40}>
                <article
                  className={`grid items-center gap-8 md:grid-cols-12 md:gap-14 ${
                    i % 2 ? "md:[&>figure]:order-2" : ""
                  }`}
                >
                  <figure
                    className={`relative overflow-hidden rounded-3xl bg-ink md:col-span-7 ${
                      i % 3 === 1 ? "aspect-[4/3]" : "aspect-[16/10]"
                    }`}
                  >
                    <img
                      src={w.img}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.8s] hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                    <figcaption className="absolute bottom-5 left-6 font-display text-5xl font-medium text-ink-foreground/60 md:text-6xl">
                      {String(i + 1).padStart(2, "0")}
                    </figcaption>
                  </figure>

                  <div className={`md:col-span-5 ${i % 2 ? "md:pr-4" : "md:pl-4"}`}>
                    <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-primary">
                      <span className="h-px w-8 bg-current" />
                      {w.kicker[lang]}
                    </span>
                    <h3 className="mt-4 font-display text-[clamp(1.7rem,3.2vw,2.8rem)] font-medium leading-[1.05] tracking-[-0.02em]">
                      {w.title[lang]}
                    </h3>
                    <p className="mt-4 text-muted-foreground">{w.text[lang]}</p>
                    <Button asChild variant="outline" className="mt-7 h-12 rounded-full px-6">
                      {w.to ? (
                        <Link to={w.to}>{w.cta[lang]} <ArrowRight className="h-4 w-4" /></Link>
                      ) : (
                        <a href={w.href}>{w.cta[lang]} <ArrowRight className="h-4 w-4" /></a>
                      )}
                    </Button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-[1100px] px-4 py-20 text-center md:py-28">
          <Reveal>
            <p className="font-display text-[clamp(1.9rem,4.6vw,3.6rem)] font-medium leading-[1.08] tracking-[-0.02em]">
              {c.closing}
            </p>
            <Button asChild size="lg" className="btn-sweep mt-9 h-13 rounded-full px-8">
              <a href="mailto:hello@reverscanada.org">{c.closingCta}</a>
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
