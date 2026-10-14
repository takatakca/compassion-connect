# AGENT HANDOFF — REVERS CANADA

## Dernier contrôle GitHub Actions — incident de runner (2026-10-14)

- `main` avant cette mise à jour : `5610a94dcd813d83bd31a0f18ac07656cc4583b0`.
- **Dernier pipeline réussi** : [38625412468](https://github.com/takatakca/compassion-connect/actions/runs/38625412468) pour `2fe5f680314f724d6fad87d2df6f3b84fcb1c915`, qui comprend tout le code KYC et `supabase/read-only-predeploy-audit.sql`. Compilation, TypeScript, tests et HTTP OK ; déploiement ignoré.
- **Pipeline ultérieur** : [38625674805](https://github.com/takatakca/compassion-connect/actions/runs/38625674805) sur `5610a94dcd813d83bd31a0f18ac07656cc4583b0`, `failure` sur la tentative 1 et la tentative 2 après une seule relance des jobs échoués. Les jobs ont `steps=[]`, `runner_id=0` et aucun journal décodable (réponse BlobNotFound), ce qui signifie qu'aucune erreur de code ou de compilation n'a pu être observée. La cause (attribution runner, limites de minutes/budget, panne Actions ou configuration) **n'est pas déterminée**.
- **Prochaine action CI** : consulter dans GitHub Actions les annotations de l'exécution échouée et les paramètres/quotas de l'organisation ; relancer uniquement après établissement d'une cause ou restauration du service. Ne pas masquer l'incident par un nouveau commit présenté comme build réussi.
- **Déploiement réel** : toujours NON réalisé. Le job de déploiement du dernier pipeline a été `skipped`. Aucun Supabase identifié comme REVERS, aucune migration appliquée.
- **Instruction de relève** : repartir de `AGENTS.md`, de cette section, puis des tâches P0 ; retrouver le véritable `main` et ne pas réexécuter les scripts sur des bases appartenant à d'autres applications.

---


## Relève prioritaire — protections KYC (14 octobre 2026)

**Dépôt** : `takatakca/compassion-connect` ; branche `main`. **SHA de code au début de cette mise à jour** : `2fe5f680314f724d6fad87d2df6f3b84fcb1c915`. Lire [les commits main](https://github.com/takatakca/compassion-connect/commits/main) pour le SHA final incluant cette documentation. Aucun PR ni issue ouverte au début du cycle.

**Dernière tâche achevée :** consolidation de la vérification d'identité, des liens entre demandes et campagnes, et des justificatifs dans Supabase Storage privé. Les demandes contenant `campaign_id` doivent être liées à une campagne appartenant à l'utilisateur connecté. L'enregistrement d'un document exige un chemin `<user_uuid>/<verification_request_uuid>/<filename>`, un vrai objet Storage avec taille et type compatibles, et un dossier encore révisable. Un endpoint public ne révèle plus les statuts KYC de campagnes non publiées. Les administrateurs peuvent lister, consulter par URL signée de 60 secondes, accepter ou refuser des pièces, avec journal d'audit. L'approbation d'une demande exige au moins une pièce approuvée ; le serveur revérifie la présence, la taille et le MIME au moment de l'approbation de la pièce.

**Fichiers modifiés / créés** : `src/lib/verification.functions.ts`, `src/lib/verification-policy.ts`, `tests/verification-policy.test.ts`, `src/components/AdminVerificationDocuments.tsx`, `src/routes/admin.verifications.tsx`, `supabase/read-only-predeploy-audit.sql`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `PRODUCTION_READINESS.md`.

**Tests et commandes** : GitHub Actions `bun install --frozen-lockfile`, `bun run build`, `bun run typecheck`, `bun run test`, contrôle HTTP du serveur Node `/`, `/browse`, `/api/health` avec SHA. Dernier code KYC vérifié : `1801ad161296d21decaa14148489e91102976227`, [run 38625233998](https://github.com/takatakca/compassion-connect/actions/runs/38625233998), `success`. Le contrôle du script de pré-déploiement est au [run 38625412468](https://github.com/takatakca/compassion-connect/actions/runs/38625412468) ; vérifier son résultat exact et le CI du SHA de documentation après push. Aucun test de KYC avec une vraie base n'a été exécuté.

**Déploiement réel** : **NON effectué / NON vérifié**. Les applications Render et projets Supabase visibles ne montrent aucun environnement attribué de façon certaine à REVERS. Aucun script SQL n'a été exécuté sur une base réelle. Le job SSH est toujours désactivé via `REVERS_ENABLE_AUTO_DEPLOY`. Les fonds, documents réels, comptes KYC et paiements Stripe de production n'ont pas été testés.

**Accès manquants** : référence et sauvegarde du bon projet Supabase REVERS, cible Node et racine d'application vérifiées, domaine HTTPS, clés SSH sécurisées, clés Stripe (test puis production), expéditeur Resend facultatif. Aucun secret dans le dépôt.

**Erreurs / risques connus** : le parcours KYC manque de tests d'intégration Storage/DB avec utilisateurs/admins réels ; approbation de dossier sans pièce validée doit rester impossible ; le stockage sensible réclame une politique de rétention opérationnelle ; cinq hotfix SQL et le RPC de réservation doivent être vérifiés puis appliqués sur la bonne base avant tout versement. Le système de payout réel demeure absent. Ne pas supposer que CI vert signifie production prête.

**Prochaine action exacte** : comparer ce bloc au SHA de `main` et au dernier workflow. Identifier l'environnement REVERS à partir de données d'administration prouvées, sauvegarder la base et exécuter uniquement `supabase/read-only-predeploy-audit.sql` en lecture seule ; inspecter doublons Stripe et permissions ; appliquer et revérifier les cinq migrations sous transaction contrôlée, tester les droits anonymes/organisateur/admin et la consultation KYC privée, tester Stripe en mode test et la réservation concurrente, renseigner les secrets GitHub autorisés, activer le déploiement et comparer le SHA live sur `/api/health`. Ne rien exécuter sur un autre produit TAKATAK.

**Reprise après interruption** : lire `AGENTS.md` et ce bloc en premier. Aucun orchestrateur externe de reprise automatique n'est identifié.

---


## CURRENT VERIFIED HANDOFF — 2026-10-14

**Repository / branch:** `takatakca/compassion-connect` / `main`.

**Last completed task:** Donation, platform-tip and withdrawal values are now constrained to CAD cents in Zod, and `public.reserve_withdrawal` also rejects fractional-cent amounts. The regression test covers invalid precision.

**Last tested application commit:** `b4dcc3ace3859155bb0bac6124b3584bcb6cd249`. **Checks performed:** GitHub Actions run [38623298207](https://github.com/takatakca/compassion-connect/actions/runs/38623298207) succeeded: locked dependencies, Nitro build, TypeScript, payment-state unit tests, Node SSR launch, HTTP GET `/`, `/browse`, `/api/health` with exact SHA, and artifact upload. **deploy job: skipped.** Earlier changes to atomic withdrawal reservation, Stripe event-order handling, verified refund states, and staged deployment with rollback remain in place.

**Files edited in latest task:** `src/lib/donations.functions.ts`, `src/lib/withdrawals.functions.ts`, `src/lib/payment-state.ts`, `tests/payment-state.test.ts`, `supabase/schema.sql`, `supabase/withdrawal-reservation.sql`. Handoff/docs edited in the subsequent documentation commit. Verify the latest documentation SHA via [GitHub main](https://github.com/takatakca/compassion-connect/commits/main).

**Current task/blockers:** Production identification and financial integration validation. The connected Supabase projects listed (TAKATAK STAGING, FESTI ICE, TAKATAK Dashboard, takatak-foodhub, ALKAO) do not prove ownership by REVERS. Current connected Render services also show no `compassion-connect` application. No authorized REVERS cPanel app root, URL, DNS, SSH fingerprints or Stripe runtime configuration have been verified. Do **not** use a different TAKATAK product's infrastructure by assumption.

**Actual deployment status:** Code committed on `main`, CI succeeds, application bundle generated. **No production app deployed or observed**, **no SQL hotfix applied**, **no real Stripe payment or bank payout verified**. Withdrawals intentionally fail closed before `reserve_withdrawal` migration reaches the verified REVERS database. Never claim 100% production-ready based solely on CI.

**Missing access (not the values themselves):** confirmed Supabase REVERS project/reference, backup authorization, verified Node deployment target and SSH key, HTTPS domain, Stripe test/prod credentials and signed webhook, Resend sender (optional). No secrets recorded.

**Next exact action:** after verifying `main` and latest CI, identify the actual REVERS Supabase database and Node hosting from authorized evidence; back up and inspect the database, apply the five security/withdrawal migrations listed in `docs/DEPLOYMENT.md`, verify PostgREST RLS and simultaneous reservations, test Stripe transactions/refunds/emails in test mode, then configure GitHub Actions production variables/secrets, enable guarded deployment and verify that the live health SHA matches the released commit. Do not overwrite unrelated deployments.

**Interruption recovery:** read this section and `AGENTS.md` first. No authorized external agent-restart orchestrator was established.

---


## Mise à jour prioritaire de relève — 2026-10-14
- **Dernier commit applicatif testé et poussé** : `fa77c8ea8ad5d2c09b380879308cbfe37767037f`; vérifier le dernier SHA global avec [`main`](https://github.com/takatakca/compassion-connect/commits/main) puisqu'un commit documentaire peut suivre.
- **Dernière tâche terminée** : le webhook `payment_intent.succeeded` peut confirmer un don préalablement enregistré en `pending` et envoyer le courriel de confirmation idempotent. Les remboursements de dons non réussis sont refusés, et les demandes traitées ne peuvent pas être réouvertes; une trace de métadonnées Stripe contenant des informations donateur a été retirée des journaux.
- **État CI** : [GitHub Actions 38622862591](https://github.com/takatakca/compassion-connect/actions/runs/38622862591), SHA `fa77c8ea8ad5d2c09b380879308cbfe37767037f` : **success** pour `bun run build`, `bun run typecheck`, `bun run test`, `GET /`, `GET /browse`, `GET /api/health` avec comparaison SHA et publication artefact. **deploy=skipped**.
- **Fichiers changés dans ce complément** : `src/routes/api/public/stripe.webhook.ts`, `src/lib/refunds.functions.ts`, puis `WORKLOG.md` et les cinq documents de relève.
- **Découverte d'hébergement** : Render « My Workspace » actuellement lié aux dépôts EMPLOIDIRECT.CA, BESOINAVOCAT.CA, takatak-automate, isexy, takatakbackend — **aucun** service ne correspond à `compassion-connect`. Les projets Supabase accessibles sont TAKATAK STAGING, FESTI ICE, TAKATAK User Official Dashboard V1, takatak-foodhub, ALKAO — **aucun** n'est vérifié comme base REVERS.
- **Tâche en cours / blocage** : validation de l'hébergement réellement autorisé et de la base REVERS; ne pas déployer sur Render ni sur un projet Supabase d'un autre produit. Ne pas supposer que le compte MochaHost utilisé par d'autres domaines héberge REVERS.
- **Déploiement réel** : non effectué. Aucun SQL de confidentialité/réservation n'a été appliqué à la vraie base; les virements réels nécessitent une intégration vérifiée. Aucune clé secrète n'est inscrite dans les documents.
- **Prochaine action exacte** : confirmer l'identifiant d'une base Supabase REVERS et la cible Node/DNS REVERS en lecture seule, inspecter les données/audits, sauvegarder, appliquer les cinq migrations documentées, tester sous anonymes/authentifiés/service-role, exécuter les paiements Stripe test, puis activer les variables GitHub et vérifier le SHA public après publication.
- **Limite** : une nouvelle session ne redémarre pas automatiquement à partir de ce seul texte; un orchestrateur externe autorisé reste à configurer.

---



## Relève courante validée — 2026-10-14

**Dépôt** : `takatakca/compassion-connect`, branche `main`.
**Dernier SHA de code poussé et testé** : `e9170bd9b47f12ff25e2ee70d10c0859c1a4dc63`.
**Dernière tâche terminée** : réservation atomique des retraits, protection contre les webhooks Stripe réordonnés, tests de régression, point `/api/health` versionné, activation de bundle avec sauvegarde et restauration sur échec.
**Tâche actuelle** : environnement de production NON confirmé; la prochaine étape est la découverte vérifiée de l'instance REVERS, sa sauvegarde et les migrations SQL nécessaires. Aucune modification d'une base étrangère n'est autorisée.
**Contrôles exécutés par GitHub Actions** : workflow [38622312723](https://github.com/takatakca/compassion-connect/actions/runs/38622312723) — `bun install --frozen-lockfile`, `bun run build`, `bun run typecheck`, `bun run test`, démarrage `.output/server/index.mjs`, `GET /`, `GET /browse`, `GET /api/health` et comparaison de `revision` au SHA; **success**. Artefact Node publié. Le déploiement : **skipped**, NON effectué.

**Fichiers modifiés dans ce cycle** :
- `src/lib/withdrawals.functions.ts`, `src/lib/auth.server.ts`, `src/routes/api/public/stripe.webhook.ts`, `src/lib/payment-state.ts`, `tests/payment-state.test.ts`.
- `supabase/schema.sql`, `supabase/financial-rls-hotfix.sql`, `supabase/withdrawal-reservation.sql`.
- `src/routes/api/health.ts`, `.github/workflows/revers-node.yml`, `package.json`, `WORKLOG.md`, documentation `docs/*`.

**Blocages / risques connus** : aucune base Supabase REVERS clairement identifiée parmi les projets connectés (TAKATAK STAGING, FESTI ICE, TAKATAK Dashboard, takatak-foodhub, ALKAO). Les cinq scripts de sécurité/données n'ont PAS été exécutés sur la base REVERS; l'API de retrait échoue volontairement si `reserve_withdrawal` n'est pas disponible. Le moteur de versement bancaire n'est pas connecté; le montant remboursé partiellement nécessite une réconciliation avant le virement; concurrents Stripe et conditions réelles doivent être testés sur une vraie base. Aucun hôte, chemin Node, URL ou secret REVERS vérifié, donc job `deploy` non activé. Aucun orchestrateur externe de réactivation établi.

**Accès manquants** : identifiant du projet Supabase REVERS, autorisation et procédure de sauvegarde, environnement Node effectif et chemin racine, domaine SSL, clés Stripe (test puis production), clés serveur/SSH (stockage secrets uniquement). Ne jamais publier les valeurs.

**Prochaine action exacte** : lire ce bloc et `AGENTS.md`, vérifier GitHub `main` et dernière CI, identifier la bonne instance Supabase et examiner doublons/permissions, sauvegarder, puis appliquer et tester les cinq migrations listées dans `docs/DEPLOYMENT.md`; valider Stripe en test, configurer les variables d'hébergement, déclencher le workflow et vérifier que `/api/health` en production renvoie le SHA publié. Si premier déploiement échoue sans ancien bundle, intervention manuelle nécessaire.

**Dernier commit poussé** : pour un SHA exact incluant les commits de documentation, lire <https://github.com/takatakca/compassion-connect/commits/main>; le dernier commit *applicatif vérifié* est indiqué ci-dessus. Les notes anciennes suivent à titre d'historique.

---


Date : 2026-10-14. Repository : `takatakca/compassion-connect`. Branch : `main`.

## Dernière tâche terminée
Protection des données de campagnes dans le code : liste publique de colonnes, accès édition via fonction serveur avec vérification propriétaire. Scripts SQL de permissions et unicité webhook préparés. Documentation de maintenance unifiée.

## Tâche actuellement en cours
Validation GitHub Actions du code de cette session. Identifier et corriger toute erreur TS/build sans contourner les gardes de production, puis mettre à jour cette relève. Ne pas exécuter de SQL sur un projet Supabase ambigu.

## Fichiers modifiés ou créés
- `src/lib/public-campaign.ts`, `src/lib/campaigns.ts`, `src/lib/homepage.functions.ts`
- `src/lib/campaign-editor.functions.ts`, `src/routes/dashboard.campaigns.$id.edit.tsx`
- `supabase/schema.sql`, `supabase/campaign-privacy-hotfix.sql`, `supabase/stripe-event-idempotency-hotfix.sql`
- `WORKLOG.md`, `PRODUCTION_READINESS.md`
- `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`

## SHA / vérifications
- SHA vérifié avant l'opération actuelle : `7c10d49ed37ae6ecaf075f73325a0868939ebc92`.
- Après push, lire `git rev-parse origin/main` ou `GET /repos/takatakca/compassion-connect/branches/main`. Le SHA final est enregistré dans la relève suivante.
- Dernier workflow confirmé réussi avant cette série : `38610876801` sur `636faf6d`.
- Contrôles réalisés : branche, historique 10 commits, PR ouverts (0), issues ouvertes (0), CI, fichiers AGENTS/WORKLOG/schema/fonctions/éditeur/workflow.
- À relancer ou vérifier pour ce commit : `bun install --frozen-lockfile`, `bun run typecheck`, `bun run build`, `test -f .output/server/index.mjs` — via GitHub Actions.

## Problèmes et limites
- Historique : CI précédent réussi mais les scripts SQL produits ensuite ne sont pas appliqués aux bases.
- Un projet Supabase explicitement nommé REVERS n'a pas été identifié; **ne pas appliquer** les migrations à un autre tenant.
- Déploiement réel : **non vérifié**, job SSH sous garde `REVERS_ENABLE_AUTO_DEPLOY`.
- Clés Stripe, Resend, Supabase service-role, Turnstile et SSH : jamais inscrites dans le dépôt.
- L'orchestrateur externe de réactivation n'est pas configuré/validé dans cette session.

## Accès / action exacte suivante
1. Lire ce fichier, `AGENTS.md`, `WORKLOG.md`; vérifier que la branche principale pointe sur le commit documenté ici, et lire la dernière exécution GitHub Actions.
2. Si CI échoue, ouvrir logs de job, corriger erreur précise puis pousser un nouveau commit.
3. Une fois CI vert, identifier la base REVERS puis appliquer en environnement approprié les migrations **après sauvegarde et inspection**.
4. Configurer et vérifier le cPanel Node cible, domaine, secrets et test Stripe; n'activer le déploiement qu'après ces contrôles.

## Relève actualisée — cycle modération/paiements
- Dernier SHA **code** poussé avant ce document : `d0282c0bebda864e95f61c28671b9fe449fd2a46` (`main`).
- Dernière tâche de code : modération admin server-side, vérification propriétaire/remboursement Stripe, interdiction des statuts de payouts fictifs, RLS financière préparée; pipeline smoke ajouté.
- SQL ajouté : `supabase/financial-rls-hotfix.sql` (NON APPLIQUÉ), en plus des trois correctifs précédents.
- Dernière vérification CI complètement confirmée au moment de cette modification documentaire : workflow `38614159972` sur `6e25d06e5bc8f1ca26d506df42c495d76e012113`, état `success`. La version de ce cycle est en file CI; vérifier la **dernière** exécution GitHub, ne pas réutiliser cette preuve pour un SHA ultérieur.
- Prochaine action exacte : consulter le job build/smoke du SHA actuel et corriger l'erreur si échec; si succès, vérifier stockage des artefacts, puis identifier la vraie base REVERS, et appliquer les SQL **après sauvegarde et audit**. Ne pas activer les payouts réels sans provider et réconciliation atomique.
- Déploiement réel : non confirmé; `REVERS_ENABLE_AUTO_DEPLOY` reste le verrou.

## Validation CI du cycle — constat final

- Dernier commit applicatif **compilé et contrôlé** : `9688547a21705b504e67332cc904609be73c3f6d` (`main` au moment de ce constat).
- GitHub Actions run **38615303445** : `build=success`, `typecheck=success`, `vite/Nitro build=success`, `Smoke-test Node SSR and public routes=success`, `upload-artifact=success`; `deploy=skipped`.
- Tests HTTP locaux au runner : `GET /` et `GET /browse` sur `PORT=4173`; succès. Ceci n'est **pas** une preuve de déploiement live.
- Statut dernière tâche : terminé pour les changements de code et le CI. Travail actuellement **bloqué sur l'environnement externe** : la base Supabase REVERS et les paramètres cPanel/Stripe ne sont pas confirmés.
- Suite précise : vérifier les éléments `docs/TASK_QUEUE.md` de priorité P0; identifier le bon projet Supabase, sauvegarder, auditer les doublons Stripe, appliquer les quatre scripts hotfix dans un ordre relu, vérifier RLS et flux financiers de test; ensuite seulement renseigner les secrets/variables, activer le job SSH et comparer la version effective en ligne.
- Les commits purement documentaires postérieurs peuvent porter un SHA différent; la commande de référence pour récupérer le vrai HEAD reste `git rev-parse origin/main` et le lien `https://github.com/takatakca/compassion-connect/commits/main`.
