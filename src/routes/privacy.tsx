import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n, type UiLang } from "@/lib/i18n";

// Loi 25 (Québec) : politique en français et en anglais, responsable nommé,
// finalités déclarées, droits et façon de les exercer. Chaque énoncé décrit ce que
// le code fait réellement (voir docs/LOI25.md). Texte à faire valider par un
// conseiller juridique avant le lancement (docs/BLOCAGES.md B-05).
export const PRIVACY_OFFICER = "Pierre Lévesque";
export const PRIVACY_UPDATED = "2026-12-29";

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
    "Cette politique explique le traitement de vos renseignements personnels sur ce site et vos recours au Québec.",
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
        "Demandes en ligne · Notre équipe autorisée utilise le sujet, votre courriel et votre message pour répondre. Nous enregistrons une référence, la date, la langue et la version de votre accord et le suivi. Si votre adresse correspond à celle de votre compte connecté et confirmé, nous y lions la demande. Pour accéder à un message envoyé sans compte, contactez le responsable qui vérifiera votre identité.",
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
        "Les services d’hébergement et de base de données utilisant Supabase, pour conserver les demandes et gérer les comptes.",
        "Notre fournisseur de courriel, pour envoyer les confirmations.",
      ],
      p: [
        "Ces fournisseurs peuvent traiter des renseignements à l'extérieur du Québec. Nous ne vendons ni ne louons aucun renseignement personnel. Les coordonnées privées d'un organisateur ou d'un donateur ne sont jamais affichées publiquement.",
      ],
    },
    {
      h: "Conservation",
      p: [
        "À la clôture d’une demande en ligne, nous vérifions si un suivi reste nécessaire. Une fois le suivi terminé, les renseignements sont détruits, sauf obligation légale de conservation. Vous pouvez demander la durée de conservation ou adresser une plainte au responsable.",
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
        "Si vous avez un compte, vous pouvez télécharger vos renseignements et demander la suppression de votre compte dans votre tableau de bord, section Sécurité. Vous pouvez aussi envoyer votre demande par le formulaire de contact, sujet « Confidentialité et mes renseignements personnels ». Nous répondons dans les 30 jours. Si notre réponse ne vous satisfait pas, vous pouvez vous adresser à la Commission d'accès à l'information du Québec.",
      ],
    },
    {
      h: "Incident de confidentialité",
      p: [
        "Nous inscrivons chaque incident de confidentialité au registre et prenons des mesures pour limiter les risques. En cas de risque de préjudice sérieux, nous avisons rapidement la Commission d’accès à l’information du Québec et les personnes concernées, sous réserve des exceptions légales.",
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
    "This policy explains how this site handles personal information and how to exercise your rights in Québec.",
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
        "Online requests · Authorized staff use your topic, email and message to reply. We record a reference, date, consent language and version, and follow-up status. If you sign in and use your confirmed account email, we link the request to your account. To access a guest message, contact the privacy officer for an identity check.",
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
        "Hosting and database services using Supabase to store requests and manage accounts.",
        "Our email provider, to send confirmations.",
      ],
      p: [
        "These providers may process information outside Quebec. We never sell or rent personal information. An organizer's or donor's private contact details are never shown publicly.",
      ],
    },
    {
      h: "Retention",
      p: [
        "We review online requests at closure and destroy personal information once follow-up is complete, unless the law requires retention. You may ask the privacy officer about retention or make a complaint.",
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
        'If you have an account, you can download your information and ask for your account to be deleted in your dashboard, Security section. You can also send your request through the contact form, topic "Privacy & my personal information". We answer within 30 days. If our answer does not satisfy you, you may contact the Commission d\'accès à l\'information du Québec.',
      ],
    },
    {
      h: "Confidentiality incident",
      p: [
        "We record each confidentiality incident and take steps to reduce risks. Where there is a risk of serious injury, we promptly notify the Commission d’accès à l’information du Québec and those affected, subject to legal exceptions.",
      ],
    },
  ],
  contactCta: "Write to the person in charge",
};

const es: Copy = {
  metaTitle: "Política de privacidad — REVERS CANADA",
  metaDesc:
    "Qué datos personales recoge REVERS CANADA, por qué, con quién se comparten y cómo ejercer sus derechos.",
  title: "Política de privacidad",
  updated: `Última actualización: ${PRIVACY_UPDATED}`,
  intro:
    "Esta política explica cómo se tratan sus datos personales en este sitio y cómo ejercer sus derechos en Quebec.",
  sections: [
    {
      h: "Responsable de la protección de los datos personales",
      p: [
        `${PRIVACY_OFFICER} es la persona responsable de la protección de los datos personales en REVERS CANADA. Para cualquier pregunta o solicitud, use el formulario de contacto y elija el tema de privacidad.`,
      ],
    },
    {
      h: "Qué recogemos y por qué",
      li: [
        "Cuenta: nombre, correo electrónico, teléfono y contraseña (nunca guardada en texto claro), para crear y proteger su cuenta.",
        "Colecta: el texto, las imágenes y la meta que usted publica, para presentar su colecta al público.",
        "Verificación de identidad: los documentos que usted sube antes de un primer pago, para prevenir el fraude. Se guardan en un espacio privado, accesible solo al personal autorizado.",
        "Donaciones: nombre, correo electrónico, importe y mensaje del donante, para registrar la donación, enviar la confirmación y tramitar un reembolso. Nunca vemos ni guardamos el número de su tarjeta.",
        "Consentimientos: la fecha y la versión de las declaraciones que usted acepta, para conservar la prueba.",
        "Solicitudes en línea · El personal autorizado usa el tema, correo y mensaje para responder. Registramos la referencia, fecha, idioma y versión del consentimiento y el seguimiento. Si inicia sesión y usa su correo confirmado, vinculamos la solicitud con su cuenta. Para acceder a un mensaje enviado sin cuenta, solicite la verificación de identidad al responsable.",
        "Seguridad: su dirección IP al iniciar sesión, pedir un código o donar, para limitar los abusos y detectar el fraude.",
      ],
    },
    {
      h: "Cookies y herramientas de seguimiento",
      p: [
        "Este sitio no usa herramientas de medición de audiencia, publicidad ni cookies de seguimiento. Su navegador guarda solo lo necesario para el funcionamiento: su idioma, una preferencia de visualización del menú y, si inicia sesión, su sesión.",
        "Un control antirrobots (Cloudflare Turnstile) puede aparecer en los formularios de inicio de sesión, registro, donación, denuncia y verificación, únicamente para bloquear abusos.",
      ],
    },
    {
      h: "Con quién compartimos sus datos",
      li: [
        "Stripe, para procesar los pagos con tarjeta y los reembolsos.",
        "Cloudflare, para el control antirrobots (recibe su dirección IP).",
        "TAKATAK, nuestro proveedor técnico, solo si usted inicia sesión con una cuenta TAKATAK.",
        "Servicios de alojamiento y base de datos que usan Supabase para guardar solicitudes y gestionar cuentas.",
        "Nuestro proveedor de correo electrónico, para enviar las confirmaciones.",
      ],
      p: [
        "Estos proveedores pueden tratar datos fuera de Quebec. No vendemos ni alquilamos datos personales. Los datos de contacto privados de un organizador o de un donante nunca se muestran públicamente.",
      ],
    },
    {
      h: "Conservación",
      p: [
        "Al cerrar la solicitud revisamos si requiere seguimiento y destruimos los datos al concluirlo, salvo obligación legal de conservarlos. Puede consultar el plazo de conservación o presentar una queja al responsable.",
        "Conservamos sus datos el tiempo necesario para los fines descritos y para las obligaciones legales que se aplican a las donaciones y a los pagos. Después se eliminan o se anonimizan.",
      ],
    },
    {
      h: "Sus derechos",
      li: [
        "Consultar los datos que tenemos sobre usted.",
        "Hacerlos corregir si son inexactos o incompletos.",
        "Pedir su eliminación, salvo lo que la ley nos obliga a conservar.",
        "Retirar su consentimiento en cualquier momento.",
      ],
      p: [
        "Si tiene una cuenta, puede descargar sus datos y pedir la eliminación de su cuenta en su panel, sección Seguridad. También puede enviar su solicitud por el formulario de contacto, tema de privacidad. Respondemos en un plazo de 30 días. Si nuestra respuesta no le satisface, puede dirigirse a la Commission d'accès à l'information du Québec.",
      ],
    },
    {
      h: "Incidente de confidencialidad",
      p: [
        "Registramos cada incidente de confidencialidad y tomamos medidas para reducir los riesgos. Si existe riesgo de perjuicio grave, avisamos sin demora a la Commission d’accès à l’information du Québec y a las personas afectadas, salvo las excepciones legales.",
      ],
    },
  ],
  contactCta: "Escribir al responsable",
};

export const PRIVACY_COPY: Record<UiLang, Copy> = { fr, en, es };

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
  const { uiLang } = useI18n();
  const c = PRIVACY_COPY[uiLang];
  return (
    <article className="mx-auto max-w-3xl px-5 pb-20 pt-32 leading-relaxed [&_h1]:text-4xl [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6" lang={uiLang}>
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
