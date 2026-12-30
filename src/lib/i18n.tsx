import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "fr";
/** Language offered to the visitor. Spanish covers the essentials only (navigation,
 *  donation path, privacy); everything else falls back to English. */
export type UiLang = Lang | "es";
export const UI_LANGS: readonly UiLang[] = ["fr", "en", "es"];

const en = {
  nav: {
    fathers: "Fathers",
    howWeHelp: "How We Help",
    fundraising: "Fundraising",
    community: "Community",
    events: "Events",
    housing: "Housing",
    ventures: "Employment & Ventures",
    humanitarian: "Humanitarian Aid",
    getInvolved: "Get Involved",
    getHelp: "Get Help",
    startFundraiser: "Start a Fundraiser",
    login: "Log in",
    dashboard: "Dashboard",
    logout: "Log out",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  hero: {
    kicker: "A national organization for fathers",
    line1: "Supporting fathers.",
    line2: "Strengthening families.",
    line3: "Rebuilding futures.",
    sub: "Supporting fathers through the difficult chapters of life — from family challenges and children's needs to housing, employment, community, fundraising and a new start.",
    ctaHelp: "Get Help",
    ctaFund: "Start a Fundraiser",
    ctaHow: "See How We Help",
    trust: "Confidential support • Secure platform • Built for fathers in Canada",
    stat1: "fathers supported",
    stat2: "raised for fathers & kids",
    stat3: "communities across Canada",
  },
  needs: {
    title: "What do you need help with today?",
    sub: "Every father's situation is different. Start where it hurts most — we'll walk with you from there.",
    items: {
      dpj: { label: "DPJ & Family Support", desc: "Navigating the youth-protection system with dignity." },
      legal: { label: "Custody & Legal Costs", desc: "Staying present in your children's lives." },
      food: { label: "Food & Essentials", desc: "Groceries and basics when money runs short." },
      medical: { label: "Children's Medical Needs", desc: "Care, equipment and travel for treatment." },
      sports: { label: "Sports & Activities", desc: "Keep your child active, connected and included." },
      school: { label: "School & Uniforms", desc: "Supplies, uniforms and a confident first day." },
      housing: { label: "Housing Stability", desc: "A safe home where your kids can visit — and stay." },
      transport: { label: "Transportation", desc: "A reliable car means seeing your children." },
      employment: { label: "Employment", desc: "Work, training and a way back forward." },
      emergency: { label: "Emergency Fundraising", desc: "When life breaks fast, community answers." },
      activities: { label: "Father & Child Activities", desc: "Moments that rebuild the bond." },
      community: { label: "Community Support", desc: "Fathers supporting fathers, near you." },
    },
  },
  rails: {
    now: { title: "Fathers needing help now", sub: "Real fathers, real stories — verified and active today." },
    urgent: { title: "Urgent", sub: "Time-sensitive situations that cannot wait." },
    trending: { title: "Trending father stories", sub: "The campaigns Canadians are rallying behind this week." },
    recent: { title: "Recently launched", sub: "New stories from fathers across the country." },
    viewAll: "View all",
  },
  path: {
    kicker: "A father's path",
    title: "From the hardest chapter to the next one.",
    sub: "Nobody should have to figure out the worst day of their life alone. This is how REVERS walks with a father.",
    steps: [
      { title: "Something happens", text: "A separation. A job loss. A diagnosis. A letter from the DPJ. Life changes fast." },
      { title: "He asks for help", text: "One confidential conversation. No judgment, no forms-in-triplicate. A real person answers." },
      { title: "REVERS connects him", text: "To the right program — legal resources, food, housing, employment, fundraising." },
      { title: "A plan is created", text: "Concrete steps, a caseworker, and clear goals built around his children." },
      { title: "Community steps in", text: "Donors, mentors, other fathers, and local partners carry the weight with him." },
      { title: "He moves forward", text: "Stable, present, and standing on his own — for his kids, and for himself." },
    ],
  },
  communitySec: {
    kicker: "Father + child experiences",
    title: "More than support. A place for fathers to belong.",
    sub: "Park days, fathers' suppers, cooking workshops, sports days, outings, support groups and mentorship — because rebuilding happens together.",
    cta: "Explore Community Activities",
    tags: ["Park days", "Fathers' suppers", "Cooking workshops", "Sports days", "Father-child outings", "Support groups", "Mentorship", "Community meetings"],
  },
  housing: {
    kicker: "REVERS Housing Initiative",
    title: "A stable home can change everything.",
    copy: "REVERS CANADA is exploring long-term housing initiatives designed to help fathers rebuild stability and remain present in their children's lives.",
    disclaimer: "Concept-stage initiative. No land, unit count, financing or government participation is confirmed.",
    cta: "Discover the Housing Vision",
  },
  ventures: {
    kicker: "Employment & Ventures",
    title: "A new chapter starts with opportunity.",
    sub: "Work is dignity. We help fathers get back to it — or build something of their own.",
    items: ["CV & interview support", "Job search coaching", "Skills development", "Training programs", "Entrepreneurship", "Mentorship", "Certifications", "Partner employers", "Father-led ventures"],
    cta: "Explore Employment & Ventures",
  },
  hum: {
    kicker: "REVERS Humanitarian",
    title: "Cuba Humanitarian Aid",
    sub: "A separate REVERS program collecting real goods — not money — for families in Cuba, delivered through compliance-first humanitarian channels.",
    badge: "Non-monetary donations accepted",
    goods: ["Clothing", "Food-support items", "Hygiene products", "Approved medical supplies", "School supplies", "Children's items"],
    note: "Every shipment passes a compliance review covering export controls, permits and recipient verification.",
    ctaDonate: "Donate Goods",
    ctaNeeds: "See Current Needs",
  },
  animal: {
    kicker: "Animal Rescue Support",
    title: "Because compassion includes them too.",
    copy: "Our humanitarian program also collects pet food, blankets, cages, leashes, veterinary and foster-care supplies for animal rescue partners.",
    items: ["Pet food", "Blankets", "Cages & carriers", "Leashes & collars", "Veterinary supplies", "Foster support items"],
    cta: "Support Animal Rescue",
  },
  involved: {
    kicker: "Get involved",
    title: "Stand behind a father.",
    sub: "Your time, your skills, your business or your voice — there is a way for everyone to help a father move forward.",
    cards: [
      { title: "Volunteer", text: "Events, drives, mentorship and community days." },
      { title: "Become a partner", text: "Employers, grocers, garages, clinics — offer real help." },
      { title: "Mentor a father", text: "Walk beside a man rebuilding his life." },
    ],
    cta: "Get Involved",
  },
  trust: {
    kicker: "Trust & Safety",
    title: "Built to protect fathers, donors and children.",
    sub: "Every fundraiser is reviewed. Donations are encrypted. Confidential case information never leaves REVERS.",
    points: ["Verified organizers", "Encrypted donations", "Refund support", "Canadian-owned", "Fraud detection", "Confidential case data"],
    cta: "Learn about our safeguards",
  },
  final: {
    title: "Every father deserves a next chapter.",
    sub: "Whether you need help or you want to give it — this is where it starts.",
    ctaHelp: "Get Help Today",
    ctaFund: "Start a Fundraiser",
  },
  card: {
    raised: "raised",
    of: "of",
    donations: "donations",
    critical: "Critical",
    urgent: "Urgent",
    share: "Share",
    save: "Save",
    saved: "Saved",
    linkCopied: "Link copied — thank you for sharing.",
    organizer: "Organizer",
  },
  footer: {
    tagline: "Supporting fathers. Strengthening families. Rebuilding futures.",
    mission: "Find resources for your family, work and community life.",
    programs: "Programs",
    support: "Support",
    legal: "Legal",
    terms: "Terms",
    privacy: "Privacy",
    refunds: "Refunds",
    donorProtection: "Donor protection",
    account: "Account",
    signup: "Sign up",
    rights: "All rights reserved.",
    madeIn: "Made in Canada, for Canadian fathers.",
    confidential: "See our privacy policy for how your information is used.",
  },
  pg: {
    fathers: {
      kicker: "REVERS Fathers",
      title: "Built around one person: the father.",
      sub: "Support, children, community, fundraising, housing, employment and mentorship — every program exists to help a father move forward and stay present in his children's lives.",
      points: ["Confidential one-on-one support", "Father & children programs", "Approved-need fundraising", "Housing, employment and mentorship paths"],
      cta: "Get Help",
    },
    howWeHelp: {
      kicker: "How We Help",
      title: "One door. Every kind of help.",
      sub: "You don't need to know which program fits. Tell us what's happening — we connect you to the right support, fast and confidentially.",
      points: ["DPJ and family-system navigation", "Food, essentials and emergency help", "Legal-resource referrals", "Work, housing and community connection"],
      cta: "Start a Confidential Conversation",
    },
    community: {
      kicker: "Community",
      title: "Fathers were never meant to do this alone.",
      sub: "Suppers, park days, support groups and father-child activities — real places to belong, in your city.",
      points: ["Father & kids days", "Fathers supporting fathers groups", "Cooking and sports activities", "Long-term mentorship"],
      cta: "Join the Community",
    },
    events: {
      kicker: "Events",
      title: "Show up. Bring the kids.",
      sub: "Regular gatherings across Canada — from fathers' suppers to hockey outings and employment workshops.",
      points: ["Father & Kids Days", "Weekend activities with children", "Employment and housing workshops", "Separated-father support circles"],
      cta: "See Upcoming Events",
    },
    housing: {
      kicker: "REVERS Housing Initiative",
      title: "A stable home can change everything.",
      sub: "We're exploring long-term housing so fathers rebuilding their lives can keep their children close. Concept-stage — no land, units or financing confirmed.",
      points: ["Designed around father-child visitation", "Stability-first, dignity-first", "Partner and government discussions underway", "Interest registry opening soon"],
      cta: "Discover the Vision",
    },
    ventures: {
      kicker: "Employment & Ventures",
      title: "Work is dignity. Let's get you back to it.",
      sub: "CV support, training, certifications, partner employers — and real support for father-led ventures.",
      points: ["CV, interview and job-search support", "Training and certifications", "Entrepreneurship and micro-business", "Partner employers who get it"],
      cta: "Explore Opportunities",
    },
    humanitarian: {
      kicker: "REVERS Humanitarian — Cuba Aid",
      title: "Real goods. Real compliance. Real help.",
      sub: "A separate REVERS program: clothing, food-support items, hygiene, approved medical and school supplies, and animal-rescue goods. Non-monetary donations only — every shipment passes compliance review.",
      points: ["Non-monetary donations accepted", "Compliance-first shipping reviews", "Animal rescue supply support", "Separate from father case management"],
      cta: "Donate Goods",
    },
    involved: {
      kicker: "Get Involved",
      title: "This mission needs you.",
      sub: "Volunteer, partner, mentor or donate — every hour and every dollar moves a father forward.",
      points: ["Volunteer at events and drives", "Partner as an employer or business", "Mentor a father long-term", "Share a father's story"],
      cta: "Join the Mission",
    },
  },
};

const fr: typeof en = {
  nav: {
    fathers: "Pères",
    howWeHelp: "Comment nous aidons",
    fundraising: "Collectes de fonds",
    community: "Communauté",
    events: "Événements",
    housing: "Logement",
    ventures: "Emploi & Entreprises",
    humanitarian: "Aide humanitaire",
    getInvolved: "S'impliquer",
    getHelp: "Obtenir de l'aide",
    startFundraiser: "Démarrer une collecte",
    login: "Connexion",
    dashboard: "Tableau de bord",
    logout: "Déconnexion",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
  },
  hero: {
    kicker: "Un organisme national pour les pères",
    line1: "Soutenir les pères.",
    line2: "Renforcer les familles.",
    line3: "Reconstruire l'avenir.",
    sub: "Accompagner les pères dans les chapitres difficiles de la vie — des défis familiaux aux besoins des enfants, en passant par le logement, l'emploi, la communauté, les collectes de fonds et un nouveau départ.",
    ctaHelp: "Obtenir de l'aide",
    ctaFund: "Démarrer une collecte",
    ctaHow: "Voir comment nous aidons",
    trust: "Soutien confidentiel • Plateforme sécurisée • Conçu pour les pères du Canada",
    stat1: "pères accompagnés",
    stat2: "amassés pour des pères et leurs enfants",
    stat3: "communautés au Canada",
  },
  needs: {
    title: "De quoi avez-vous besoin aujourd'hui?",
    sub: "Chaque situation de père est différente. Commencez là où ça fait le plus mal — on marche avec vous à partir de là.",
    items: {
      dpj: { label: "DPJ & soutien familial", desc: "Naviguer le système de protection de la jeunesse avec dignité." },
      legal: { label: "Garde & frais juridiques", desc: "Rester présent dans la vie de vos enfants." },
      food: { label: "Alimentation & essentiels", desc: "L'épicerie et la base quand l'argent manque." },
      medical: { label: "Besoins médicaux des enfants", desc: "Soins, équipement et déplacements pour traitements." },
      sports: { label: "Sports & activités", desc: "Garder votre enfant actif, connecté et inclus." },
      school: { label: "École & uniformes", desc: "Fournitures, uniformes et une rentrée confiante." },
      housing: { label: "Stabilité résidentielle", desc: "Un foyer sûr où vos enfants peuvent venir — et rester." },
      transport: { label: "Transport", desc: "Une voiture fiable, c'est voir vos enfants." },
      employment: { label: "Emploi", desc: "Le travail, la formation et un chemin vers l'avant." },
      emergency: { label: "Collecte d'urgence", desc: "Quand tout basse vite, la communauté répond." },
      activities: { label: "Activités père-enfant", desc: "Des moments qui reconstruisent le lien." },
      community: { label: "Soutien communautaire", desc: "Des pères qui soutiennent des pères, près de chez vous." },
    },
  },
  rails: {
    now: { title: "Des pères ont besoin d'aide maintenant", sub: "De vrais pères, de vraies histoires — vérifiées et actives aujourd'hui." },
    urgent: { title: "Urgent", sub: "Des situations qui ne peuvent pas attendre." },
    trending: { title: "Histoires de pères en tendance", sub: "Les collectes derrière lesquelles les Canadiens se rallient cette semaine." },
    recent: { title: "Récemment lancées", sub: "De nouvelles histoires de pères partout au pays." },
    viewAll: "Tout voir",
  },
  path: {
    kicker: "Le parcours d'un père",
    title: "Du chapitre le plus dur au prochain.",
    sub: "Personne ne devrait traverser le pire jour de sa vie seul. Voici comment REVERS marche aux côtés d'un père.",
    steps: [
      { title: "Quelque chose arrive", text: "Une séparation. Une perte d'emploi. Un diagnostic. Une lettre de la DPJ. La vie change vite." },
      { title: "Il demande de l'aide", text: "Une conversation confidentielle. Sans jugement, sans paperasse inutile. Une vraie personne répond." },
      { title: "REVERS le connecte", text: "Au bon programme — ressources juridiques, alimentation, logement, emploi, collecte de fonds." },
      { title: "Un plan est créé", text: "Des étapes concrètes, un intervenant et des objectifs clairs, pensés pour ses enfants." },
      { title: "La communauté s'engage", text: "Donateurs, mentors, autres pères et partenaires locaux portent le poids avec lui." },
      { title: "Il avance", text: "Stable, présent et debout par lui-même — pour ses enfants, et pour lui." },
    ],
  },
  communitySec: {
    kicker: "Expériences père-enfant",
    title: "Plus qu'un soutien. Un lieu d'appartenance pour les pères.",
    sub: "Journées au parc, soupers de pères, ateliers de cuisine, journées sportives, sorties, groupes de soutien et mentorat — parce qu'on reconstruit ensemble.",
    cta: "Explorer les activités communautaires",
    tags: ["Journées au parc", "Soupers de pères", "Ateliers de cuisine", "Journées sportives", "Sorties père-enfant", "Groupes de soutien", "Mentorat", "Rencontres communautaires"],
  },
  housing: {
    kicker: "Initiative de logement REVERS",
    title: "Un foyer stable peut tout changer.",
    copy: "REVERS CANADA explore des initiatives de logement à long terme pour aider les pères à rebâtir leur stabilité et à rester présents dans la vie de leurs enfants.",
    disclaimer: "Initiative au stade conceptuel. Aucun terrain, nombre d'unités, financement ou participation gouvernementale n'est confirmé.",
    cta: "Découvrir la vision logement",
  },
  ventures: {
    kicker: "Emploi & Entreprises",
    title: "Un nouveau chapitre commence par une opportunité.",
    sub: "Le travail, c'est la dignité. On aide les pères à y retourner — ou à bâtir quelque chose à eux.",
    items: ["Aide au CV et aux entrevues", "Coaching de recherche d'emploi", "Développement des compétences", "Programmes de formation", "Entrepreneuriat", "Mentorat", "Certifications", "Employeurs partenaires", "Entreprises dirigées par des pères"],
    cta: "Explorer Emploi & Entreprises",
  },
  hum: {
    kicker: "REVERS Humanitaire",
    title: "Aide humanitaire pour Cuba",
    sub: "Un programme REVERS distinct qui collecte des biens réels — pas d'argent — pour des familles à Cuba, livrés par des canaux humanitaires conformes.",
    badge: "Dons non monétaires acceptés",
    goods: ["Vêtements", "Denrées de soutien", "Produits d'hygiène", "Fournitures médicales approuvées", "Fournitures scolaires", "Articles pour enfants"],
    note: "Chaque envoi passe une revue de conformité couvrant contrôles à l'exportation, permis et vérification des destinataires.",
    ctaDonate: "Donner des biens",
    ctaNeeds: "Voir les besoins actuels",
  },
  animal: {
    kicker: "Soutien aux refuges animaliers",
    title: "Parce que la compassion les inclut aussi.",
    copy: "Notre programme humanitaire collecte aussi nourriture pour animaux, couvertures, cages, laisses, fournitures vétérinaires et articles d'accueil pour nos partenaires de sauvetage animal.",
    items: ["Nourriture pour animaux", "Couvertures", "Cages et transporteurs", "Laisses et colliers", "Fournitures vétérinaires", "Articles pour familles d'accueil"],
    cta: "Soutenir le sauvetage animal",
  },
  involved: {
    kicker: "S'impliquer",
    title: "Tenez derrière un père.",
    sub: "Votre temps, vos compétences, votre entreprise ou votre voix — il y a une façon pour chacun d'aider un père à avancer.",
    cards: [
      { title: "Bénévolat", text: "Événements, collectes, mentorat et journées communautaires." },
      { title: "Devenir partenaire", text: "Employeurs, épiceries, garages, cliniques — offrez une aide concrète." },
      { title: "Mentorer un père", text: "Marchez aux côtés d'un homme qui rebâtit sa vie." },
    ],
    cta: "S'impliquer",
  },
  trust: {
    kicker: "Confiance & sécurité",
    title: "Conçu pour protéger les pères, les donateurs et les enfants.",
    sub: "Chaque collecte est vérifiée. Les dons sont chiffrés. Les informations confidentielles des dossiers ne quittent jamais REVERS.",
    points: ["Organisateurs vérifiés", "Dons chiffrés", "Soutien aux remboursements", "Propriété canadienne", "Détection de fraude", "Données de dossiers confidentielles"],
    cta: "Découvrir nos mesures de protection",
  },
  final: {
    title: "Chaque père mérite un prochain chapitre.",
    sub: "Que vous ayez besoin d'aide ou que vous vouliez en donner — tout commence ici.",
    ctaHelp: "Obtenir de l'aide aujourd'hui",
    ctaFund: "Démarrer une collecte",
  },
  card: {
    raised: "amassés",
    of: "sur",
    donations: "dons",
    critical: "Critique",
    urgent: "Urgent",
    share: "Partager",
    save: "Garder",
    saved: "Gardé",
    linkCopied: "Lien copié — merci de partager.",
    organizer: "Organisateur",
  },
  footer: {
    tagline: "Soutenir les pères. Renforcer les familles. Reconstruire l'avenir.",
    mission: "Trouvez des ressources pour votre famille, votre emploi et votre vie communautaire.",
    programs: "Programmes",
    support: "Soutien",
    legal: "Légal",
    terms: "Conditions",
    privacy: "Confidentialité",
    refunds: "Remboursements",
    donorProtection: "Protection des donateurs",
    account: "Compte",
    signup: "S'inscrire",
    rights: "Tous droits réservés.",
    madeIn: "Conçu au Canada, pour les pères canadiens.",
    confidential: "Consultez notre politique pour savoir comment vos renseignements sont utilisés.",
  },
  pg: {
    fathers: {
      kicker: "Pères REVERS",
      title: "Bâti autour d'une seule personne : le père.",
      sub: "Soutien, enfants, communauté, collectes, logement, emploi et mentorat — chaque programme existe pour aider un père à avancer et à rester présent dans la vie de ses enfants.",
      points: ["Soutien confidentiel individuel", "Programmes père-enfants", "Collectes pour besoins approuvés", "Parcours logement, emploi et mentorat"],
      cta: "Obtenir de l'aide",
    },
    howWeHelp: {
      kicker: "Comment nous aidons",
      title: "Une seule porte. Toutes les formes d'aide.",
      sub: "Pas besoin de savoir quel programme vous convient. Dites-nous ce qui se passe — on vous connecte au bon soutien, rapidement et en confiance.",
      points: ["Navigation DPJ et système familial", "Alimentation, essentiels et aide d'urgence", "Références vers des ressources juridiques", "Connexion travail, logement et communauté"],
      cta: "Démarrer une conversation confidentielle",
    },
    community: {
      kicker: "Communauté",
      title: "Les pères n'ont jamais été faits pour y arriver seuls.",
      sub: "Soupers, journées au parc, groupes de soutien et activités père-enfant — de vrais lieux d'appartenance, dans votre ville.",
      points: ["Journées père-enfants", "Groupes de pères solidaires", "Activités cuisine et sports", "Mentorat à long terme"],
      cta: "Rejoindre la communauté",
    },
    events: {
      kicker: "Événements",
      title: "Présentez-vous. Amenez les enfants.",
      sub: "Des rassemblements réguliers partout au Canada — des soupers de pères aux sorties de hockey et ateliers d'emploi.",
      points: ["Journées père-enfants", "Activités de fin de semaine avec les enfants", "Ateliers emploi et logement", "Cercles de soutien pour pères séparés"],
      cta: "Voir les événements à venir",
    },
    housing: {
      kicker: "Initiative de logement REVERS",
      title: "Un foyer stable peut tout changer.",
      sub: "Nous explorons le logement à long terme pour que les pères qui rebâtissent leur vie gardent leurs enfants près d'eux. Stade conceptuel — aucun terrain, unité ou financement confirmé.",
      points: ["Pensé pour les visites père-enfant", "Stabilité d'abord, dignité d'abord", "Discussions avec partenaires et gouvernements", "Registre d'intérêt à venir"],
      cta: "Découvrir la vision",
    },
    ventures: {
      kicker: "Emploi & Entreprises",
      title: "Le travail, c'est la dignité. Retournons-y.",
      sub: "Aide au CV, formation, certifications, employeurs partenaires — et un vrai soutien aux entreprises de pères.",
      points: ["Aide au CV, aux entrevues et à la recherche d'emploi", "Formation et certifications", "Entrepreneuriat et micro-entreprise", "Employeurs partenaires qui comprennent"],
      cta: "Explorer les opportunités",
    },
    humanitarian: {
      kicker: "REVERS Humanitaire — Aide à Cuba",
      title: "Des biens réels. Une vraie conformité. Une vraie aide.",
      sub: "Un programme REVERS distinct : vêtements, denrées, hygiène, fournitures médicales approuvées et scolaires, et biens pour refuges animaliers. Dons non monétaires seulement — chaque envoi passe une revue de conformité.",
      points: ["Dons non monétaires acceptés", "Revues de conformité avant expédition", "Soutien aux refuges animaliers", "Distinct de la gestion des dossiers de pères"],
      cta: "Donner des biens",
    },
    involved: {
      kicker: "S'impliquer",
      title: "Cette mission a besoin de vous.",
      sub: "Bénévolat, partenariat, mentorat ou don — chaque heure et chaque dollar fait avancer un père.",
      points: ["Bénévolat aux événements et collectes", "Partenariat comme employeur ou commerce", "Mentorat à long terme d'un père", "Partagez l'histoire d'un père"],
      cta: "Rejoindre la mission",
    },
  },
};

// Spanish: essentials only (Matt's order of 2026-12-06: offer the choice, translate the essential).
const es = {
  card: {
    raised: "recaudado", of: "de", donations: "donaciones", critical: "Crítico", urgent: "Urgente",
    share: "Compartir", save: "Guardar", saved: "Guardado", linkCopied: "Enlace copiado. Gracias por compartirlo.", organizer: "Organizador",
  },
  nav: {
    fathers: "Padres",
    howWeHelp: "Cómo ayudamos",
    fundraising: "Colectas",
    community: "Comunidad",
    events: "Eventos",
    housing: "Vivienda",
    ventures: "Empleo y proyectos",
    humanitarian: "Ayuda humanitaria",
    getInvolved: "Participar",
    getHelp: "Pedir ayuda",
    startFundraiser: "Crear una colecta",
    login: "Iniciar sesión",
    dashboard: "Mi panel",
    logout: "Cerrar sesión",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
  },
  footer: {
    tagline: "Apoyo para los padres y sus familias.",
    mission: "Encuentre recursos para su familia, el trabajo y la vida en comunidad.",
    madeIn: "Para los padres de Canadá.",
    confidential: "Consulte nuestra política de privacidad para conocer el uso de sus datos.",
    programs: "Programas",
    support: "Apoyo",
    legal: "Legal",
    terms: "Condiciones",
    privacy: "Privacidad",
    refunds: "Reembolsos",
    donorProtection: "Protección de donantes",
    account: "Cuenta",
    signup: "Registrarse",
    rights: "Todos los derechos reservados.",
  },
};

const DICTS: Record<Lang, typeof en> = { en, fr };

type Dict = typeof en;

function resolve(dict: Dict, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[key];
    return undefined;
  }, dict);
}

interface I18n {
  /** Content language of fully translated pages: Spanish falls back to English. */
  lang: Lang;
  /** Language chosen by the visitor (fr, en or es). */
  uiLang: UiLang;
  setLang: (l: UiLang) => void;
  t: (path: string) => string;
  raw: Dict;
}

const I18nContext = createContext<I18n>({
  lang: "fr",
  uiLang: "fr",
  setLang: () => {},
  t: (p) => p,
  raw: fr,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [uiLang, setLangState] = useState<UiLang>("fr");
  const lang: Lang = uiLang === "es" ? "en" : uiLang;

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("revers-lang");
      if (stored === "en" || stored === "fr" || stored === "es") setLangState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = uiLang;
  }, [uiLang]);

  const setLang = (l: UiLang) => {
    setLangState(l);
    try {
      window.localStorage.setItem("revers-lang", l);
    } catch {
      /* ignore */
    }
  };

  const t = (path: string): string => {
    const v =
      (uiLang === "es" ? resolve(es as unknown as Dict, path) : undefined) ??
      resolve(DICTS[lang], path) ??
      resolve(en, path);
    return typeof v === "string" ? v : path;
  };

  return (
    <I18nContext.Provider value={{ lang, uiLang, setLang, t, raw: DICTS[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
