# REVERS CANADA — production readiness and GitHub handoff

Last updated: 2026-10-14. This file supersedes the *architecture* portion of `MOCHAHOST_DEPLOYMENT.md`. Current product name in code: **REVERS CANADA** (repository `takatakca/compassion-connect`). Confirm any REVEPERE rename separately rather than changing payment domains blindly.

## What changed

- Default `vite.config.ts` uses **TanStack Start + Nitro (Node server)**. Keep SSR, server functions, Supabase service-role boundaries and Stripe webhook routing. Run `bun run build`; expected server entry `.output/server/index.mjs`; startup command `node .output/server/index.mjs`.
- GitHub workflow `.github/workflows/revers-node.yml` builds and typechecks on each push to main and uploads the built output. **Deploy is intentionally gated** by `REVERS_ENABLE_AUTO_DEPLOY=true` until the correct cPanel application and SSH identity are configured.
- Public donation and organizer RPC privacy guards and webhook signature verification are mandatory.
- Sample fundraiser cards are labeled as demo data when Supabase is not configured; production must not display sample donations as real.

## One-time GitHub Actions configuration

Create these **repository variables** in Settings → Secrets and variables → Actions → Variables:

| Variable | Value |
| --- | --- |
| `REVERS_ENABLE_AUTO_DEPLOY` | `true` only **after** reviewing the target environment |
| `REVERS_PRODUCTION_SSH_PORT` | SSH port (for example `22`) |
| `REVERS_PRODUCTION_APP_ROOT` | Existing **absolute** cPanel Node app root (do not guess it) |
| `REVERS_PRODUCTION_URL` | Real HTTPS production website URL |

Create these **repository secrets** in Actions → Secrets:

- `REVERS_PRODUCTION_HOST` (actual SSH server)
- `REVERS_PRODUCTION_USER` (actual SSH account)
- `REVERS_PRODUCTION_SSH_PRIVATE_KEY` (deployment key with minimum required access)
- `REVERS_PRODUCTION_KNOWN_HOSTS` (verified known_hosts entry; verify fingerprint independently)

The deploy job only writes `$APP_ROOT/.output/` using rsync, touches `$APP_ROOT/tmp/restart.txt`, and checks the HTTPS site. It does **not** modify a database, create Stripe payments, write production secrets, change DNS, or recreate the cPanel Node application. No claim that production is live can be made solely from a green build.

## cPanel Node application setup

- Use Node.js 20+ (22 recommended where available). Point startup to `.output/server/index.mjs`, using the `PORT` supplied by hosting. Configure the application's root consistently with the GitHub variable.
- Server environment variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `TURNSTILE_SECRET_KEY`, `APP_URL`, `NODE_ENV=production`. Keep these outside GitHub build logs and browser code.
- Build-time public variables (set in GitHub Actions **before** build, if required by your environment): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_TURNSTILE_SITE_KEY`, `VITE_APP_URL`. They are public values, never service-role or Stripe secret keys.
- The build job reads GitHub repository variables `REVERS_VITE_SUPABASE_URL`, `REVERS_VITE_SUPABASE_ANON_KEY`, and `REVERS_VITE_TURNSTILE_SITE_KEY`; `VITE_APP_URL` comes from `REVERS_PRODUCTION_URL`. When auto-deploy is enabled, the build fails safely if any is missing. Public values are compiled into the frontend bundle; never set these to secrets.
- **RLS deployment:** run `supabase/donations-privacy-hotfix.sql` manually against the verified REVERS Supabase project after backing up the database; this removes the legacy public SELECT policy that exposes private donor columns via the Data API. Updating the GitHub schema file alone does not change an existing database. At the time of this handoff, no connected Supabase project is clearly named REVERS, so this SQL has **not** been applied to a live database.
- Production Stripe must register `https://YOUR-VERIFIED-DOMAIN/api/public/stripe/webhook`; the webhook requires a valid Stripe signature and fails closed without the secret.
- Preserve the existing live site/database until the new deployment is confirmed. Database schema and RLS migrations must be independently verified and backed up.

## Transactional donation emails

The previous placeholder logger has been replaced by an optional server-side Resend integration. To enable donor payment confirmations, configure **server-only** `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (a verified sending address) in the deployed Node application. Never publish them with a `VITE_` prefix. Responses include a stable `Idempotency-Key` per donation to avoid duplicate emails on retried Stripe events. The payment webhook can succeed without email delivery configured; email delivery errors are logged without donor PII and should be monitored separately. These are **payment confirmations**, not charitable tax receipts.

The donations schema still exposes organizer contact columns via its legacy public campaign read policy. Restrict direct PostgREST access to those columns and migrate public campaign discovery to an explicit safe server-side projection before collecting real personal data. Verify this against the live database and its application clients before applying further privilege changes.

## Checks still required before accepting real donations

1. Confirm active domain, DNS, server, cPanel Node app startup, configured runtime vars and SSL.
2. Confirm required tables, donation status triggers, RLS, storage policy, admin grants, payout permissions, idempotency and refund accounting.
3. Confirm GitHub workflow **build** and **deploy** jobs succeed and inspect the application logs.
4. Verify sign-in, campaign approval, donors' anonymity, Stripe *test* checkout and signed webhook events, receipts, refunds, withdrawal approval and security limits. Then separately plan live-mode cutover.

Never claim that donations, payouts or production are fully functional until these checks are completed.

## Campaign privacy / webhook idempotency follow-up

GitHub sources now limit the public campaign payload to `src/lib/public-campaign.ts`, and campaign editing calls an owner-verified server function `updateCampaignDetails`. On the verified REVERS Supabase project, apply `supabase/campaign-privacy-hotfix.sql` after backup; it removes browser-write permissions to campaigns and grants only safe read columns. Until it is applied, the *live* database may still reveal private organizer columns via raw PostgREST. No live database was identified for REVERS, and no SQL was applied.

Stripe's `transaction_logs.reference_id` must be UNIQUE for `onConflict: "reference_id"` upserts. Review duplicates first, then apply `supabase/stripe-event-idempotency-hotfix.sql`; do not delete financial events automatically. This is not yet applied to a live database.

## Financial control and runtime smoke additions
- Moderation now uses an admin-checked server function; direct browser campaign writes are intentionally removed from the code.
- Stripe checkout attaches authenticated donor IDs where available; guest donations remain guest donations.
- Refund requests require donor ownership; `processed` requires a full Stripe refund confirmed for the same PaymentIntent.
- Partial refunds no longer claim a full refund; manual reconciliation blocks withdrawal requests until supported.
- `calculateAvailableBalance` no longer double-subtracts donations already marked refunded. Concurrency and pending withdrawal reservation require a transactional ledger before real payouts.
- `supabase/financial-rls-hotfix.sql` removes browser write permissions to payout/refund tables. **Never run it on an unrelated TAKATAK project.**
- CI now includes the built application's startup plus HTTP smoke checks of home/browse. Confirm run result, not merely that YAML exists.
- Real payout provider/Stripe Connect is not configured; marking withdrawals `paid` is intentionally unavailable.

## CI observation — October 14, 2026
GitHub Actions run **38615303445** succeeded on commit `9688547a21705b504e67332cc904609be73c3f6d` for typechecking, building the Nitro Node server, starting it, fetching `/` and `/browse`, and publishing the build artifact. The gated production deployment job was skipped. Live database migrations, payment-provider validation and verified hosting deployment remain outstanding.


## October 14 next-session readiness
GitHub Actions run **38622312723** passed for code revision `e9170bd9b47f12ff25e2ee70d10c0859c1a4dc63`: Bun frozen install, Nitro build, TypeScript, payment-state regression tests, HTTP page smoke, and health response matching the exact build SHA. Deployment was skipped.
Atomic withdrawal reservations are implemented in `supabase/withdrawal-reservation.sql`, and the updated server API intentionally fails closed if the verified REVERS database has not yet applied it. Public `GET /api/health` is a liveness and release identity check, not a guarantee that Stripe or Supabase credentials work.
The gated deploy workflow now stages a bundle, backs up the previous output, activates, checks the live SHA and reverts if health fails and an earlier bundle exists. No production environment or live payments were validated in this session.


## Verified latest code CI
Build `fa77c8ea8ad5d2c09b380879308cbfe37767037f` completed successfully in GitHub Actions [38622862591](https://github.com/takatakca/compassion-connect/actions/runs/38622862591), including application compilation, TypeScript, payment-state tests, health revision smoke and artifact publication. The production deploy job was skipped. Read-only Render workspace discovery showed no compassion-connect service; connected Supabase project names did not identify REVERS. The environment and Stripe/Resend integration still require real validation before publishing payments.


## Final verification: exact CAD-cent payments and withdrawals
The code commit `b4dcc3ace3859155bb0bac6124b3584bcb6cd249` passed GitHub Actions [38623298207](https://github.com/takatakca/compassion-connect/actions/runs/38623298207): build, TypeScript, Bun payment-state tests, HTTP smoke and SHA health check succeeded. The deployment job was skipped. Donation amounts, platform tips and withdrawal requests now reject fractional cents, with matching SQL validation in `supabase/withdrawal-reservation.sql`. No actual REVERS database or host was changed.


## KYC evidence approval and database audit (2026-10-14)
Server-side verification requests now bind optional campaign IDs to the requesting organizer. Uploaded evidence must exist in private Supabase Storage and match a strictly scoped user/request file path, size and MIME. Admin-only RPCs expose short-lived signed previews and record audited document review decisions. Approving a verification request requires an approved document, checked against Storage again. Unpublished campaigns do not expose KYC statuses through public RPCs.
A read-only audit script `supabase/read-only-predeploy-audit.sql` is available for the **verified** REVERS database to inspect grants, RLS and Stripe event duplicates. It has NOT been executed; no production Supabase or Node target has been verified.


## Final runner incident (2026-10-14)
Application and KYC/security audit SHA `2fe5f680314f724d6fad87d2df6f3b84fcb1c915` built and passed checks in Actions `38625412468`. Later documentation-only SHA `5610a94dcd813d83bd31a0f18ac07656cc4583b0` did NOT get a successful CI: run `38625674805` failed before allocating a functioning runner, with no job steps or usable logs, including a single targeted re-run. Runner quota/permissions/provider status remain unverified. No actual deployment or DB change occurred.


## October 15, 2026 security findings and blockers
Fresh Supabase schema and `supabase/kyc-profile-privilege-hotfix.sql` now deny direct browser writes to profiles, verification requests and verification documents. Storage uploads are scoped to open, owned verification requests. Server risk scoring is admin-only, and KYC identity decisions no longer imply email verification. Static policy assertions passed (23 checks). **No production DB migration has been run**, and GitHub Actions jobs for this day's commits fail before runner assignment; no current-sha build validation or deployment can be claimed. The verified REVERS database, Node host, payment setup and six migrations remain deployment dependencies.


## Fundraiser consent readiness (2026-10-15)
Saved fundraiser draft details are validated on the server; four legal assertions, policy version, organizer and timestamp are stored with the status transition. Admin approval fails without matching consent evidence. Existing pending fundraisers can renew consent through a server-authenticated dashboard workflow. New SQL migration: `supabase/fundraiser-consent-migration.sql` (not executed). Ten code wiring/static checks passed; last GitHub Actions run failed before runner execution, so **full CI and production remain unverified**.


## Financial reconciliation code cycle — 2026-10-16
Code revision `39a1f2c03fa0ad1bb8117ac381aa51ea768a6bfb` includes Stripe signed checkout total/CAD reconciliation, current PaymentIntent charge refund review, and partial refund settlement accounting. Admin moderation returns only a recorded-consent flag and disables unsupported actions. 12 source-level assertions passed; GitHub Actions run 38949654973 failed before any job step (runner_id=0) so the new tests/build and actual integrations were **not** verified. Deployment remains skipped, real REVERS database/host unknown, financial and KYC migrations unapplied.


## Stripe webhook write race remediation — 2026-10-16
Code SHA `13aaadd4d4cc5ef558c6450c0fa8d778fa433f1c` replaces Checkout's unconditional donation upsert with conditional updates and unique-session inserts, protecting refunded records from concurrent late deliveries. New source-level regression test `tests/stripe-webhook-concurrency.test.ts` was added. Eleven GitHub source invariants passed. Actions 38950126897 returned failure and did not prove a build/test pass. No financial integrations, database migrations or live deploy were performed.
