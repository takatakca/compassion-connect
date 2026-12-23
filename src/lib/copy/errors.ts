// Server functions answer with fixed English messages. This table shows them in the
// visitor's language; the server text and logic are unchanged, and a message that is
// not listed (for example one coming from the sign-in provider) is shown as received.
import type { UiLang } from "@/lib/i18n";

type Pair = { fr: string; es: string };

export const ERROR_COPY: Record<string, Pair> = {
  Unauthorized: { fr: "Connectez-vous pour continuer.", es: "Inicie sesión para continuar." },
  "Not configured": { fr: "Ce service n'est pas disponible pour le moment.", es: "Este servicio no está disponible por el momento." },
  "Server not configured": { fr: "Ce service n'est pas disponible pour le moment.", es: "Este servicio no está disponible por el momento." },
  "Server not configured.": { fr: "Ce service n'est pas disponible pour le moment.", es: "Este servicio no está disponible por el momento." },
  "Database unavailable": { fr: "Le service est temporairement indisponible. Réessayez plus tard.", es: "El servicio no está disponible temporalmente. Inténtelo más tarde." },
  "Auth not configured.": { fr: "La connexion n'est pas disponible pour le moment.", es: "El inicio de sesión no está disponible por el momento." },
  "Captcha verification failed.": { fr: "La vérification de sécurité a échoué. Réessayez.", es: "La verificación de seguridad falló. Inténtelo de nuevo." },
  "Invalid request.": { fr: "Demande non valide.", es: "Solicitud no válida." },
  "Invalid amount.": { fr: "Montant non valide.", es: "Importe no válido." },
  "Invalid email address": { fr: "Adresse courriel non valide.", es: "Correo electrónico no válido." },
  "Not found": { fr: "Introuvable.", es: "No encontrado." },
  Forbidden: { fr: "Vous n'avez pas accès à cette action.", es: "No tiene acceso a esta acción." },
  "Already submitted": { fr: "Déjà soumis.", es: "Ya enviado." },
  "Account suspended. Contact support.": { fr: "Compte suspendu. Communiquez avec nous.", es: "Cuenta suspendida. Póngase en contacto con nosotros." },
  // Rate limits
  "Too many requests. Please try again later.": { fr: "Trop de demandes. Réessayez plus tard.", es: "Demasiadas solicitudes. Inténtelo más tarde." },
  "Too many attempts. Please try again later.": { fr: "Trop de tentatives. Réessayez plus tard.", es: "Demasiados intentos. Inténtelo más tarde." },
  "Too many signup attempts. Please wait and try again.": { fr: "Trop de tentatives d'inscription. Attendez un peu et réessayez.", es: "Demasiados intentos de registro. Espere un poco e inténtelo de nuevo." },
  "Too many code requests for this email. Wait a few minutes.": { fr: "Trop de demandes de code pour ce courriel. Attendez quelques minutes.", es: "Demasiadas solicitudes de código para este correo. Espere unos minutos." },
  "Too many code requests for this phone. Wait a few minutes.": { fr: "Trop de demandes de code pour ce téléphone. Attendez quelques minutes.", es: "Demasiadas solicitudes de código para este teléfono. Espere unos minutos." },
  "Too many SMS requests. Please try again later.": { fr: "Trop de demandes de texto. Réessayez plus tard.", es: "Demasiadas solicitudes de SMS. Inténtelo más tarde." },
  "Too many withdrawal attempts. Please wait.": { fr: "Trop de demandes de retrait. Veuillez patienter.", es: "Demasiadas solicitudes de retiro. Espere, por favor." },
  "Too many reports. Please wait before submitting again.": { fr: "Trop de signalements. Attendez avant d'en envoyer un autre.", es: "Demasiados reportes. Espere antes de enviar otro." },
  // Fundraiser creation and review
  "Title must contain at least 10 meaningful characters": { fr: "Le titre doit compter au moins 10 caractères.", es: "El título debe tener al menos 10 caracteres." },
  "Please select a category": { fr: "Choisissez une catégorie.", es: "Elija una categoría." },
  "Goal must be 100 to 10,000,000 CAD in cents": { fr: "L'objectif doit se situer entre 100 $ et 10 000 000 $ CA, au cent près.", es: "La meta debe estar entre 100 y 10 000 000 CAD, con centavos exactos." },
  "City is required": { fr: "La ville est obligatoire.", es: "La ciudad es obligatoria." },
  "Choose a valid Canadian province or territory": { fr: "Choisissez une province ou un territoire canadien valide.", es: "Elija una provincia o territorio canadiense válido." },
  "Organizer name is required": { fr: "Le nom de l'organisateur est obligatoire.", es: "El nombre del organizador es obligatorio." },
  "A valid organizer email is required": { fr: "Un courriel valide de l'organisateur est obligatoire.", es: "Se necesita un correo electrónico válido del organizador." },
  "Please provide at least 20 characters describing your fundraiser": { fr: "Décrivez votre collecte en au moins 20 caractères.", es: "Describa su colecta con al menos 20 caracteres." },
  "Unable to save fundraiser": { fr: "Impossible d'enregistrer la collecte.", es: "No se pudo guardar la colecta." },
  "Unable to load fundraiser": { fr: "Impossible de charger la collecte.", es: "No se pudo cargar la colecta." },
  "Unable to load campaigns": { fr: "Impossible de charger les collectes.", es: "No se pudieron cargar las colectas." },
  "Unable to submit fundraiser; verify the database migration and retry": { fr: "Impossible de soumettre la collecte pour le moment. Réessayez plus tard.", es: "No se pudo enviar la colecta por el momento. Inténtelo más tarde." },
  "Draft changed before it could be saved": { fr: "Le brouillon a changé avant l'enregistrement. Rechargez la page.", es: "El borrador cambió antes de guardarse. Recargue la página." },
  "Campaign is no longer a draft": { fr: "Cette collecte n'est plus un brouillon.", es: "Esta colecta ya no es un borrador." },
  "Campaign not found or not owned by you": { fr: "Collecte introuvable, ou elle ne vous appartient pas.", es: "Colecta no encontrada, o no le pertenece." },
  "Fundraiser not found or not owned by you": { fr: "Collecte introuvable, ou elle ne vous appartient pas.", es: "Colecta no encontrada, o no le pertenece." },
  "Fundraiser not found": { fr: "Collecte introuvable.", es: "Colecta no encontrada." },
  "Campaign not found.": { fr: "Collecte introuvable.", es: "Colecta no encontrada." },
  "Not your campaign.": { fr: "Cette collecte ne vous appartient pas.", es: "Esta colecta no le pertenece." },
  "Fundraiser cannot be edited in its current state": { fr: "Cette collecte ne peut pas être modifiée dans son état actuel.", es: "Esta colecta no se puede editar en su estado actual." },
  "Truthfulness consent required": { fr: "La déclaration de véracité est obligatoire.", es: "La declaración de veracidad es obligatoria." },
  "Truthfulness consent is required": { fr: "La déclaration de véracité est obligatoire.", es: "La declaración de veracidad es obligatoria." },
  "Beneficiary permission required": { fr: "La permission du bénéficiaire est obligatoire.", es: "El permiso del beneficiario es obligatorio." },
  "Beneficiary permission is required": { fr: "La permission du bénéficiaire est obligatoire.", es: "El permiso del beneficiario es obligatorio." },
  "Verification agreement required": { fr: "L'accord de vérification est obligatoire.", es: "El acuerdo de verificación es obligatorio." },
  "Verification consent is required": { fr: "L'accord de vérification est obligatoire.", es: "El acuerdo de verificación es obligatorio." },
  "Terms agreement required": { fr: "L'acceptation des conditions est obligatoire.", es: "La aceptación de las condiciones es obligatoria." },
  "Terms consent is required": { fr: "L'acceptation des conditions est obligatoire.", es: "La aceptación de las condiciones es obligatoria." },
  "Only pending fundraisers can renew consents": { fr: "Seules les collectes en attente peuvent renouveler leurs consentements.", es: "Solo las colectas pendientes pueden renovar sus consentimientos." },
  "Unable to record consent on this fundraiser": { fr: "Impossible d'enregistrer le consentement pour cette collecte.", es: "No se pudo registrar el consentimiento de esta colecta." },
  "Unable to load consent status": { fr: "Impossible de charger l'état des consentements.", es: "No se pudo cargar el estado de los consentimientos." },
  "Image must be 8MB or less.": { fr: "L'image doit peser 8 Mo ou moins.", es: "La imagen debe pesar 8 MB o menos." },
  "Unsupported file type. Use JPG, PNG, or WebP.": { fr: "Type de fichier non accepté. Utilisez JPG, PNG ou WebP.", es: "Tipo de archivo no admitido. Use JPG, PNG o WebP." },
  "Storage not available in preview mode": { fr: "Le téléversement n'est pas disponible en mode aperçu.", es: "La subida no está disponible en modo de vista previa." },
  // Donations and refunds
  "This fundraiser is currently under review and cannot accept donations.": { fr: "Cette collecte est en cours de révision et ne peut pas recevoir de dons.", es: "Esta colecta está en revisión y no puede recibir donaciones." },
  "This fundraiser is temporarily unavailable.": { fr: "Cette collecte est temporairement indisponible.", es: "Esta colecta no está disponible temporalmente." },
  "This fundraiser is not accepting donations.": { fr: "Cette collecte n'accepte pas de dons.", es: "Esta colecta no acepta donaciones." },
  "Payments are not configured. Set STRIPE_SECRET_KEY on the server.": { fr: "Les paiements ne sont pas disponibles pour le moment.", es: "Los pagos no están disponibles por el momento." },
  "Stripe is not configured": { fr: "Les paiements ne sont pas disponibles pour le moment.", es: "Los pagos no están disponibles por el momento." },
  "Database is not configured on the server (SUPABASE_SERVICE_ROLE_KEY).": { fr: "Le service est temporairement indisponible. Réessayez plus tard.", es: "El servicio no está disponible temporalmente. Inténtelo más tarde." },
  "Donation not found": { fr: "Don introuvable.", es: "Donación no encontrada." },
  "Refunds can only be requested for a completed donation.": { fr: "Un remboursement ne peut être demandé que pour un don complété.", es: "Solo se puede pedir un reembolso de una donación completada." },
  "A refund request is already open for this donation": { fr: "Une demande de remboursement est déjà ouverte pour ce don.", es: "Ya hay una solicitud de reembolso abierta para esta donación." },
  "Only the donating account can request a refund. For guest donations, contact support.": { fr: "Seul le compte qui a fait le don peut demander un remboursement. Pour un don sans compte, communiquez avec nous.", es: "Solo la cuenta que hizo la donación puede pedir un reembolso. Para donaciones sin cuenta, póngase en contacto con nosotros." },
  // Withdrawals
  "Identity verification required before withdrawal.": { fr: "La vérification d'identité est exigée avant un retrait.", es: "Se exige la verificación de identidad antes de un retiro." },
  "Payout verification required before withdrawal.": { fr: "La vérification du versement est exigée avant un retrait.", es: "Se exige la verificación del pago antes de un retiro." },
  "Withdrawals locked pending risk review.": { fr: "Retraits bloqués en attendant une révision.", es: "Retiros bloqueados a la espera de una revisión." },
  "Withdrawals are blocked while a refund request is open.": { fr: "Les retraits sont bloqués tant qu'une demande de remboursement est ouverte.", es: "Los retiros están bloqueados mientras haya una solicitud de reembolso abierta." },
  "Withdrawals are blocked pending refund reconciliation.": { fr: "Les retraits sont bloqués en attendant le rapprochement d'un remboursement.", es: "Los retiros están bloqueados a la espera de conciliar un reembolso." },
  "Withdrawal flagged for manual review. You will be contacted.": { fr: "Retrait soumis à une révision manuelle. Nous communiquerons avec vous.", es: "Retiro enviado a revisión manual. Nos pondremos en contacto con usted." },
  "Withdrawal cannot be reserved. Check available funds, verification and unresolved refunds.": { fr: "Le retrait ne peut pas être réservé. Vérifiez les fonds disponibles, votre vérification et les remboursements en cours.", es: "No se puede reservar el retiro. Revise los fondos disponibles, su verificación y los reembolsos pendientes." },
  "Open risk review on your account.": { fr: "Une révision est en cours pour votre compte.", es: "Hay una revisión en curso en su cuenta." },
  "Open risk review on this campaign.": { fr: "Une révision est en cours pour cette collecte.", es: "Hay una revisión en curso en esta colecta." },
  "Campaign is suspended.": { fr: "Cette collecte est suspendue.", es: "Esta colecta está suspendida." },
  "Campaign has unresolved reports under review.": { fr: "Cette collecte a des signalements en cours de révision.", es: "Esta colecta tiene reportes en revisión." },
};

function currentLang(): UiLang {
  const l = typeof document !== "undefined" ? document.documentElement.lang : "en";
  return l === "fr" || l === "es" ? l : "en";
}

/** Show a known server message in the visitor's language; pass anything else through. */
export function localizeError(message: unknown, lang: UiLang = currentLang()): string {
  const text = typeof message === "string" ? message : "";
  if (lang === "en") return text;
  return ERROR_COPY[text]?.[lang] ?? text;
}
