# REVERS CANADA — déploiement vérifiable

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
- Courriels de confirmation facultatifs : `RESEND_API_KEY` et `RESEND_FROM_EMAIL` vérifié.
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
