import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import community from "@/assets/fathers-community.jpg";
import cooking from "@/assets/father-cooking.jpg";
import parkDay from "@/assets/park-day.jpg";
import montreal from "@/assets/father-montreal.jpg";
import hockey from "@/assets/seed/hockey-scarborough.jpg";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — REVERS CANADA" },
      { name: "description", content: "Fathers' suppers, park days, sports outings, cooking nights, support circles and mentorship — a place for fathers to belong." },
      { property: "og:title", content: "Community — REVERS CANADA" },
      { property: "og:description", content: "More than support. A place for fathers to belong." },
    ],
  }),
  component: CommunityPage,
});

const COPY = {
  en: {
    mosaicKicker: "Father + child experiences",
    mosaicTitle: "More than support. A place for fathers to belong.",
    tiles: [
      { img: community, cap: "Fathers' suppers", sub: "A table, a meal, and men who understand." },
      { img: parkDay, cap: "Park days", sub: "Saturday mornings that kids remember." },
      { img: cooking, cap: "Cooking nights", sub: "Learning to feed a family well, together." },
      { img: hockey, cap: "Sports outings", sub: "Games, practices and the drive home." },
      { img: montreal, cap: "Support circles", sub: "Honest rooms, no performance required." },
    ],
    circlesKicker: "How fathers connect",
    circlesTitle: "Four ways in.",
    circles: [
      { title: "Fathers supporting fathers", text: "Peer circles that meet regularly. Confidential, unstructured, and led by men who have been there." },
      { title: "Father & child activities", text: "Programming designed so a father can show up with his children and feel proud of the day." },
      { title: "Mentorship", text: "Long-term pairing with a father further down the road. Months, not one meeting." },
      { title: "Community projects", text: "Fathers giving back — drives, builds, repairs and neighbourhood work." },
    ],
    quote: "I stopped feeling like the only man going through it.",
    quoteBy: "A father, Montréal",
    cta: "Explore upcoming events",
    ctaSecond: "Volunteer with us",
  },
  fr: {
    mosaicKicker: "Expériences père-enfant",
    mosaicTitle: "Plus que du soutien. Un lieu d'appartenance pour les pères.",
    tiles: [
      { img: community, cap: "Soupers de pères", sub: "Une table, un repas, des hommes qui comprennent." },
      { img: parkDay, cap: "Journées au parc", sub: "Des samedis matin dont les enfants se souviennent." },
      { img: cooking, cap: "Soirées cuisine", sub: "Apprendre à bien nourrir sa famille, ensemble." },
      { img: hockey, cap: "Sorties sportives", sub: "Les parties, les pratiques et le retour à la maison." },
      { img: montreal, cap: "Cercles de soutien", sub: "Des espaces honnêtes, sans faux-semblants." },
    ],
    circlesKicker: "Comment les pères se connectent",
    circlesTitle: "Quatre portes d'entrée.",
    circles: [
      { title: "Des pères pour des pères", text: "Des cercles entre pairs, réguliers, confidentiels, animés par des hommes qui l'ont vécu." },
      { title: "Activités père-enfant", text: "Des activités conçues pour qu'un père arrive avec ses enfants et reparte fier de sa journée." },
      { title: "Mentorat", text: "Un jumelage à long terme avec un père plus avancé sur le chemin. Des mois, pas une rencontre." },
      { title: "Projets communautaires", text: "Des pères qui redonnent — collectes, chantiers, réparations, travail de quartier." },
    ],
    quote: "J'ai arrêté de me sentir comme le seul homme à vivre ça.",
    quoteBy: "Un père, Montréal",
    cta: "Voir les prochains événements",
    ctaSecond: "Devenir bénévole",
  },
};

function CommunityPage() {
  const { t, lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      <PageHero
        image={community}
        kicker={t("pg.community.kicker")}
        title={t("pg.community.title")}
        sub={t("pg.community.sub")}
        primary={{ to: "/events", label: c.cta }}
        secondary={{ to: "/get-involved", label: c.ctaSecond }}
      />

      {/* Asymmetric photo mosaic */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.mosaicKicker} title={c.mosaicTitle} size="lg" />
          <div className="mt-14 grid gap-4 md:grid-cols-12">
            {c.tiles.map((tile, i) => {
              const spans = [
                "md:col-span-7 md:row-span-2 aspect-[4/3]",
                "md:col-span-5 aspect-[16/10]",
                "md:col-span-5 aspect-[16/10]",
                "md:col-span-5 aspect-[16/11]",
                "md:col-span-7 aspect-[16/9]",
              ];
              return (
                <Reveal key={tile.cap} delay={i * 70} className={spans[i]}>
                  <figure className="group relative h-full w-full overflow-hidden rounded-3xl bg-ink">
                    <img
                      src={tile.img}
                      alt={tile.cap}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-5 text-ink-foreground md:p-7">
                      <p className="font-display text-2xl font-medium tracking-[-0.01em] md:text-3xl">{tile.cap}</p>
                      <p className="mt-1 text-sm text-ink-foreground/70">{tile.sub}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quote band */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-[1100px] px-4 py-20 text-center md:py-28">
          <Reveal>
            <p className="font-display text-[clamp(1.9rem,4.6vw,3.6rem)] font-medium leading-[1.08] tracking-[-0.02em]">
              “{c.quote}”
            </p>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">{c.quoteBy}</p>
          </Reveal>
        </div>
      </section>

      {/* Four ways in — offset list */}
      <section className="bg-background">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-20 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-28">
          <SectionHead kicker={c.circlesKicker} title={c.circlesTitle} size="lg" />
          <div className="divide-y divide-border border-y border-border">
            {c.circles.map((circle, i) => (
              <Reveal key={circle.title} delay={i * 70}>
                <div className="group flex gap-6 py-7">
                  <span className="font-display text-lg text-primary/50">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-medium tracking-[-0.01em]">{circle.title}</h3>
                    <p className="mt-2 max-w-xl text-muted-foreground">{circle.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 pb-24 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-border bg-card px-8 py-10 md:px-12">
          <p className="font-display text-[clamp(1.5rem,3vw,2.4rem)] font-medium tracking-[-0.02em]">
            {t("communitySec.cta")}
          </p>
          <Button asChild size="lg" className="btn-sweep h-13 rounded-full px-7">
            <Link to="/events">{c.cta} <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      </section>
    </>
  );
}
