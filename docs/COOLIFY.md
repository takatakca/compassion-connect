# REVERS CANADA — déploiement sur Coolify

Signé Taktak — 2026-12-05. Cible imposée par les règles de la flotte TAKATAK : **Coolify + PostgreSQL auto-hébergé**, LIVE seulement. Remplace la voie MochaHost/cPanel SSH (`MOCHAHOST_*.md`, job `deploy` du workflow), conservée pour l'historique mais plus la cible.

## 1. Application

- Coolify → *New Resource* → dépôt GitHub `takatakca/compassion-connect` (application GitHub native), branche `main`.
- Build pack : **Dockerfile** (fichier `Dockerfile` à la racine). Port exposé : `3000`.
- Health check : `GET /api/health` → `{"status":"ok","revision":"<SHA>"}`. Coolify passe `SOURCE_COMMIT` au build : la révision affichée doit égaler le SHA livré.
- Le build Docker exécute `bun install --frozen-lockfile`, `bun run build` **et** `bun run test` : une image qui ne passe pas les tests n'est jamais produite. Tant que GitHub Actions est bloqué (facturation, `docs/BLOCAGES.md` B-01), c'est la seule CI réelle.

## 2. Variables

Toutes les variables sont listées dans `.env.example`. Dans Coolify :

| Type Coolify | Variables |
| --- | --- |
| Build Variable (publique) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL`, `VITE_TURNSTILE_SITE_KEY` |
| Runtime (secrète) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `TURNSTILE_SECRET_KEY`, `APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL` |

Aucune valeur dans le dépôt, les notes ou les PR.

## 3. Base de données

- PostgreSQL **auto-hébergé sur Coolify** avec la couche compatible `supabase-js` (REST + Auth + Storage). Pas de Supabase Cloud, pas de MongoDB.
- Ordre : sauvegarde → `supabase/read-only-predeploy-audit.sql` → `schema.sql` + phases → hotfix (`campaign-privacy`, `donations-privacy`, `financial-rls`, `stripe-event-idempotency`, `withdrawal-reservation`, `kyc-profile-privilege`, `fundraiser-consent-migration`, `contact-privacy-topic`, `account-deletion-idempotency`, `contact-intake`) → relancer l'audit.
- Bucket Storage privé pour les pièces KYC (voir `kyc-profile-privilege-hotfix.sql`).

## 4. Stripe (LIVE seulement)

- Compte central unique de la flotte. Clé `sk_live_`/`rk_live_` seulement : en production, l'application **refuse une clé test** (paiements désactivés) et **ignore tout événement `livemode=false`** (`src/lib/stripe-mode.ts`).
- Endpoint webhook live : `https://<domaine>/api/public/stripe/webhook`, événements `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`. Ne jamais supprimer/renouveler une clé existante.

## 5. Courriel

SMTP existant seulement (`src/lib/smtp.server.ts`, sans dépendance). 465 = TLS implicite ; 587 = STARTTLS obligatoire (l'envoi est refusé sans TLS). Resend retiré.

## 6. Preuve en direct (définition de « livré »)

1. `curl https://<domaine>/api/health` → `status=ok` et `revision` = SHA de `main`.
2. Pages `/`, `/browse`, `/fundraiser/<id>` en 200.
3. Un don LIVE réel de faible montant, approuvé par Matt (c'est un paiement : oui explicite requis), puis vérification : ligne `donations` `succeeded`, événement Stripe journalisé une fois, courriel SMTP reçu, remboursement LIVE et statut `refunded` reconcilié.
