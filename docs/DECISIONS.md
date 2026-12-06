# Décisions techniques — REVERS CANADA

| Date | Décision | Raison |
| --- | --- | --- |
| 2026-10-14 | Préserver le code TanStack Start existant, utiliser Nitro Node SSR. | Conserver les `createServerFn` et le webhook Stripe plutôt que casser l'app en SPA. |
| 2026-10-14 | Autoriser les modifications GitHub sur `main`, sans force-push. | Continuité de l'existant avec le pipeline de construction. |
| 2026-10-14 | Déploiement prod seulement si `REVERS_ENABLE_AUTO_DEPLOY=true` et secrets vérifiés. | Aucun hébergement live REVERS n'est prouvé. |
| 2026-10-14 | Renvoyer seulement des colonnes publiques des campagnes et vérifier l'éditeur côté serveur. | Éviter l'exposition de courriels/téléphones et l'édition des statuts/totaux par client. |
| 2026-10-14 | Versionner les hotfix SQL sans les exécuter tant que le projet Supabase REVERS n'est pas identifié. | Protéger les autres produits TAKATAK et les données. |
| 2026-10-14 | Ne pas traiter des démos, reçus fiscaux ou paiements comme réels sans vérification. | Préserver la confiance des donateurs. |
| 2026-10-14 | REVERS reste une application séparée; l'identité TAKATAK et les événements métadonnées sont intégrés par interfaces explicites. | Cloisonner les dossiers d'aide aux pères et respecter les entitlements. |
| 2026-10-14 | Un orchestrateur externe est requis pour relancer un agent interrompu. | Ni ce prompt ni GitHub Actions ne démarrent seuls une session IA durable. |
| 2026-12-05 | Cible d'hébergement : Coolify (Dockerfile) + PostgreSQL auto-hébergé ; plus MochaHost/cPanel. | Règle de la flotte TAKATAK (Matt) ; MongoDB et WordPress interdits. |
| 2026-12-05 | Courriel par SMTP existant, client sans dépendance ; Resend retiré. | Règle de la flotte : « Resend REFUSÉ ». |
| 2026-12-05 | LIVE seulement : en production, clé Stripe test refusée et événements `livemode=false` ignorés. | Règle de la flotte ; un paiement test ne doit jamais devenir un don. |
| 2026-12-05 | Ne pas régler la facturation GitHub Actions sans oui de Matt ; le build Docker Coolify sert de CI. | Tout achat exige un oui explicite par item. |

## Décisions ouvertes
- Domaine final et identité visuelle publique entre REVEPERE et REVERS CANADA (ne pas changer les redirections Stripe sans vérification).
- Projet Supabase REVERS de production, hébergement MochaHost exact, stratégie de sauvegarde et rollback.
- Mise en production Stripe et statut d'organisme habilité à émettre des reçus fiscaux (ne pas en faire la promesse).

## Décisions de sécurité supplémentaires (2026-10-14)
- Refuser toute requête de remboursement d'un autre donateur; pour les dons invités, prévoir un traitement de support après vérification d'identité.
- Ne marquer un remboursement « processed » qu'avec preuve Stripe d'un remboursement intégral et du bon PaymentIntent.
- Ne pas marquer une demande de retrait « paid » tant que l'intégration bancaire/Stripe Connect n'est pas vérifiée.
- Bloquer les demandes de retrait en présence d'une réconciliation partielle et corriger la double soustraction de dons remboursés.
- Interdire les écritures directes aux tables de retraits et de remboursements via PostgREST; réserver celles-ci aux fonctions serveur authentifiées, dans le cadre de la migration sur le bon projet.


## Décisions du cycle de réservation et publication — 2026-10-14
- Les demandes en attente réservent déjà le montant afin que deux demandes concurrentes ne puissent pas allouer plus que les dons confirmés; le verrouillage s'effectue dans une fonction PostgreSQL service-role-only `reserve_withdrawal`.
- Tant que la migration de réserve n'est pas exécutée sur la base vérifiée, la fonction de demande de retrait retourne une erreur sans créer de demande.
- Un webhook Stripe signé mais tardif ne peut remettre `refunded` à `succeeded`; la page de succès Checkout réconcilie l'état le plus récent du PaymentIntent.
- Les mises en ligne futures doivent présenter la révision Git exacte via `/api/health`, être activées après chargement sur un dossier provisoire et préserver une version de retour arrière; pas de publication présumée réussie sur simple code HTTP 200.


## Décisions du complément webhook
- Un événement `payment_intent.succeeded` portant une donation déjà créée en attente doit déclencher la même confirmation Resend idempotente que Checkout; ne jamais afficher de fausse garantie d'envoi si Resend est désactivé.
- Une demande de remboursement concerne uniquement un don encaissé, sans réouverture possible après traitement; préserver un historique financier vérifiable.
- Ne pas sélectionner par déduction une application Render, un domaine MochaHost ni un projet Supabase d'un autre produit comme production REVERS.


## Précision monétaire validée
- Pour les montants Stripe en cents canadiens, toute somme ayant une fraction de cent est rejetée côté serveur et dans le RPC PostgreSQL de réservation, avant tout enregistrement financier. Une mise en production des retraits reste conditionnée à la migration et à ses tests contre la bonne base.


## Décisions KYC — 2026-10-14
- Les pièces d'identité restent dans un bucket privé. Aucune URL durable ni chemin Storage n'est renvoyé par la liste publique ; un administrateur vérifié obtient, à la demande, un lien temporaire signé valable 60 secondes.
- Le serveur refuse toute pièce hors du dossier exact `user_uuid/verification_request_uuid/filename` et vérifie le fichier dans Storage à l'inscription **et** à l'acceptation.
- L'approbation d'un dossier de vérification est bloquée tant qu'au moins une pièce n'a pas été examinée et approuvée par le rôle admin.
- Ne pas dévoiler le statut de vérification d'une campagne non publiée; éviter toute assertion de sécurité KYC réelle sans tests sur le vrai projet.
- Produire un script d'audit Supabase en lecture seule; toute migration d'une base nécessite une cible prouvée, une sauvegarde et une validation manuelle des risques financiers.


## Décisions de confidentialité et fraude — 15 octobre 2026
- Les contrôles côté interface/API ne suffisent pas : les permissions SQL ne doivent jamais permettre à `authenticated` de déclarer son profil vérifié, changer son score/suspension ou approuver lui-même ses justificatifs KYC.
- Toute décision de vérification reste un traitement serveur admin et les justificatifs doivent être liés à une demande ouverte dont le demandeur est propriétaire.
- La vérification d'une identité gouvernementale n'est pas une preuve de possession d'une adresse courriel; `email_verified` est séparé du statut `verified`.
- Les analyses de score antifraude ne doivent pas être accessibles par des appels serveur anonymes ou sans droits admin.
- L'absence de runner GitHub ne prouve ni une panne du code ni un résultat positif des tests; les états doivent être rapportés exactement.


## Consentements juridiquement traçables (2026-10-15)
- Une collecte n'est pas activable à partir du seul formulaire navigateur ; l'API vérifie les renseignements réellement sauvegardés.
- Les consentements `truthful`, `permission`, `verification`, `terms` sont tous explicitement vrais ; version `revers-fundraiser-2026-10`, organisateur et horodatage sont enregistrés atomiquement avec la soumission.
- Aucune reprise automatique des consentements historiques. Les collectes `pending` existantes utilisent un parcours spécifique de confirmation par leur organisateur.
- Un administrateur ne peut pas approuver une campagne sans preuve complète ; statut et propriétaire sont vérifiés lors de l'écriture.


## Rapprochement des montants et modération (16 octobre 2026)
- Une notification signée Stripe ne suffit pas à prouver que les champs `metadata` concordent avec les fonds : vérifier devise CAD, montant total de Checkout, règlement du PaymentIntent et état le plus récent du `Charge` avant de marquer le don réussi.
- Les événements de remboursement peuvent précéder une notification de succès. Un remboursement partiel doit préserver la réalité d'un paiement encaissé tout en empêchant les retraits tant que le solde n'est pas réconcilié.
- Les modérateurs ne reçoivent pas le JSON des consentements légaux, seulement un indicateur « Recorded » ; absence de consentement interdit le bouton d'approbation et l'API elle-même continue d'imposer le contrôle.
- Un échec GitHub Actions sans runner et sans étape ne doit jamais être présenté comme un build échoué **ou réussi** ; confirmer l'environnement et la CI avant toute publication.


## Protection des dons contre la concurrence (16 octobre 2026)
- Interdire les `upsert` inconditionnels qui peuvent transformer un remboursement intervenu simultanément en don à nouveau réussi.
- Mise à jour de don seulement sous une condition SQL sur statut encore payable et absence de remboursement; insertion nouvelle sous contrainte unique de session.
- Accepter le retry par Stripe sur course perdue plutôt que confirmer prématurément une écriture financière. L'absence de tests d'intégration et de base vérifiée interdit toute déclaration de sécurité financière à 100 %.
