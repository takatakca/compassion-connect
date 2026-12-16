# AGENT HANDOFF — REVERS CANADA

## Relève prioritaire — Taktak, 2026-12-16 12:50 (America/Toronto)

**Fait sur la PR #3 (non fusionnée, B-11)** : huit pages d'information non-politiques en français, anglais et espagnol (`src/lib/copy/info.ts`) : `about`, `help`, `how-it-works`, `categories`, `pricing`, `trust-safety`, `security`, `fundraising-tips`. Les six pages de politiques et la page Vérification ne sont pas touchées (un test le vérifie). Deux corrections de contenu : frais du centre d'aide alignés sur la page de prix ; notes pour opérateurs retirées de la page Sécurité.

**Vérifié hors CI** (B-01 actif, run 49859928168 refusé) sur copie exacte de `1ca1eb7` : build, typecheck, 66 tests, 5 tests TLS Node, serveur compilé 200 sur les huit pages et `/api/health` = `1ca1eb7`. **Non vérifié** : affichage FR/ES dans un navigateur ; relecture de l'espagnol ; les affirmations publiques listées dans `docs/LOI25.md`.

**Reste sans Matt** : espagnol des dix pages déjà FR/EN (`for-fathers`, `how-we-help`, `community`, `events`, `housing`, `ventures`, `humanitarian.cuba`, `get-involved`, `get-help`, `contact`) ; titres d'onglet (`head`) ; pages secondaires de connexion. **Reste avec Matt** : B-01 (achat), B-11 (texte légal, six pages de politiques, affirmations à confirmer, fusion), B-07 + B-10 (domaine), B-08 (Coolify), coordonnées du responsable de la protection des renseignements.

---

## Relève prioritaire — Taktak, 2026-12-16 12:30 (America/Toronto)

**Fait sur la PR #3 (non fusionnée, B-11)** : parcourir, connexion, inscription, formulaire de don (validation, consentement), confirmation et annulation de don en français, anglais et espagnol (`src/lib/copy/public.ts`) ; 77 messages d'erreur du serveur traduits à l'affichage (`src/lib/copy/errors.ts`), sans toucher au serveur. Page Vérification du tableau de bord non touchée.

**Vérifié hors CI** (B-01 toujours actif) sur copie exacte de `1d3940b` : build, typecheck, 61 tests, 5 tests TLS Node, serveur compilé 200 et `/api/health` = `1d3940b`. **Non vérifié** : affichage dans un navigateur ; relecture de l'espagnol.

**Reste sans Matt** : pages d'information non-politiques (`about`, `help`, `how-it-works`, `categories`, `pricing`, `trust-safety`, `security`, `fundraising-tips`) ; espagnol des pages déjà FR/EN (`for-fathers`, `how-we-help`, `community`, `events`, `housing`, `ventures`, `humanitarian.cuba`, `get-involved`, `get-help`, `contact`) ; pages secondaires de connexion. **Reste avec Matt** : B-01 (achat), B-11 (texte légal, y compris les six pages de politiques à traduire ensuite), B-07 + B-10, B-08.

---

## Relève du 2026-12-16 12:20 — Taktak

**Fait sur la PR #3 (non fusionnée, B-11)** : après `2d01f10` (GPT-6.2, haut de l'accueil), le reste de l'accueil, la création de collecte et le tableau de bord sont en français, anglais et espagnol (`src/lib/copy/`), sauf la page Vérification du tableau de bord. Ces pages étaient en anglais seulement. Détail et limites : `docs/LOI25.md` sur la branche.

**Vérifié** : CI GitHub refusée (facturation, B-01 rouvert, run 49857395931). Hors CI, sur copie exacte de `a54df5c` : build, typecheck, 57 tests, 5 tests TLS Node, serveur compilé 200 sur les pages et `/api/health` = `a54df5c`. **Non vérifié** : affichage FR/ES dans un navigateur ; rien contre une vraie base.

**En direct** : `reverscanada.ca/api/health` 404. Rien touché : domaine, Coolify, secrets, production, `revers-canada-hope`.

**Reste sans Matt** : page Vérification en trois langues ; espagnol des pages publiques restantes (parcourir, connexion, inscription, pages d'information) ; messages d'erreur du serveur. **Reste avec Matt** : facturation GitHub (achat), texte légal et fusion (B-11), domaine (B-07 + B-10), accès Coolify (B-08).

---

## Relève du 2026-12-11 18:40 — Taktak

**PR #3 complétée, toujours non fusionnée** (B-11). Tête `587c5f9`, CI verte run 48894527840 (build, typecheck, 48 tests). Ajouts du soir : sélecteur français / anglais / espagnol, essentiel en espagnol (navigation, pied de page, formulaire de don, politique), export des renseignements et demande de suppression du compte dans Tableau de bord → Sécurité, mention de finalité sous l'inscription, le don et le contact, conditions d'utilisation en français. État détaillé et limites : `docs/LOI25.md` sur la branche.

**Non vérifié en direct** : rien n'est en ligne et aucune base n'existe ; l'export et la demande de suppression n'ont jamais tourné contre une vraie base.

**Reste sans Matt** : espagnol pour l'accueil, la création de collecte et le tableau de bord ; pop-up d'inscription (absent du dépôt, aucun montant de rabais noté). **Reste avec Matt** : texte légal (B-11), domaine (B-07 + B-10), accès Coolify (B-08).

---

## Relève du 2026-12-11 17:50 — Taktak

**Vérifié en direct** : `main` = `d0671ba`, CI verte. `reverscanada.ca/api/health` 404. `reverscanada.ca/healthz` 200 = service `revers-canada-web`, release `8277e52` : le site en ligne vient du dépôt `revers-canada-hope` (application Coolify `reverscanada`), pas d'ici. Voir `docs/BLOCAGES.md` B-10.

**Fait sans Matt** : PR #3 (branche `taktak/loi25-confidentialite`), CI verte run 48727841852, 41 tests : politique de confidentialité FR/EN avec responsable nommé, sujet « privacy » au contact + migration `supabase/contact-privacy-topic.sql` (non appliquée), pied de page traduit, ligne de frais des conditions corrigée, état dans `docs/LOI25.md` (sur la branche). **Non fusionnée** : B-11.

**Pas touché** : domaine, Coolify, secrets, production, dépôt `revers-canada-hope`. Aucun déploiement, envoi, paiement ou achat.

**Reste** : (1) Matt : approuver le texte de la PR #3 ; (2) Matt : B-07 à la lumière de B-10 ; (3) accès Coolify (B-08) ; (4) reste Loi 25 dans `docs/LOI25.md` : espagnol, libre-service export/suppression, mention sous les formulaires, coordonnées du responsable.

---

## Relève du 2026-12-10 06:10 — Taktak

**Vérifié en direct le 2026-12-10** : `main` = `ea98704`, CI verte (run 47684832541), 0 PR, 0 issue. `reverscanada.ca` 200 = site RêvPÈRE ; `/api/health` 404. Même état que le 2026-12-06 et le 2026-12-08.

**Fait** : reconfirmation des blocages B-07 (domaine, Matt) et B-08 (accès Coolify) dans `docs/BLOCAGES.md` ; ajout de `docs/CONCURRENCE.md` (GoFundMe Canada, prix relevés en direct).

**Pas fait, volontairement** : site en ligne non touché, aucune application ni base Coolify créée, aucun don.

**Reste** : décision de domaine (Matt) → accès Coolify → `docs/COOLIFY.md` (application, PostgreSQL REVERS, migrations) → `/api/health` = SHA de `main` en direct → don LIVE approuvé par Matt (B-04) → courriel « TERMINÉ — compassion-connect » par SMTP (B-09 : aucun SMTP dans la session).

---

## Relève du 2026-12-06 13:45 — Taktak

**Fait et vérifié** : PR #2 sortie du brouillon. Revue indépendante : REQUEST_CHANGES sur `fd7771d`, deux défauts SMTP (délai qui ne couvrait pas la connexion/TLS ; ligne de réponse incomplète acceptée), corrigés → APPROVE sur `3cb60d6`. Tests TLS déplacés sous Node (runtime de prod) car Bun 1.3.2 bloque. CI verte sur `5ec71a9` (run 47684522867 : build, typecheck, 36 tests Bun, 5 tests TLS Node, smoke SSR + `/api/health`). **Fusionnée** : `main` = `690aecf`, CI main verte (run 47684676322). GitHub Actions remarche (B-01 levé).

**En direct** : `reverscanada.ca` sert le site RêvPÈRE (autre application), `/api/health` 404 → compassion-connect n'est publié nulle part. Aucun déploiement, aucune migration, aucun paiement fait.

**Bloqué** (`docs/BLOCAGES.md`) : B-07 domaine (Matt), B-08 accès Coolify (navigateur non connecté), puis B-02/B-03/B-04.

**Prochaine action** : avec accès Coolify et le domaine choisi → créer l'application (Dockerfile, `docs/COOLIFY.md`) + PostgreSQL REVERS, migrations, `/api/health` = `690aecf` en direct, puis don LIVE approuvé par Matt.

---

## Relève précédente — Taktak, 2026-12-05 22:55 (America/Toronto)

**AVANT** — `main` = `ba7512b` (2026-10-16). Aucune PR ouverte ; issue #1 fermée (validation humaine Stripe) ; branche `copilot/fix-code-and-errors` = 0 commit d'avance, 73 de retard (morte, laissée intacte). Aucun document Drive propre au projet trouvé ; règles de la flotte relues (`REGLES-ET-ETAT-FLOTTE-TAKTAK.md`, Drive, 2026-12-05).

**PENDANT** — branche `taktak/coolify-smtp-live` :
- Cause du blocage CI **identifiée** : annotation GitHub « recent account payments have failed or your spending limit needs to be increased » (run 38950308020). Achat → Matt. `docs/BLOCAGES.md` B-01.
- Première exécution réelle des tests depuis octobre : `bun test tests` **22/22** sur `ba7512b`, puis **33/33** avec les ajouts.
- Resend remplacé par SMTP (`src/lib/smtp.server.ts`, TLS obligatoire, anti-injection, Message-ID stable) + 7 tests sur faux serveur SMTP.
- LIVE seulement : `src/lib/stripe-mode.ts` ; production refuse une clé test et ignore `livemode=false` au webhook, après signature et avant toute écriture. 4 tests.
- `Dockerfile` + `.dockerignore` + `docs/COOLIFY.md` (build = install verrouillé + build + tests ; health check `/api/health`). `.env.example` réécrit (LIVE, SMTP, PostgreSQL Coolify).

**APRÈS** — rien déployé, aucune migration, aucun paiement, aucun envoi externe, aucun achat. `typecheck`/`build` non exécutés ici (pas de réseau pour installer) : ils tournent dans le build Docker Coolify.

**Prochaine action** : revue et fusion de la PR par Matt → créer l'application Coolify (B-02) et la base PostgreSQL REVERS → migrations (B-03) → preuve LIVE avec un don approuvé par Matt (B-04).

---

## Relève prioritaire — protection des écritures Stripe concurrentes (16 octobre 2026)

**Répertoire GitHub** : `takatakca/compassion-connect`, branche `main`.
**Dernier SHA applicatif poussé et vérifié dans GitHub** : `13aaadd4d4cc5ef558c6450c0fa8d778fa433f1c`. Le SHA de commit documentaire suivant est à lire dans [les commits de main](https://github.com/takatakca/compassion-connect/commits/main). Aucun force-push.

**Dernière tâche terminée** : `checkout.session.completed` n'emploie plus `upsert` sur `donations`, ce qui pouvait écraser un `payment_status=refunded` entre la lecture initiale et l'écriture. L'enregistrement existant est mis à jour seulement s'il est encore `pending` ou `failed` et sans statut de remboursement ; une nouvelle session est insérée sous la contrainte d'unicité `stripe_checkout_session_id`. En cas de conflit d'insertion, le webhook renvoie une erreur pour permettre à Stripe de réessayer ; aucun état financier concurrent plus récent n'est écrasé. Ajout de `tests/stripe-webhook-concurrency.test.ts` contrôlant les propriétés essentielles de ce chemin.

**Fichiers modifiés dans cette deuxième partie de session** : `src/routes/api/public/stripe.webhook.ts`, `tests/stripe-webhook-concurrency.test.ts`, `WORKLOG.md`, `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `PRODUCTION_READINESS.md`. Les premières améliorations du même jour sur `payment-state.ts`, la validation des montants CAD et l'écran de modération sont conservées.

**Contrôles réellement exécutés** : inspection directement dans GitHub et vérification de 11 invariants statiques sur les traitements Stripe et remboursements — tous vrais. Ce n'est ni l'exécution `bun test` ni un test Stripe/Supabase en conditions réelles. Dernier workflow reçu sur code SHA `13aaadd4d4cc5ef558c6450c0fa8d778fa433f1c` : [38950126897](https://github.com/takatakca/compassion-connect/actions/runs/38950126897), `completed/failure`. Comme les autres workflows du 16 octobre, il n'a pas validé de build; vérifier l'absence de runner/étapes dans le détail du job avant d'affirmer la cause. Le job de déploiement reste ignoré.

**Déploiement / DB** : aucun déploiement vérifié, aucune migration appliquée, aucun paiement ou remboursement live testé. Le projet Supabase propre à REVERS et l'hébergement Node/domaines ne sont toujours pas identifiés avec preuve. Le verrou GitHub `REVERS_ENABLE_AUTO_DEPLOY` doit rester désactivé.

**Interventions/accès restant nécessaires** : examiner et corriger l'impossibilité d'attribuer un runner GitHub Actions (limites/billing/permissions ou incidents ; cause non établie), identifier le projet Supabase REVERS et obtenir sa sauvegarde autorisée, l'hôte et l'URL HTTPS REVERS vérifiés, et des secrets Stripe test/SSH stockés hors du code. Aucun secret ne doit être inscrit ici.

**Prochaine action exacte** : 1) recontrôler le SHA `main`, les commits des autres agents et les workflows ; 2) obtenir un runner fonctionnel et exécuter `bun install --frozen-lockfile`, `bun run build`, `bun run typecheck`, `bun run test` et les GET SSR ; 3) identifier/sauvegarder seulement la base REVERS, exécuter l'audit SQL, puis les migrations vérifiées ; 4) tester en sandbox Stripe des événements `checkout.session.completed`, `payment_intent.succeeded`, `charge.refunded` simultanés et inversés ainsi que le remboursement partiel, s'assurer qu'aucune double insertion/écrasement n'est possible ; 5) publier sur la cible contrôlée et comparer son `/api/health` au SHA attendu. Maintenir les versements réels désactivés jusqu'à réconciliation bancaire.

**Relance** : lire `AGENTS.md`, `WORKLOG.md` et cette section. Aucun orchestrateur externe autorisé de réactivation automatique n'a été installé.

---


## REPRISE DU 16 OCTOBRE 2026 — Stripe et modération

**Dépôt** : `takatakca/compassion-connect` privé ; branche `main`. **Dernier SHA applicatif effectivement poussé** : `39a1f2c03fa0ad1bb8117ac381aa51ea768a6bfb`. Le commit de documentation est plus récent : lire [commits/main](https://github.com/takatakca/compassion-connect/commits/main) pour obtenir le SHA définitif. Aucune PR et aucune issue ouverte au début de cette session ; aucune réécriture du travail antérieur.

**Dernière tâche terminée** : `checkout.session.completed` contrôle désormais la devise `cad` et le nombre exact de cents de Stripe contre les métadonnées montant et pourboire ; le PaymentIntent et le dernier encaissement sont consultés lors d'un succès tardif pour éviter qu'un paiement déjà remboursé soit compté comme nouveau paiement. Une charge partiellement remboursée passe à `succeeded` avec `refund_status=partial` pour bloquer les retraits jusqu'à la réconciliation. Les cas de discordance financière échouent et provoquent un nouvel essai du webhook signé au lieu d'un faux enregistrement. Une nouvelle série de tests purs vérifie les montants CAD. L'écran de modération affiche seulement un drapeau `has_legal_consent` dérivé côté serveur ; il retire les commandes incohérentes et utilise « Recorded » plutôt que « Verified ».

**Fichiers modifiés dans cette session** : `src/lib/payment-state.ts`, `src/routes/api/public/stripe.webhook.ts`, `tests/payment-state.test.ts`, `src/lib/moderation.functions.ts`, `src/routes/admin.campaigns.tsx`, `WORKLOG.md`, `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `PRODUCTION_READINESS.md`.

**Vérifications exécutées** : lecture GitHub de `main`, derniers commits, PR, issues, workflow, SQL, fonctions financières et modération. **12 contrôles structurels réussis** sur le SHA `39a1f2c03fa0ad1bb8117ac381aa51ea768a6bfb` : signature Stripe obligatoire, rapprochement du total CAD, validation du PaymentIntent courant, refus d'écraser les remboursements, transitions partiel/complet, test de montants, drapeau privé des consentements et restrictions UI. Il s'agit d'inspections du code source, PAS de tests exécutés dans Bun ni sur Stripe/Supabase réels.

**Dernière exécution GitHub Actions** : [38949654973](https://github.com/takatakca/compassion-connect/actions/runs/38949654973) sur `39a1f2c03fa0ad1bb8117ac381aa51ea768a6bfb`, `completed/failure`, job `build` avec `runner_id=0`, `steps=[]` ; job `deploy` `skipped`. La cause exacte de l'absence de runner n'est pas identifiée. **Aucun build récent réussi n'est disponible**. Dernier ancien build prouvé : [38625412468](https://github.com/takatakca/compassion-connect/actions/runs/38625412468) sur `2fe5f680`, antérieur aux changements actuels.

**État réel du déploiement** : NON publié et NON testé en production. `REVERS_ENABLE_AUTO_DEPLOY` n'est pas activé ; l'instance Supabase REVERS, le domaine, le répertoire Node et les secrets ne sont pas identifiés avec certitude. Aucun script SQL exécuté ; remboursements, virements, consentements et KYC réels non vérifiés. Ne pas activer les paiements live.

**Accès nécessaires (jamais publier les valeurs)** : propriétaire GitHub pour expliquer/fixer les quotas ou restrictions des runners, cible autorisée de l'application Node/DNS et son SSH, identifiant/sauvegarde du seul projet Supabase REVERS, accès Stripe mode test et webhook, expéditeur Resend optionnel. Ne pas remplacer d'autres projets TAKATAK.

**Prochaine action exacte** : résoudre la cause du job sans runner dans la page des annotations Actions et les paramètres `Settings → Billing → Usage` / quotas et autorisations (hypothèses à vérifier, pas cause confirmée) ; revalider **ce SHA** avec `bun install --frozen-lockfile`, `bun run build`, `bun run typecheck`, `bun run test`, tests HTTP dont `/api/health`. Confirmer la cible de production REVERS, sauvegarder Supabase, exécuter l'audit SQL lecture seule, étudier et appliquer les scripts versionnés (KYC, confidentialité, retrais, consentements), tester des paiements/réceptions de remboursements partiels/concurrents en mode test, puis déployer de façon contrôlée et comparer le SHA live. Ne pas considérer 12 assertions comme une preuve d'intégration.

**Réactivation après interruption** : lire `AGENTS.md`, `WORKLOG.md`, ce bloc et GitHub en priorité. Aucun orchestrateur externe de relance durable n'est configuré.

---


## REPRISE PRIORITAIRE — consentement des collectes (15 octobre 2026)

**Dépôt et branche** : `takatakca/compassion-connect`, `main`.
**Dernier SHA applicatif poussé et inspecté** : `871cd87f6bdde6518ae6412c57174a8a5cf03a2e` ; trouver le SHA documentaire exact avec [les commits main](https://github.com/takatakca/compassion-connect/commits/main). Aucun force-push.

**Dernière tâche terminée** : validation serveur du contenu d'une collecte avant sa soumission, contrôle propriétaire/statut atomique du brouillon, collecte et journalisation des quatre déclarations légales dans `campaigns.legal_consents` et `campaigns.legal_consented_at` sous la version `revers-fundraiser-2026-10`. Contrôle équivalent lors de l'approbation administrative. Les collectes historiques déjà `pending` peuvent désormais demander l'enregistrement de nouveaux consentements depuis `/dashboard/campaigns` ; cela n'active jamais automatiquement une collecte.

**Fichiers modifiés / créés** :
`src/lib/drafts.functions.ts`, `src/lib/fundraiser-review.ts`, `src/lib/moderation.functions.ts`, `src/lib/consent.functions.ts`, `src/routes/start.tsx`, `src/routes/dashboard.campaigns.index.tsx`, `src/components/PendingFundraiserConsent.tsx`, `supabase/schema.sql`, `supabase/fundraiser-consent-migration.sql`, `tests/fundraiser-review.test.ts`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `PRODUCTION_READINESS.md`. Le code KYC existant reste conservé.

**Vérifications réalisées** : revue du code source directement sur GitHub, **10 contrôles structurels passés** (validation serveur, identités, droits, statut, quatre consentements, interface, migration et tests présents). **Build TypeScript/Node sur ces derniers SHA NON validé** : GitHub Actions [38735596587](https://github.com/takatakca/compassion-connect/actions/runs/38735596587) a échoué avant toute étape ; cet incident de provisionnement est déjà documenté. Rechercher le run du dernier SHA après ce commit ; ne pas déclarer le pipeline vert sans un résultat réussi.

**Dernier build effectivement réussi connu avant les commits du 15 octobre** : [38625412468](https://github.com/takatakca/compassion-connect/actions/runs/38625412468), `2fe5f680314f724d6fad87d2df6f3b84fcb1c915`. Il ne valide pas le nouveau code.

**État réel de la production** : aucun serveur REVERS identifié avec preuve, déploiement SSH `skipped` (verrou `REVERS_ENABLE_AUTO_DEPLOY`), aucune migration SQL ni transaction Stripe réelle effectuée. La publication des collectes et leur approbation exigent dorénavant `supabase/fundraiser-consent-migration.sql`, qui n'a pas été appliquée ; les opérations doivent échouer sans cette migration. Les anciennes collectes en attente doivent faire confirmer leurs consentements, pas leur inventer des acceptations.

**Problèmes et accès nécessaires** : identifier la véritable instance Supabase REVERS, accès et sauvegarde autorisés, hôte Node et racine du site, domaine SSL, secrets Stripe/Resend/SSH, rétablir les runners GitHub Actions. Ne pas utiliser les projets Supabase appartenant à ALKAO/TAKATAK/FESTIICE/foodhub par déduction ; ne publier aucun secret dans GitHub.

**Prochaine action exacte** : vérifier `main` et les derniers commits concurrents ; résoudre l'attribution de runners (annotations, minutes, facturation GitHub Actions) et exécuter `bun install --frozen-lockfile`, `bun run build`, `bun run typecheck`, `bun run test` et HTTP `/api/health` sur le SHA final. Identifier puis sauvegarder le **bon** projet Supabase REVERS ; exécuter l'audit SQL en lecture seule ; après autorisation et correction des risques appliquer les scripts de confidentialité, KYC, réservations et **`fundraiser-consent-migration.sql`**. Tester le parcours complet collecte/don/remboursement/KYC/régularisation en mode test, puis activer le déploiement sécurisé et vérifier le SHA live.

**Reprise automatique** : aucun orchestrateur externe durable n'est configuré. Le prompt seul ne peut relancer un agent arrêté.

---


## Relève du 15 octobre 2026 — sécurité des données et blocage CI

**Dépôt et branche :** `takatakca/compassion-connect`, `main`. **SHA vérifié avant ce commit documentaire :** `9b2226051850b3e0e22ae1613b48b44cf93b3cc3`. Le SHA final est disponible à https://github.com/takatakca/compassion-connect/commits/main.

**Dernière tâche terminée :** suppression, au niveau du schéma SQL, des possibilités de modification directe par le navigateur des profils antifraude et des dossiers/pièces de vérification. La migration `supabase/kyc-profile-privilege-hotfix.sql` supprime les permissions INSERT/UPDATE/DELETE pour les rôles `anon` et `authenticated`, remplace les anciennes règles KYC lecture/écriture par lecture seule, et limite les uploads privés aux dossiers de vérification ouverts et appartenant à l'utilisateur. L'audit préalable `supabase/read-only-predeploy-audit.sql` teste les privilèges concernés. Les fonctions de calcul de scores de fraude réclament désormais un rôle administrateur. Le traitement d'approbation d'identité ne modifie plus `email_verified`; la révocation d'une approbation recalcule `verified`, et les changements répétés de statut n'appliquent plus plusieurs fois la réduction de risque. Les tests `tests/privilege-policy.test.ts` vérifient statiquement ces invariants.

**Vérifications réalisées :** audit GitHub `main`, commits, PR ouvertes (aucune) et issues ouvertes (aucune) lors de la reprise. Inspection de `AGENTS.md`, `WORKLOG.md`, scripts Supabase, KYC et risque. **23 assertions statiques exécutées localement via l'outillage** : elles ont réussi (permissions SQL, politique Storage, audits, autorisations admin, distinction identité/courriel). Ces assertions ne sont **pas** des tests de base réelle ni une compilation. **Dernier build réellement validé par GitHub Actions :** `2fe5f680314f724d6fad87d2df6f3b84fcb1c915`, workflow [38625412468](https://github.com/takatakca/compassion-connect/actions/runs/38625412468). Les commits de la session du 15 octobre n'ont PAS réussi leur CI, les jobs échouant avant toute étape et sans runner attribué.

**Erreur connue :** GitHub Actions sur dépôt privé : plusieurs exécutions échouent immédiatement avec `steps=[]` et sans runner. L'état public GitHub Actions du 15 octobre est opérationnel ; cela n'établit pas la cause du problème sur ce compte. Examiner les annotations détaillées d'une exécution (exemple [38734453635](https://github.com/takatakca/compassion-connect/actions/runs/38734453635)), ainsi que **Settings → Billing → Usage / Spending limits** du propriétaire du dépôt, le crédit restant, les moyens de paiement et les limites de consommation. Ce sont des causes potentielles, pas une explication confirmée. Ne pas contourner les contrôles ou affirmer une CI verte.

**Fichiers changés dans cette session :** `supabase/schema.sql`, `supabase/kyc-profile-privilege-hotfix.sql`, `supabase/read-only-predeploy-audit.sql`, `src/lib/fraud.functions.ts`, `src/lib/verification.functions.ts`, `tests/privilege-policy.test.ts`, `WORKLOG.md` et les cinq documents de suivi. D'autres travaux parallèles existent dans le journal sur la soumission des campagnes : éviter de les réécrire.

**Déploiement réel :** **non effectué, non vérifié.** Le projet Supabase et la cible Node/DNS REVERS restent non identifiés. Aucune migration SQL appliquée. La réservation des retraits échoue fermement si le RPC réel manque; aucun paiement test/live, virement ou vérification KYC réelle n'a été validé. `REVERS_ENABLE_AUTO_DEPLOY` maintient le job SSH fermé.

**Accès requis sans révéler les secrets :** permissions d'administration GitHub Actions et facturation pour inspecter les annotations/limites, projet Supabase REVERS vérifié et autorisation de sauvegarde, serveur Node et répertoire réel, DNS/certificat, variables Stripe/Resend et clés SSH en magasin sécurisé.

**Prochaine action exacte :** reprendre les fichiers de relève et confirmer le dernier `main` et CI; résoudre le refus de provisionnement des runners GitHub (ne pas relancer sans correction identifiée), exécuter les tests de build; identifier la base REVERS à partir de données d'administration, sauvegarder, exécuter l'audit SQL en lecture seule, puis appliquer **six** scripts de remédiation (dons, campagnes, Stripe, finances, réservations, privilèges KYC), valider les RLS et opérations sur une vraie base avec utilisateurs tests; configurer Stripe en test, environnement Node et enfin l'autodéploiement sous vérification SHA. Aucun orchestrateur externe de relance d'agent n'est configuré.

---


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
