import { Link } from "@tanstack/react-router";
import { useI18n, type UiLang } from "@/lib/i18n";

// Loi 25 : chaque formulaire dit pourquoi les renseignements sont demandés
// et renvoie à la politique de confidentialité.
export type PrivacyPurpose = "signup" | "donation" | "contact";

export const PRIVACY_NOTICE: Record<UiLang, Record<PrivacyPurpose, string> & { link: string }> = {
  fr: {
    signup: "Vos renseignements servent à créer et à sécuriser votre compte.",
    donation:
      "Vos renseignements servent à enregistrer votre don, à vous envoyer la confirmation et à traiter un remboursement. Le paiement est traité par Stripe.",
    contact: "Vos renseignements servent uniquement à vous répondre.",
    link: "Politique de confidentialité",
  },
  en: {
    signup: "Your information is used to create and secure your account.",
    donation:
      "Your information is used to record your donation, send your confirmation and process a refund. Payment is processed by Stripe.",
    contact: "Your information is used only to answer you.",
    link: "Privacy Policy",
  },
  es: {
    signup: "Sus datos se usan para crear y proteger su cuenta.",
    donation:
      "Sus datos se usan para registrar su donación, enviarle la confirmación y tramitar un reembolso. El pago lo procesa Stripe.",
    contact: "Sus datos se usan únicamente para responderle.",
    link: "Política de privacidad",
  },
};

export function PrivacyNotice({ purpose }: { purpose: PrivacyPurpose }) {
  const { uiLang } = useI18n();
  const c = PRIVACY_NOTICE[uiLang];
  return (
    <p className="text-base text-muted-foreground" data-privacy-notice={purpose}>
      {c[purpose]}{" "}
      <Link to="/privacy" className="underline">
        {c.link}
      </Link>
    </p>
  );
}
