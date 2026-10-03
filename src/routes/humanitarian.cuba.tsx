import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero, SectionHead } from "@/components/PageHero";
import { Reveal } from "@/lib/motion";
import { useI18n } from "@/lib/i18n";
import goods from "@/assets/humanitarian-goods.jpg";

export const Route = createFileRoute("/humanitarian/cuba")({
  head: () => ({
    meta: [
      { title: "REVERS Humanitarian — Cuba Aid" },
      { name: "description", content: "A separate REVERS programme collecting non-monetary goods — clothing, shoes, hygiene, school supplies and approved essentials — reviewed for compliance before shipment." },
      { property: "og:title", content: "REVERS Humanitarian — Cuba Aid" },
      { property: "og:description", content: "Non-monetary goods support. Collected, inspected, reviewed for compliance, then shipped." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CubaPage,
});

const COPY = {
  en: {
    brand: "REVERS Humanitarian",
    program: "Cuba Aid",
    purpose: "Non-monetary goods support",
    purposeText: "This programme accepts donated goods only. There is no online donation checkout on this page and no money is collected here.",
    acceptedKicker: "What we accept",
    acceptedTitle: "Practical goods, honestly handled.",
    accepted: [
      "Clothing",
      "Children's clothing",
      "Shoes",
      "Hygiene products",
      "School supplies",
      "Household essentials",
      "Approved food categories",
      "Approved health and medical supplies, where permitted",
    ],
    warnTitle: "Please read before donating",
    warn: "Receiving an item does not automatically mean it is approved for international shipment. Some goods require review before export or distribution, and items that cannot be shipped are redirected to local use or responsibly handled.",
    howKicker: "How it works",
    howTitle: "Seven steps, in order.",
    steps: [
      { k: "Donate goods", d: "You bring or send items you no longer need." },
      { k: "Collection", d: "Items are gathered at a REVERS collection point." },
      { k: "Inspection", d: "Every item is checked for condition, safety and usefulness." },
      { k: "Inventory", d: "Accepted goods are recorded and categorised." },
      { k: "Compliance review", d: "Categories are reviewed against export and import rules before anything is committed to a shipment." },
      { k: "Shipment planning", d: "Approved goods are packed, documented and scheduled." },
      { k: "Distribution", d: "Goods reach families through partners on the ground." },
    ],
    needsTitle: "Current needs",
    needsText: "Needs change with each shipment. Ask for the current list before organising a collection drive.",
    ctaDonate: "Donate goods",
    ctaNeeds: "See current needs",
    separate: "This programme is entirely separate from REVERS father support. No father case information is ever connected to humanitarian operations.",
  },
  fr: {
    brand: "REVERS Humanitaire",
    program: "Aide à Cuba",
    purpose: "Soutien en biens, sans argent",
    purposeText: "Ce programme accepte uniquement des dons de biens. Aucun paiement en ligne n'est offert sur cette page et aucun argent n'y est recueilli.",
    acceptedKicker: "Ce que nous acceptons",
    acceptedTitle: "Des biens utiles, gérés honnêtement.",
    accepted: [
      "Vêtements",
      "Vêtements pour enfants",
      "Chaussures",
      "Produits d'hygiène",
      "Fournitures scolaires",
      "Essentiels ménagers",
      "Catégories alimentaires approuvées",
      "Fournitures de santé et médicales approuvées, lorsque permises",
    ],
    warnTitle: "À lire avant de donner",
    warn: "Recevoir un article ne signifie pas automatiquement qu'il est approuvé pour l'expédition internationale. Certains biens exigent une révision avant l'exportation ou la distribution; les articles non expédiables sont réorientés localement ou traités de façon responsable.",
    howKicker: "Comment ça fonctionne",
    howTitle: "Sept étapes, dans l'ordre.",
    steps: [
      { k: "Don de biens", d: "Vous apportez ou envoyez des articles dont vous n'avez plus besoin." },
      { k: "Collecte", d: "Les articles sont rassemblés à un point de collecte REVERS." },
      { k: "Inspection", d: "Chaque article est vérifié : état, sécurité, utilité." },
      { k: "Inventaire", d: "Les biens acceptés sont consignés et catégorisés." },
      { k: "Révision de conformité", d: "Les catégories sont vérifiées selon les règles d'exportation et d'importation avant tout engagement d'expédition." },
      { k: "Planification d'expédition", d: "Les biens approuvés sont emballés, documentés et planifiés." },
      { k: "Distribution", d: "Les biens rejoignent les familles via des partenaires sur le terrain." },
    ],
    needsTitle: "Besoins actuels",
    needsText: "Les besoins changent d'une expédition à l'autre. Demandez la liste à jour avant d'organiser une collecte.",
    ctaDonate: "Donner des biens",
    ctaNeeds: "Voir les besoins actuels",
    separate: "Ce programme est entièrement distinct du soutien aux pères de REVERS. Aucune information de dossier de père n'est liée aux opérations humanitaires.",
  },
};

function CubaPage() {
  const { lang } = useI18n();
  const c = COPY[lang];

  return (
    <>
      <PageHero
        image={goods}
        kicker={`${c.brand} — ${c.program}`}
        title={c.purpose}
        sub={c.purposeText}
        tone="teal"
      />

      {/* Program identity band — visually distinct from father support */}
      <section className="border-b border-border bg-[oklch(0.97_0.02_190)] text-foreground">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-8 gap-y-3 px-4 py-6 md:px-8">
          <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[oklch(0.45_0.09_190)]">{c.brand}</span>
          <span className="h-4 w-px bg-border" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.3em]">{c.program}</span>
          <span className="text-sm text-muted-foreground md:ml-auto">{c.separate}</span>
        </div>
      </section>

      {/* Accepted goods */}
      <section className="bg-background">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.acceptedKicker} title={c.acceptedTitle} size="lg" />
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {c.accepted.map((a, i) => (
              <Reveal key={a} delay={i * 45}>
                <div className="h-full rounded-2xl border border-border bg-card px-6 py-7 font-display text-xl font-medium tracking-[-0.01em]">
                  {a}
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="mt-10 flex gap-4 rounded-3xl border border-[oklch(0.7_0.1_190)]/40 bg-[oklch(0.7_0.1_190)]/10 p-6 md:p-8">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[oklch(0.45_0.09_190)]" />
              <div>
                <p className="font-display text-xl font-medium tracking-[-0.01em]">{c.warnTitle}</p>
                <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">{c.warn}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pipeline */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-28">
          <SectionHead kicker={c.howKicker} title={c.howTitle} light size="lg" />
          <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {c.steps.map((s, i) => (
              <Reveal key={s.k} delay={i * 55} className="h-full">
                <li className="flex h-full flex-col bg-ink p-7 md:p-8">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[oklch(0.8_0.1_190)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-4 font-display text-2xl font-medium leading-tight tracking-[-0.01em]">{s.k}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-foreground/70">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* CTAs — goods only, no checkout */}
      <section className="mx-auto max-w-[1500px] px-4 py-20 md:px-8 md:py-24">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="relative h-full overflow-hidden rounded-3xl bg-ink p-8 text-ink-foreground md:p-12">
              <img src={goods} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-25" />
              <div className="relative">
                <h3 className="font-display text-3xl font-medium tracking-[-0.02em]">{c.ctaDonate}</h3>
                <p className="mt-3 max-w-md text-ink-foreground/75">{c.purposeText}</p>
                <Button asChild size="lg" className="btn-sweep mt-7 h-13 rounded-full px-7">
                  <Link to="/contact" search={{ topic: "humanitarian" }}>{c.ctaDonate}</Link>
                </Button>
              </div>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="h-full rounded-3xl border border-border bg-card p-8 md:p-12">
              <h3 className="font-display text-3xl font-medium tracking-[-0.02em]">{c.needsTitle}</h3>
              <p className="mt-3 max-w-md text-muted-foreground">{c.needsText}</p>
              <Button asChild size="lg" variant="outline" className="mt-7 h-13 rounded-full px-7">
                <Link to="/contact" search={{ topic: "humanitarian" }}>{c.ctaNeeds}</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
