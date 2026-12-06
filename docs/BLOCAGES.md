# Blocages — REVERS CANADA (compassion-connect)

Mis à jour le 2026-12-05 22:55 (America/Toronto). Signé Taktak. Un blocage = un geste humain ou une ressource manquante ; le reste du travail continue.

| ID | Blocage | Preuve | Geste requis | Qui |
| --- | --- | --- | --- | --- |
| B-01 | GitHub Actions ne démarre aucun job depuis le 2026-10-14 (`runner_id=0`, 0 étape). | Annotation officielle du run 38950308020 : « The job was not started because recent account payments have failed or your spending limit needs to be increased. » | Régler la facturation/limite GitHub du compte `takatakca` = **achat** → oui explicite de Matt. Contournement sans achat : le build Docker de Coolify exécute build + tests (`docs/COOLIFY.md`). | Matt |
| B-02 | Aucune application Coolify ni base PostgreSQL REVERS identifiée. | Aucune trace dans le dépôt ni dans les notes Drive lues le 2026-12-05. | Créer/pointer l'application Coolify et la base PostgreSQL auto-hébergée REVERS ; fournir les variables via Coolify (jamais dans le dépôt). | Agent avec accès Coolify (jeton existant) |
| B-03 | Migrations SQL jamais appliquées. | `docs/TASK_QUEUE.md` P0. | Après B-02 : sauvegarde, audit lecture seule, migrations, audit. | Agent Coolify |
| B-04 | Aucune preuve en direct du parcours de don/remboursement. | Issue #1 (fermée) demandait une validation humaine. | Un don LIVE de faible montant + remboursement = paiement réel → oui de Matt pour cet item. | Matt |
| B-05 | Textes des 4 déclarations légales non validés juridiquement. | `docs/TASK_QUEUE.md`. | Relecture conformité. | Matt / conseiller |
| B-06 | `bun run typecheck` et `bun run build` non exécutables dans la session du 2026-12-05 (aucun accès réseau pour installer les dépendances). | Session Taktak. | S'exécutent dans le build Docker de Coolify. | — |
