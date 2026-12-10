# Blocages — REVERS CANADA (compassion-connect)

Mis à jour le 2026-12-10 06:10 (America/Toronto). Signé Taktak. Un blocage = un geste humain ou une ressource manquante ; le reste du travail continue.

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
