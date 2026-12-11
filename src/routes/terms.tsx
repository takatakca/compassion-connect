import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n, type Lang } from "@/lib/i18n";

// Conditions d'utilisation en français et en anglais. Le texte reprend les règles
// que le code applique déjà ; il reste à faire valider par un conseiller juridique
// (docs/BLOCAGES.md B-05). L'espagnol renvoie à la version anglaise.
type Copy = { title: string; intro: string; sections: { h: string; p: string }[]; privacy: string };

export const TERMS_COPY: Record<Lang, Copy> = {
  fr: {
    title: "Conditions d'utilisation",
    intro: "En utilisant REVERS CANADA, vous acceptez les présentes conditions.",
    sections: [
      { h: "Admissibilité", p: "Vous devez avoir 18 ans ou plus et résider au Canada pour créer une collecte." },
      { h: "Utilisation acceptable", p: "Les collectes doivent être véridiques, légales et respectueuses." },
      { h: "Frais", p: "REVERS CANADA ne facture aucuns frais de plateforme. Les frais de traitement du paiement et tout pourboire facultatif sont affichés avant le paiement." },
      { h: "Versements", p: "Les versements sont soumis à la vérification d'identité et aux lois canadiennes applicables." },
      { h: "Dons", p: "Un don n'est pas un achat et ne donne pas droit à un reçu fiscal. Les demandes de remboursement sont étudiées au cas par cas." },
    ],
    privacy: "Politique de confidentialité",
  },
  en: {
    title: "Terms of Service",
    intro: "By using REVERS CANADA you agree to these terms.",
    sections: [
      { h: "Eligibility", p: "You must be 18 or older and a Canadian resident to start a fundraiser." },
      { h: "Acceptable use", p: "Fundraisers must be truthful, lawful, and respectful." },
      { h: "Fees", p: "REVERS CANADA charges no platform fee. Payment processing fees and any optional tip are shown before you pay." },
      { h: "Payouts", p: "Payouts are subject to identity verification and applicable Canadian law." },
      { h: "Donations", p: "A donation is not a purchase and does not come with a tax receipt. Refund requests are reviewed case by case." },
    ],
    privacy: "Privacy Policy",
  },
};

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Conditions d'utilisation — REVERS CANADA | Terms of Service" }] }),
  component: TermsPage,
});

function TermsPage() {
  const { lang } = useI18n();
  const c = TERMS_COPY[lang];
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 prose prose-slate" lang={lang}>
      <h1>{c.title}</h1>
      <p>{c.intro}</p>
      {c.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          <p>{s.p}</p>
        </section>
      ))}
      <p>
        <Link to="/privacy" className="underline">
          {c.privacy}
        </Link>
      </p>
    </article>
  );
}
