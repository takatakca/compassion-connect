import type { UiLang } from "../i18n";
import type { TOPICS } from "../contact";

type Copy = {
  title: string;
  intro: string;
  ask: string;
  urgent: string;
  goal: string;
  skills: string;
  pillars: [string, string][];
  directory: string;
  resources: string[];
  contact: string;
  topic: string;
  topics: Record<(typeof TOPICS)[number], string>;
  email: string;
  message: string;
  hint: string;
  consent: string;
  send: string;
  busy: string;
  received: string;
  reference: string;
  error: string;
  invalid: string;
  results: string;
  method: string;
  empty: string;
  metrics: [string, string][];
  centre: string;
  trust: string;
  skip: string;
};

export const SUPPORT = {
  fr: {
    title: "De quelle aide avez-vous besoin ?",
    intro:
      "Vous pouvez demander de l’aide sans créer de compte ni lancer de collecte. Si vous hésitez, décrivez simplement la prochaine étape qui vous pose problème.",
    ask: "Demander de l’aide",
    urgent: "En cas de danger immédiat, appelez le 911. Ce formulaire ne traite pas les urgences.",
    goal: "Notre objectif est de vous répondre par courriel dans les deux jours ouvrables. Ce délai peut varier.",
    skills: "Emploi et autonomie numérique",
    pillars: [
      ["Emploi", "Préparer un CV et s’exercer à une entrevue."],
      ["Numérique", "Organiser ses fichiers et envoyer une pièce jointe."],
      ["Web", "Trouver une offre fiable et remplir une candidature en ligne."],
      ["Télétravail", "Préparer une rencontre vidéo et partager un document."],
      [
        "Intelligence artificielle",
        "Améliorer une lettre sans partager de renseignements personnels et vérifier les suggestions.",
      ],
    ],
    directory: "Ressources du Grand Montréal",
    resources: [
      "211 · Logement, alimentation, séparation, DPJ, aide juridique, immigration et dépendances",
      "Info-Social 811, option 2 · Soutien psychosocial non urgent",
      "Québec emploi · Offres et recherche d’emploi",
    ],
    contact: "Écrire à REVERS CANADA",
    topic: "Sujet",
    topics: {
      help: "Demande d’aide",
      general: "Question générale",
      events: "Événements et rencontres",
      housing: "Logement",
      ventures: "Emploi et entreprises",
      partners: "Partenariat",
      humanitarian: "Aide humanitaire",
      mentorship: "Mentorat",
      privacy: "Confidentialité et mes renseignements personnels",
    },
    email: "Courriel de réponse",
    message: "Votre demande en quelques mots",
    hint: "500 caractères maximum. Omettez les noms des enfants, les renseignements médicaux, les numéros de dossier et les pièces d’identité.",
    consent:
      "J’accepte que l’équipe autorisée de REVERS utilise mon courriel et mon message pour répondre à cette demande. Je peux retirer mon accord en choisissant le sujet Confidentialité.",
    send: "Envoyer ma demande",
    busy: "Envoi en cours…",
    received: "Demande enregistrée",
    reference: "Référence à conserver",
    error:
      "Nous ne pouvons pas confirmer la réception. Réessayez plus tard. Le 211 peut aussi vous orienter.",
    invalid: "Vérifiez le courriel, le message et votre consentement.",
    results: "Résultats du programme",
    method: "Méthode de suivi mensuel",
    empty:
      "Aucune donnée vérifiée à publier pour le moment. L’absence de données ne signifie pas zéro.",
    metrics: [
      [
        "Participants",
        "Une personne par mois, même si elle participe à plusieurs activités, selon le registre de présence.",
      ],
      ["Ateliers", "Une séance tenue par date et par groupe. Les annulations sont exclues."],
      [
        "Orientations abouties",
        "Une orientation par personne et par service lorsque la personne confirme avoir joint le service.",
      ],
    ],
    centre: "Centre d’aide",
    trust: "Confiance et sécurité",
    skip: "Aller au contenu",
  },
  en: {
    title: "What do you need help with?",
    intro:
      "You can ask for help without opening an account or starting a fundraiser. If you’re unsure where to start, describe the next step you’re having trouble with.",
    ask: "Ask for help",
    urgent: "If you are in immediate danger, call 911. This form cannot handle emergencies.",
    goal: "We aim to reply by email within two business days. Response times may vary.",
    skills: "Work and digital skills",
    pillars: [
      ["Employment", "Prepare a résumé and practise for an interview."],
      ["Digital basics", "Organize files and send an attachment."],
      ["Web", "Find a reliable job posting and apply online."],
      ["Remote work", "Set up a video call and share a document."],
      [
        "Artificial intelligence",
        "Improve a letter without sharing personal details and check the suggestions.",
      ],
    ],
    directory: "Greater Montréal directory",
    resources: [
      "211 · Housing, food, separation, youth protection, legal help, immigration and addictions",
      "Info-Social 811, option 2 · Non-urgent psychosocial support",
      "Québec emploi · Job postings and job search",
    ],
    contact: "Contact REVERS CANADA",
    topic: "Topic",
    topics: {
      help: "Help request",
      general: "General question",
      events: "Events and gatherings",
      housing: "Housing",
      ventures: "Employment and ventures",
      partners: "Partnership",
      humanitarian: "Humanitarian aid",
      mentorship: "Mentorship",
      privacy: "Privacy and my personal information",
    },
    email: "Reply email",
    message: "Briefly describe your request",
    hint: "Up to 500 characters. Leave out children’s names, medical details, case numbers and identity documents.",
    consent:
      "I agree that authorized REVERS staff may use my email and message to answer this request. I can withdraw consent by choosing the Privacy topic.",
    send: "Send request",
    busy: "Sending…",
    received: "Request received",
    reference: "Save this reference",
    error: "We could not confirm receipt. Try again later. You can also contact 211 for referrals.",
    invalid: "Check your email, message and consent.",
    results: "Program results",
    method: "How we measure each month",
    empty: "No verified data is available to publish yet. Missing data does not mean zero.",
    metrics: [
      [
        "Participants",
        "Count each person once a month across all activities using the attendance register.",
      ],
      ["Workshops", "Count each session held by date and group. Exclude cancellations."],
      [
        "Successful referrals",
        "Count each person once per service when they confirm they reached that service.",
      ],
    ],
    centre: "Help centre",
    trust: "Trust and safety",
    skip: "Skip to content",
  },
  es: {
    title: "¿Qué ayuda necesita?",
    intro:
      "Puede pedir ayuda sin crear una cuenta ni iniciar una colecta. Si no sabe por dónde empezar, cuéntenos qué paso le resulta difícil.",
    ask: "Pedir ayuda",
    urgent: "Si corre peligro inmediato, llame al 911. Este formulario no atiende emergencias.",
    goal: "Nuestro objetivo es responder por correo electrónico en dos días hábiles. El plazo puede variar.",
    skills: "Empleo y autonomía digital",
    pillars: [
      ["Empleo", "Preparar un currículum y practicar para una entrevista."],
      ["Habilidades digitales", "Organizar archivos y enviar un adjunto."],
      ["Internet", "Encontrar una oferta fiable y postularse en línea."],
      ["Teletrabajo", "Organizar una videollamada y compartir un documento."],
      [
        "Inteligencia artificial",
        "Mejorar una carta sin compartir datos personales y revisar las sugerencias.",
      ],
    ],
    directory: "Directorio del Gran Montreal",
    resources: [
      "211 · Vivienda, alimentos, separación, protección de menores, ayuda legal, inmigración y adicciones",
      "Info-Social 811, opción 2 · Apoyo psicosocial no urgente",
      "Québec emploi · Ofertas y búsqueda de empleo",
    ],
    contact: "Contactar con REVERS CANADA",
    topic: "Tema",
    topics: {
      help: "Solicitud de ayuda",
      general: "Pregunta general",
      events: "Eventos y encuentros",
      housing: "Vivienda",
      ventures: "Empleo y proyectos",
      partners: "Colaboración",
      humanitarian: "Ayuda humanitaria",
      mentorship: "Mentoría",
      privacy: "Privacidad y mis datos personales",
    },
    email: "Correo de respuesta",
    message: "Describa brevemente su solicitud",
    hint: "Máximo 500 caracteres. Omita nombres de menores, datos médicos, números de expediente y documentos de identidad.",
    consent:
      "Acepto que el personal autorizado de REVERS use mi correo y mi mensaje para responder a esta solicitud. Puedo retirar mi consentimiento eligiendo el tema Privacidad.",
    send: "Enviar solicitud",
    busy: "Enviando…",
    received: "Solicitud registrada",
    reference: "Guarde esta referencia",
    error:
      "No pudimos confirmar la recepción. Inténtelo más tarde. También puede pedir orientación al 211.",
    invalid: "Revise su correo, mensaje y consentimiento.",
    results: "Resultados del programa",
    method: "Método de seguimiento mensual",
    empty: "Aún no hay datos verificados para publicar. La falta de datos no equivale a cero.",
    metrics: [
      [
        "Participantes",
        "Cada persona se cuenta una vez al mes entre todas las actividades, según el registro de asistencia.",
      ],
      ["Talleres", "Una sesión realizada por fecha y grupo. Se excluyen las cancelaciones."],
      [
        "Derivaciones efectivas",
        "Se cuenta a cada persona una vez por servicio cuando confirma que pudo contactar con él.",
      ],
    ],
    centre: "Centro de ayuda",
    trust: "Confianza y seguridad",
    skip: "Ir al contenido",
  },
} satisfies Record<UiLang, Copy>;

export const RESOURCE_URLS = [
  "https://www.211qc.ca/",
  "https://www.quebec.ca/sante/systeme-et-services-de-sante/organisation-des-services/services-de-sante-et-services-sociaux-de-premiere-ligne/comment-obtenir-conseils-concernant-probleme-psychosocial-non-urgent",
  "https://www.quebec.ca/emploi/trouver-emploi-stage/consulter-offres-emplois",
];
