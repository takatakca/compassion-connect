# Blocages — REVERS CANADA (compassion-connect)

Mis à jour le 2026-12-16 12:30 (America/Toronto). Signé Taktak. Un blocage = un geste humain ou une ressource manquante ; le reste du travail continue.

| ID | Blocage | Preuve | Geste requis | Qui |
| --- | --- | --- | --- | --- |
| ~~B-01~~ **LEVÉ 2026-12-06** | GitHub Actions ne démarrait aucun job depuis le 2026-10-14 (`runner_id=0`, 0 étape). | Annotation officielle du run 38950308020 : « The job was not started because recent account payments have failed or your spending limit needs to be increased. » | Régler la facturation/limite GitHub du compte `takatakca` = **achat** → oui explicite de Matt. Contournement sans achat : le build Docker de Coolify exécute build + tests (`docs/COOLIFY.md`). | Matt |
| B-02 | Aucune application Coolify ni base PostgreSQL REVERS identifiée. | Aucune trace dans le dépôt ni dans les notes Drive lues le 2026-12-05. | Créer/pointer l'application Coolify et la base PostgreSQL auto-hébergée REVERS ; fournir les variables via Coolify (jamais dans le dépôt). | Agent avec accès Coolify (jeton existant) |
| B-03 | Migrations SQL jamais appliquées. | `docs/TASK_QUEUE.md` P0. | Après B-02 : sauvegarde, audit lecture seule, migrations, audit. | Agent Coolify |
| B-04 | Aucune preuve en direct du parcours de don/remboursement. | Issue #1 (fermée) demandait une validation humaine. | Un don LIVE de faible montant + remboursement = paiement réel → oui de Matt pour cet item. | Matt |
| B-05 | Textes des 4 déclarations légales non validés juridiquement. | `docs/TASK_QUEUE.md`. | Relecture conformité. | Matt / conseiller |
| ~~B-06~~ **LEVÉ 2026-12-06** | `bun run typecheck` et `bun run build` non exécutables dans la session du 2026-12-05 (aucun accès réseau pour installer les dépendances). | Session Taktak. | S'exécutent dans le build Docker de Coolify. | — |
| B-07 | Domaine de l'application de dons non décidé. | En direct le 2026-12-06 : `reverscanada.ca` répond 200 mais sert le site RêvPÈRE (autre application) ; `reverscanada.ca/api/health` → 404. Décision encore ouverte dans `docs/DECISIONS.md`. | Choisir le domaine (sous-domaine de `reverscanada.ca` ou remplacement du site actuel) = décision de Matt ; le DNS suit. | Matt |
| B-08 | Pas d'accès Coolify dans la session du 2026-12-06. | Le shell ne joint pas `coolify.takatak.ca` (allowlist réseau) ; extension Chrome « not connected ». | Reconnecter Claude in Chrome (ou une session avec accès Coolify) ; valeurs LIVE (Stripe central, SMTP, PostgreSQL) prises du coffre, jamais dans le dépôt. | Matt / agent Coolify |

Levés : B-01 — un runner GitHub démarre de nouveau (runs 47683421814, 47684522867, 47684676322 verts). B-06 — typecheck et build exécutés en CI.

## Reconfirmation en direct — 2026-12-08 et 2026-12-10 (Taktak)

- `main` = `ea98704`, inchangé depuis le 2026-12-06 ; CI verte (run 47684832541). Aucune PR ni issue ouverte.
- `reverscanada.ca` → 200, sert toujours le site RêvPÈRE. `reverscanada.ca/api/health` → 404. compassion-connect n'est publié nulle part.
- **B-07 inchangé** : aucune décision de domaine consignée dans le dépôt ni dans Drive.
- **B-08 inchangé** : accès manquant = **Coolify** (`coolify.takatak.ca`). Le shell de la session ne le joint pas ; le 2026-12-08 l'appel au navigateur Claude in Chrome a été refusé ; le 2026-12-10 l'ordre était « notes seulement », le navigateur n'a pas été retenté.
- **B-09 (nouveau)** : aucun accès SMTP dans la session (aucune variable SMTP, pas de sortie réseau du shell) → le courriel « TERMINÉ — compassion-connect » à takatak@muse.ai ne peut pas partir par SMTP et n'a pas été envoyé autrement.
- Rien touché : ni le site en ligne, ni Coolify, ni la base. Aucun paiement, aucun achat.

## Reconfirmation en direct — 2026-12-11 17:40 (Taktak)

- `main` = `d0671ba` (code inchangé depuis `ea98704`), CI verte (run 48528902816). PR #3 ouverte (Loi 25), CI verte (run 48727841852), fusionnable, **non fusionnée**.
- `reverscanada.ca/api/health` → 404 : compassion-connect n'est toujours publié nulle part.
- **B-07 et B-08 inchangés.** Coolify : le réseau de la session refuse l'hôte `coolify.takatak.ca` (403 du proxy de session, hôte non autorisé) ; navigateur non utilisé, selon l'ordre du jour. B-09 (aucun SMTP) inchangé ; aucun courriel envoyé.

### B-10 (nouveau, constat) — le site en ligne vient d'un AUTRE dépôt

Sources : fiche Drive « TAKATAK hosting (MochaHost → Coolify) — MAIN FILE », et lecture en direct du 2026-12-11.

- `reverscanada.ca` est servi par le dépôt **`takatakca/revers-canada-hope`**, application Coolify **`reverscanada`** (vps2), déploiement automatique depuis son `main`.
- En direct : `reverscanada.ca/healthz` → 200, `{"ok":true,"service":"revers-canada-web","release":"8277e52…"}`. Son point de santé est `/healthz` (et `/readyz`), pas `/api/health`.
- Ce dépôt a sa propre base (projet Supabase), ses propres routes de dons et de webhook Stripe, et d'autres agents y travaillent (PR #11 SMTP, PR #12 contenu, selon les notes Drive du 2026-12-08 et du 2026-12-11).
- **Conséquence pour B-07** : « remplacer le site RêvPÈRE » voudrait dire remplacer une application déjà en service et suivie par d'autres agents, pas un simple changement de DNS. Deux applications REVERS acceptant des dons en parallèle feraient aussi deux webhooks Stripe et deux bases. À trancher par Matt avec B-07 : compassion-connect sur un sous-domaine, fusion des deux projets, ou abandon de l'un.
- **Contradictions à faire trancher** : la fiche d'hébergement parle d'un compte Stripe REVERS et d'un projet Supabase REVERS ; les règles de la flotte du 2026-12-05 disent un seul compte Stripe central et PostgreSQL sur Coolify. Je n'ai rien supposé.
- Je n'ai pas accès au dépôt `revers-canada-hope` dans cette session (403) et je n'y ai rien touché.

### B-11 (nouveau) — texte légal de la PR #3 à approuver

La politique de confidentialité nomme Pierre Lévesque et engage REVERS (réponse en 30 jours, avis en cas d'incident). Elle décrit le code, mais aucun conseiller ne l'a relue (B-05). Fusion laissée à Matt. La revue automatique GitHub de la PR n'a pas tourné (crédit d'usage épuisé côté organisation ; aucun achat fait).

Mise à jour 18:40 : la PR #3 contient maintenant aussi l'espagnol (essentiel), l'export et la demande de suppression du compte, les mentions sous les formulaires et les conditions en français (tête `587c5f9`, CI verte 48894527840). B-11 s'applique à l'ensemble : politique en trois langues, conditions, et engagement de réponse en 30 jours. Les traductions espagnoles n'ont pas été relues par une personne hispanophone. B-07, B-08, B-09, B-10 inchangés.

## Reconfirmation en direct — 2026-12-16 12:15 (Taktak)

- `main` = `cb96fcc`, inchangé depuis le 2026-12-11. PR #3 ouverte, non fusionnée, tête `a54df5c` puis commit de notes.
- `reverscanada.ca/api/health` → 404 : compassion-connect n'est toujours publié nulle part. B-07, B-08, B-09, B-10, B-11 inchangés.
- Entre-temps un autre agent (GPT-6.2, 2026-12-14) a poussé `2d01f10` sur la branche de la PR (haut de la page d'accueil en trois langues) ; son travail est conservé.

### B-01 ROUVERT — GitHub Actions ne démarre plus

Run 49857395931 (2026-12-16, tête `a54df5c`) : `runner_id=0`, 0 étape, annotation « The job was not started because recent account payments have failed or your spending limit needs to be increased ». Même cause qu'en octobre. C'est un **achat** : oui explicite de Matt requis, rien fait. Les commits `2d01f10`, `0cf6f2e` (2026-12-14) n'ont eu aucun run non plus.

Contournement utilisé le 2026-12-16, sans achat : copie exacte de `a54df5c`, dépendances du fichier de verrouillage prises sur le registre npm public, puis build, typecheck, 57 tests, 5 tests TLS Node et démarrage du serveur compilé (`/api/health` = `a54df5c`). Détail dans `docs/LOI25.md` (branche de la PR). Ce n'est pas une CI : Bun 1.4.4 au lieu de 1.3.2.

Mise à jour 12:30 (2026-12-16) : état en direct inchangé (`reverscanada.ca/api/health` 404 ; PR #3 ouverte, non fusionnée). La PR contient maintenant aussi parcourir, connexion, inscription, confirmation de don et 77 messages d'erreur du serveur en trois langues (code `1d3940b`, vérifié hors CI). B-01 toujours actif : les runs 49857395931 et 49857961975 ont été refusés pour facturation. Nouveau point pour B-11 : les deux cases de consentement de l'inscription et la phrase de consentement du don s'affichent maintenant dans la langue choisie ; leurs traductions sont à valider avec le reste du texte légal.

Mise à jour 12:50 (2026-12-16) : état en direct inchangé (`reverscanada.ca/api/health` 404 ; PR #3 ouverte, non fusionnée ; run Actions 49859928168 refusé pour facturation, B-01 actif). La PR contient maintenant huit pages d'information non-politiques en trois langues (code `1ca1eb7`, vérifié hors CI). Les six pages de politiques ne sont pas traduites : elles attendent B-11. Ajout à B-11 pour Matt : affirmations publiques traduites telles quelles mais non vérifiées (« hébergé au Canada », équipe de confiance et délai de 1 à 3 jours ouvrables, reçu par courriel, « Garantie de sécurité REVERS », chiffrement au repos, chiffres des conseils) — liste dans `docs/LOI25.md`. Deux corrections de contenu à confirmer : la réponse sur les frais du centre d'aide dit maintenant « aucuns frais de plateforme » (elle contredisait la page de prix) ; le paragraphe pour opérateurs est retiré de la page Sécurité publique.

Correction : les heures du 2026-12-16 inscrites plus tôt dans ces notes (13:00, 13:30, 15:00) étaient en avance ; les heures réelles sont environ 12:15, 12:20 et 12:30 (America/Toronto). Les deux notes Drive du jour portent encore 13:30 et 15:00 dans leur titre intérieur.
