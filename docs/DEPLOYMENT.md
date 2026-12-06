# REVERS CANADA — déploiement vérifiable

> **2026-12-05 (Taktak) : la cible est désormais Coolify + PostgreSQL auto-hébergé, voir `docs/COOLIFY.md`.** La voie SSH/cPanel ci-dessous reste désactivée et n'est plus la cible.

Source : `main` de `takatakca/compassion-connect`. Version de déploiement : Node.js SSR via TanStack Start + Nitro, `vite.config.ts`.

## CI/CD effectivement présent
Fichier : `.github/workflows/revers-node.yml` (push main / workflow_dispatch).
Le job `build` lance `bun install --frozen-lockfile`, `bun run typecheck`, `bun run build`, valide `.output/server/index.mjs` et publie un artefact caché `.output` (option `include-hidden-files: true`).
Le job `deploy` dépend du build et ne fonctionne que si `REVERS_ENABLE_AUTO_DEPLOY=true`. Il envoie le bundle via SSH/rsync vers l'application Node préexistante, crée `tmp/restart.txt`, puis vérifie la réponse HTTPS.

## Variables de pipeline
Repository Variables : `REVERS_ENABLE_AUTO_DEPLOY`, `REVERS_PRODUCTION_SSH_PORT`, `REVERS_PRODUCTION_APP_ROOT`, `REVERS_PRODUCTION_URL`, `REVERS_VITE_SUPABASE_URL`, `REVERS_VITE_SUPABASE_ANON_KEY`, `REVERS_VITE_TURNSTILE_SITE_KEY`.
Repository Secrets : `REVERS_PRODUCTION_HOST`, `REVERS_PRODUCTION_USER`, `REVERS_PRODUCTION_SSH_PRIVATE_KEY`, `REVERS_PRODUCTION_KNOWN_HOSTS`.

## Config sur le serveur cible (ne pas mettre ces secrets dans le code)
- Node 20+ recommandé 22, startup `.output/server/index.mjs`, `PORT` fourni par l'hébergeur.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `TURNSTILE_SECRET_KEY`, `APP_URL`, `NODE_ENV=production`.
- Courriels de confirmation : SMTP existant (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`). Resend retiré le 2026-12-05 (règle de la flotte).
- Build frontend : les valeurs `VITE_*` sont injectées dans GitHub **pendant** le build. Ne jamais utiliser un secret comme variable `VITE_`.

## Avant première mise en ligne
1. Confirmer domaine/site et environnement réellement actifs sans copier à l'aveugle les identifiants d'autres projets.
2. Vérifier fingerprint SSH, permission du compte et répertoire de l'application existante.
3. Identifier le **bon** projet Supabase, sauvegarder, appliquer les SQL dans l'ordre approprié et auditer RLS + idempotence.
4. Exécuter un test Stripe **test mode**, webhook signé et retour utilisateur sur une instance sans production financière réelle.
5. Vérifier que l'artefact est exécutable avec le Node de cPanel, les logs, la route d'accueil, `/browse`, `/login`, `/start` et le point Stripe.
6. Activer le pipeline seulement avec un déploiement de test ou un rollback reproductible. Comparer le commit GitHub et l'empreinte de l'application servie.

## Rollback
Conserver le précédent bundle compilé hors du répertoire rsync avant tout basculement; le script initial remplace directement `.output` et ne garantit pas encore de rollback automatique. Ne pas déclarer « production OK » sans preuve.

## Contrôle de démarrage depuis 2026-10-14
Le workflow inclut désormais un test HTTP après compilation Node : lancement de `.output/server/index.mjs` avec `PORT=4173`, requêtes réussies sur `/` et `/browse`, arrêt du processus de test. Un build isolé ne compte plus comme prêt à déployer si ce contrôle échoue.

Scripts SQL à appliquer sur la seule base REVERS après sauvegarde/audit : `donations-privacy-hotfix.sql`, `campaign-privacy-hotfix.sql`, `stripe-event-idempotency-hotfix.sql` et `financial-rls-hotfix.sql`. La simple présence de ces scripts sur GitHub ne modifie pas une base existante.

IMPORTANT : aucun mécanisme Stripe Connect de virement de fonds n'est vérifié. Les administrateurs peuvent approuver ou rejeter les demandes, mais ne peuvent pas déclarer un versement « payé » depuis l'interface actuelle.

## Preuve de compilation validée
- SHA du build testé : `9688547a21705b504e67332cc904609be73c3f6d`.
- URL du job : https://github.com/takatakca/compassion-connect/actions/runs/38615303445
- `typecheck`, `build`, `GET /`, `GET /browse`, artefact : success.
- `deploy` : skipped; impossible de déclarer le site de production à jour sans SSH et contrôle de version en ligne.


## Pipeline à partir du cycle e9170bd (2026-10-14)

- Valeur de build publique additionnelle : `VITE_RELEASE_SHA=${{ github.sha }}`. Elle est incluse dans le serveur compilé et accessible via `GET /api/health` sous la forme `{"status":"ok","revision":"<SHA>"}` sans secrets.
- L'étape GitHub Actions compile d'abord pour générer les routes TanStack typées, effectue ensuite `bun run typecheck` puis `bun run test`, démarre le serveur local et valide le JSON de santé avec `jq`.
- Le déploiement, toujours bloqué si `REVERS_ENABLE_AUTO_DEPLOY != true`, transfère vers `$APP_ROOT/.output.stage.<SHA>`, renomme le bundle actuel en `.output.backup.<GITHUB_RUN_ID>`, active `.output` et touche `tmp/restart.txt`.
- Sur absence de réponse du SHA exact à `$REVERS_PRODUCTION_URL/api/health`, il restaure le bundle précédent s'il existe et échoue explicitement; la copie défaillante reste sous `.output.failed.<GITHUB_RUN_ID>` pour examen. Si aucune ancienne version n'existe, restauration automatique impossible : intervention manuelle.
- Conserver suffisamment d'espace disque pour la version courante, provisoire et sauvegardée. Nettoyer les vieux bundles uniquement après validation humaine. Le test `/api/health` est un contrôle de liveness/version, pas une preuve de services Supabase/Stripe réellement opérationnels.
- Migrations SQL, sur **le bon projet REVERS exclusivement**, après inspection et sauvegarde : `supabase/donations-privacy-hotfix.sql`, `supabase/campaign-privacy-hotfix.sql`, `supabase/stripe-event-idempotency-hotfix.sql`, `supabase/financial-rls-hotfix.sql`, `supabase/withdrawal-reservation.sql`. Tester les grants et l'impossibilité de deux réservations de montant total excessif avant d'autoriser les retraits.
- Preuve CI dernière génération : [workflow 38622312723](https://github.com/takatakca/compassion-connect/actions/runs/38622312723) sur `e9170bd9b47f12ff25e2ee70d10c0859c1a4dc63`, **build success, deploy skipped**.


## Vérification externe de cible — 2026-10-14
L'exploration en lecture seule de Render My Workspace et des projets Supabase connectés n'a trouvé aucune association vérifiée à `takatakca/compassion-connect`; leurs applications actuelles appartiennent à d'autres produits TAKATAK. Ne pas créer un service REVERS en substituant une application existante et ne pas activer `REVERS_ENABLE_AUTO_DEPLOY` avant l'identification des paramètres réels et leur sauvegarde. Le dernier pipeline **38622862591** a réussi sur `fa77c8ea8ad5d2c09b380879308cbfe37767037f`; son job de déploiement est `skipped`.


## Résultat final du dernier cycle
- Dernier SHA applicatif confirmé par CI : `b4dcc3ace3859155bb0bac6124b3584bcb6cd249`, run [38623298207](https://github.com/takatakca/compassion-connect/actions/runs/38623298207) **success**.
- Le script `supabase/withdrawal-reservation.sql` doit être exécuté sur la seule base vérifiée REVERS **après sauvegarde**, avec les autres migrations. Il impose un montant en CAD exact à deux décimales au maximum. L'application bloque volontairement les demandes tant que ce RPC n'existe pas.
- État réel de production : `deploy=skipped`, faute de preuve du serveur/domaine/configuration REVERS. Aucune correspondance certaine trouvée dans les projets Supabase ou les services Render actuellement connectés.


## Audit REVERS préalable et KYC — 2026-10-14
Le fichier `supabase/read-only-predeploy-audit.sql` ne modifie aucune donnée : il produit des indicateurs de permissions RLS, privilèges de colonnes, état du RPC de réservation, doublons des identifiants d'événements Stripe et existence d'index. **Ne le lancer que contre un projet REVERS identifié, sous une connexion autorisée** ; il ne suffit pas de voir un compte TAKATAK partagé.

Les cinq scripts SQL de protection déjà préparés ne sont toujours pas appliqués. Après leur application sur une base correctement sauvegardée, tester la vérification KYC de bout en bout avec comptes utilisateurs réels de test : stockage privé, chemin <utilisateur>/<demande>/<fichier>, téléchargement temporaire de 60 secondes limité au rôle admin, examen puis approbation de demande bloquée sans pièce acceptée.

Le build seul ne prouve pas le respect des permissions Storage/RLS en production. Le pipeline Node SSR et le déploiement SSH à contrôle SHA restent sous le verrou `REVERS_ENABLE_AUTO_DEPLOY`.


## Problème GitHub Actions sans étape exécutée
Le run `38625674805` du SHA `5610a94dcd813d83bd31a0f18ac07656cc4583b0` a échoué dès la provision du job, avant `actions/checkout` et sans `steps`, deux fois. Sa cause réelle est non déterminée ; consulter les annotations GitHub et les quotas/permis runner avant relance. Le dernier CI d'application et de préflight SQL confirmé réussi reste `38625412468` (`2fe5f680`). Ne pas activer le déploiement en contournant les contrôles, et ne pas toucher à la base REVERS tant qu'elle n'est pas identifiée.


## Migration critique supplémentaire : privilèges KYC (15 octobre 2026)
**Sixième** remédiation à exécuter sur la base REVERS sauvegardée : `supabase/kyc-profile-privilege-hotfix.sql`. Elle empêche de modifier par PostgREST `profiles.verified`, `profiles.suspended`, `profiles.fraud_score` et les statuts KYC/justificatifs; seul le service serveur autorisé reste habilité. Les nouvelles restrictions Storage vérifient une demande ouverte et son propriétaire. Ajouter aux validations RLS et aux tests d'intégration la tentative de mise à jour directe `verification_documents.status='approved'` et `verification_requests.status='approved'` : elles doivent échouer.
**CI actuellement bloquée en amont du code** : jobs sans runner ni étapes sur plusieurs commits récents. Consulter les annotations GitHub Actions et les dépenses/limites du propriétaire. Le dernier build confirmé est `38625412468` (SHA `2fe5f680`), avant les corrections de cette session. Ne pas activer `REVERS_ENABLE_AUTO_DEPLOY` sans pipeline vert et cible vérifiée.


## Migration supplémentaire des consentements (2026-10-15)
- `supabase/fundraiser-consent-migration.sql` ajoute `campaigns.legal_consents` (JSON) et `campaigns.legal_consented_at` (horodatage). Aucun droit SELECT client public n'est accordé sur ces champs.
- La soumission d'un brouillon et la régularisation d'une campagne `pending` doivent être contrôlées contre la base **après migration**. Sans les colonnes, les fonctions serveur renvoient une erreur au lieu d'affirmer avoir enregistré les consentements.
- Le site doit montrer quatre consentements distincts ; l'approbation administrative vérifie que l'auteur correspond à l'organisateur. Les collectes historiques ne reçoivent jamais d'acceptation fictive.
- L'activation de la production reste dépendante du bon projet Supabase, des tests Stripe, du rétablissement de GitHub Actions et de la vérification SSH/SHA.


## Contrôles financiers et absence de runner (16 octobre 2026)
La nouvelle version `39a1f2c03fa0ad1bb8117ac381aa51ea768a6bfb` exige que `amount_total` de Stripe corresponde exactement à la somme des métadonnées don+pourboire en cents CAD, et vérifie l'état du PaymentIntent en cas d'événement tardif. Événements à tester en sandbox Stripe : paiement abouti, échec puis réussite, remboursement partiel puis succès tardif, remboursement complet avant Checkout et livraisons répétées.

Le workflow [38949654973](https://github.com/takatakca/compassion-connect/actions/runs/38949654973) s'est terminé en `failure` avant la première étape (`runner_id=0`, zéro étapes) ; son `deploy` fut `skipped`. Il faut examiner l'état des quotas et des runners dans GitHub avant de réexécuter le build; le dépôt n'a **pas** été compilé ni publié à ce SHA. Le verrou `REVERS_ENABLE_AUTO_DEPLOY` reste en place. Ne pas publier sur une infrastructure ni appliquer des SQL à une base non attribuée explicitement à REVERS.


## Propriété de concurrence à valider avant publication
Un événement de session Stripe reçu pendant une opération de remboursement ne doit jamais réinitialiser le statut `refunded` en `succeeded`. Le code applicatif SHA `13aaadd4d4cc5ef558c6450c0fa8d778fa433f1c` remplace les UPSERT financiers par UPDATE conditionnel et INSERT à unicité stricte. Tester réellement les réponses de PostgREST, l'index UNIQUE `stripe_checkout_session_id`, les retries Stripe, les événements simultanés et le contrôle du solde avant d'activer des paiements live. Le run [38950126897](https://github.com/takatakca/compassion-connect/actions/runs/38950126897) s'est terminé en échec, sans preuve d'exécution des tests. Aucune publication effectuée.
