import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

// Loi 25 (Québec) : politique en français et en anglais, responsable nommé,
// finalités déclarées, droits et façon de les exercer. Chaque énoncé décrit ce que
// le code fait réellement (voir docs/LOI25.md). Texte à faire valider par un
// conseiller juridique avant le lancement (docs/BLOCAGES.md B-05).
export const PRIVACY_OFFICER = "Pierre Lévesque";
export const PRIVACY_UPDATED = "2026-12-11";

type Section = { h: string; p?: string[]; li?: string[] };
type Copy = {
  metaTitle: string;
  metaDesc: string;
  title: string;
  updated: string;
  intro: string;
  sections: Section[];
  contactCta: string;
};

const fr: Copy = {
  metaTitle: "Politique de confidentialité — REVERS CANADA",
  metaDesc:
    "Quels renseignements personnels REVERS CANADA recueille, pourquoi, avec qui ils sont partagés, et comment exercer vos droits.",
  title: "Politique de confidentialité",
  updated: `Dernière mise à jour : ${PRIVACY_UPDATED}`,
  intro:
    "REVERS CANADA recueille seulement les renseignements nécessaires aux services décrits ici. Cette politique s'applique à ce site et respecte la Loi sur la protection des renseignements personnels dans le secteur privé du Québec (Loi 25).",
  sections: [
    {
      h: "Responsable de la protection des renseignements personnels",
      p: [
        `${PRIVACY_OFFICER} est la personne responsable de la protection des renseignements personnels chez REVERS CANADA. Pour toute question ou demande, utilisez le formulaire de contact et choisissez le sujet « Confidentialité et mes renseignements personnels ».`,
      ],
    },
    {
      h: "Ce que nous recueillons, et pourquoi",
      li: [
        "Compte : nom, courriel, téléphone et mot de passe (jamais conservé en clair), pour créer votre compte et le sécuriser.",
        "Collecte de fonds : le texte, les images et le montant visé que vous publiez, pour présenter votre collecte au public.",
        "Vérification d'identité : les pièces que vous téléversez avant un premier versement, pour prévenir la fraude. Elles sont conservées dans un espace privé, accessible seulement à l'équipe autorisée.",
        "Dons : nom, courriel, montant et message du donateur, pour enregistrer le don, envoyer la confirmation et traiter un remboursement. Nous ne voyons ni ne conservons votre numéro de carte.",
        "Consentements : la date et la version des déclarations que vous acceptez, pour en garder la preuve.",
        "Messages : ce que vous écrivez dans le formulaire de contact ou une demande d'aide, pour vous répondre.",
        "Sécurité : votre adresse IP lors d'une connexion, d'une demande de code ou d'un don, pour limiter les abus et détecter la fraude.",
      ],
    },
    {
      h: "Témoins et outils de suivi",
      p: [
        "Ce site n'utilise aucun outil de mesure d'audience, aucune publicité et aucun témoin de suivi. Votre navigateur conserve seulement ce qui est nécessaire au fonctionnement : votre choix de langue, une préférence d'affichage du menu et, si vous vous connectez, votre session.",
        "Un contrôle anti-robot (Cloudflare Turnstile) peut s'afficher sur les formulaires de connexion, d'inscription, de don, de signalement et de vérification, uniquement pour bloquer les abus.",
      ],
    },
    {
      h: "Avec qui nous partageons vos renseignements",
      li: [
        "Stripe, pour traiter les paiements par carte et les remboursements.",
        "Cloudflare, pour le contrôle anti-robot (il reçoit votre adresse IP).",
        "TAKATAK, notre fournisseur technique, seulement si vous vous connectez avec un compte TAKATAK.",
        "Notre fournisseur de courriel, pour envoyer les confirmations.",
      ],
      p: [
        "Ces fournisseurs peuvent traiter des renseignements à l'extérieur du Québec. Nous ne vendons ni ne louons aucun renseignement personnel. Les coordonnées privées d'un organisateur ou d'un donateur ne sont jamais affichées publiquement.",
      ],
    },
    {
      h: "Conservation",
      p: [
        "Nous conservons vos renseignements le temps nécessaire aux fins décrites ci-dessus et aux obligations légales qui s'appliquent aux dons et aux versements. Ils sont ensuite supprimés ou rendus anonymes.",
      ],
    },
    {
      h: "Vos droits",
      li: [
        "Consulter les renseignements que nous détenons sur vous.",
        "Les faire corriger s'ils sont inexacts ou incomplets.",
        "Demander leur suppression, sauf ce que la loi nous oblige à garder.",
        "Retirer votre consentement en tout temps.",
      ],
      p: [
        "Envoyez votre demande par le formulaire de contact, sujet « Confidentialité et mes renseignements personnels ». Nous répondons dans les 30 jours. Si notre réponse ne vous satisfait pas, vous pouvez vous adresser à la Commission d'accès à l'information du Québec.",
      ],
    },
    {
      h: "Incident de confidentialité",
      p: [
        "Si un incident présente un risque de préjudice sérieux, nous avisons les personnes touchées et la Commission d'accès à l'information, et nous l'inscrivons à notre registre des incidents.",
      ],
    },
  ],
  contactCta: "Écrire au responsable",
};

const en: Copy = {
  metaTitle: "Privacy Policy — REVERS CANADA",
  metaDesc:
    "What personal information REVERS CANADA collects, why, who it is shared with, and how to exercise your rights.",
  title: "Privacy Policy",
  updated: `Last updated: ${PRIVACY_UPDATED}`,
  intro:
    "REVERS CANADA collects only the information needed for the services described here. This policy applies to this site and follows Quebec's Act respecting the protection of personal information in the private sector (Law 25).",
  sections: [
    {
      h: "Person in charge of the protection of personal information",
      p: [
        `${PRIVACY_OFFICER} is the person in charge of the protection of personal information at REVERS CANADA. For any question or request, use the contact form and choose the topic "Privacy & my personal information".`,
      ],
    },
    {
      h: "What we collect, and why",
      li: [
        "Account: name, email, phone and password (never stored in clear text), to create and secure your account.",
        "Fundraiser: the text, images and goal you publish, to present your fundraiser to the public.",
        "Identity verification: the documents you upload before a first payout, to prevent fraud. They are kept in a private space, accessible only to authorized staff.",
        "Donations: the donor's name, email, amount and message, to record the donation, send the confirmation and process a refund. We never see or store your card number.",
        "Consents: the date and version of the statements you accept, to keep proof of them.",
        "Messages: what you write in the contact form or a help request, so we can answer you.",
        "Security: your IP address when you sign in, request a code or donate, to limit abuse and detect fraud.",
      ],
    },
    {
      h: "Cookies and tracking tools",
      p: [
        "This site uses no analytics, no advertising and no tracking cookies. Your browser keeps only what the site needs to work: your language choice, a menu display preference and, if you sign in, your session.",
        "An anti-bot check (Cloudflare Turnstile) may appear on sign-in, sign-up, donation, report and verification forms, only to block abuse.",
      ],
    },
    {
      h: "Who we share your information with",
      li: [
        "Stripe, to process card payments and refunds.",
        "Cloudflare, for the anti-bot check (it receives your IP address).",
        "TAKATAK, our technical provider, only if you sign in with a TAKATAK account.",
        "Our email provider, to send confirmations.",
      ],
      p: [
        "These providers may process information outside Quebec. We never sell or rent personal information. An organizer's or donor's private contact details are never shown publicly.",
      ],
    },
    {
      h: "Retention",
      p: [
        "We keep your information for as long as needed for the purposes above and for the legal obligations that apply to donations and payouts. It is then deleted or anonymized.",
      ],
    },
    {
      h: "Your rights",
      li: [
        "See the information we hold about you.",
        "Have it corrected if it is inaccurate or incomplete.",
        "Ask for its deletion, except what the law requires us to keep.",
        "Withdraw your consent at any time.",
      ],
      p: [
        'Send your request through the contact form, topic "Privacy & my personal information". We answer within 30 days. If our answer does not satisfy you, you may contact the Commission d\'accès à l\'information du Québec.',
      ],
    },
    {
      h: "Confidentiality incident",
      p: [
        "If an incident presents a risk of serious injury, we notify the people affected and the Commission d'accès à l'information, and we record it in our incident register.",
      ],
    },
  ],
  contactCta: "Write to the person in charge",
};

export const PRIVACY_COPY = { fr, en };

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: `${fr.metaTitle} | ${en.title}` },
      { name: "description", content: fr.metaDesc },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { lang } = useI18n();
  const c = PRIVACY_COPY[lang];
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 prose prose-slate" lang={lang}>
      <h1>{c.title}</h1>
      <p className="text-sm text-muted-foreground">{c.updated}</p>
      <p>{c.intro}</p>
      {c.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.li && (
            <ul>
              {s.li.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
          {s.p?.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </section>
      ))}
      <p>
        <Link to="/contact" search={{ topic: "privacy" }} className="font-semibold underline">
          {c.contactCta}
        </Link>
      </p>
    </article>
  );
}
