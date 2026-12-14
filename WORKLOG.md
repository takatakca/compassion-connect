# Work log

- 2026-12-14 | GPT-6.2 Chat | taktak/loi25-confidentialite → PR #3 | active | Succession from SC4NNER (active PR #14); scoped homepage search/hero accessibility and localization, two-phase release check | No main merge/deploy or financial activity; verify branch and public domain separately.

- 2026-12-11 | Taktak (Claude) | taktak/loi25-confidentialite → PR #3 | PR #3 (CI verte 48894527840 sur 587c5f9, 48 tests ; non fusionnée : texte légal à approuver par Matt, B-11) | Loi 25 : politique FR/EN/ES, responsable nommé, sélecteur 3 langues, export et demande de suppression du compte, mentions sous les formulaires, conditions en français ; constat B-10 | oui de Matt sur le texte puis fusion ; B-07, B-08
- 2026-12-10 | Taktak (Claude) | main | blocked: B-07 domaine (Matt) et B-08 accès Coolify, reconfirmés en direct | Reconfirmation des deux blocages + analyse de concurrent direct (docs/CONCURRENCE.md) | décision de domaine et accès Coolify, puis docs/COOLIFY.md
- 2026-12-06 | Taktak (Claude) | main | blocked: navigateur/Coolify non connectés, domaine et secrets LIVE à fournir | Déploiement LIVE sur Coolify | voir docs/BLOCAGES.md B-02, B-07, B-08
- 2026-12-05 | Taktak (Claude) | taktak/coolify-smtp-live → PR #2 | done: fusionnée 690aecf (revue APPROVE, CI 47684522867 + main 47684676322 vertes) | SMTP au lieu de Resend, LIVE seulement (clé/événements test refusés), Dockerfile + docs/COOLIFY.md, cause CI = facturation GitHub; tests 33/33 | feu vert de Matt, puis app Coolify + PostgreSQL REVERS (docs/BLOCAGES.md)
- 2026-10-16 | GPT-6 | main | done | Replace Checkout donations upsert with conditional update or unique insert to preserve concurrent refund decisions | GitHub source static financial invariant checks 11/11; Actions 38950126897 failed before runner steps; sandbox race tests and production still blocked
- 2026-10-16 | GPT-6 | main | done | Validate signed Stripe Checkout CAD total against charge, reconcile delayed/refunded events, improve moderator consent status/actions | 12 source-level checks passed; CI run 38949654973 failed before runner allocation; leave deploy gated until production verified
- 2026-10-15 | GPT-6 | main | done | Validate saved draft before submission, persist 4 legal consents atomically, enforce admin approval consent and permit legacy pending owners to renew consent | 10 structural checks pass; GitHub runner jobs fail before starting; migrate only verified REVERS database and run full CI
- 2026-10-15 | GPT-6 | main | done | Close critical KYC/profile direct PostgREST write loophole, restrict Storage uploads by owned open request and produce safe migration; admin-only risk RPC; identity-email separation | 23 static checks passed; GitHub-hosted runners fail pre-start; apply SQL only on verified REVERS DB
- 2026-10-14 | GPT-6 | main | blocked | CI on documentation-only SHA 5610a94d failed before job steps twice, runner_id 0 and no logs; last application/audit SHA 2fe5f680 had a successful build | investigate GitHub Actions annotations and runner allocation/quotas; do not retry blindly or claim production deployed
- 2026-10-14 | GPT-6 | main | done | Enforce KYC campaign ownership and private object checks; add admin document preview, review/audit, approved-evidence guard and read-only SQL preflight | CI 38625233998 success on KYC; confirm final docs CI; live Supabase/hosting still unverified
- 2026-10-14 | GPT-6 | main | done | Enforce cent-exact donation/tip/withdrawal amounts, align PostgreSQL reservation, add regression test; verified CI 38623298207 | blocked: identify live REVERS Supabase and host, apply migrations after backup, run live integration tests, deploy and verify SHA
- 2026-10-14 | GPT-6 | main | done | Confirm async Stripe donation email, validate refund state and remove PII logging; CI build/test/health success 38622862591 | Await verified REVERS Supabase project/host; apply staged migrations and validate live provider flows
- 2026-10-14 | GPT-6 | main | done | Atomic withdrawal reservations, reordered Stripe event reconciliation, unit tests, revision-aware health and rollback release deployment | CI run 38622312723 success; blocked on confirmed REVERS database, credentials and domain
- 2026-10-14 | GPT-6 | main | done | Secure campaign moderation, donor refund and payout states; verified Node build, SSR HTTP smoke and artifact on 9688547a | blocked: verify actual REVERS Supabase project and hosting then apply reviewed migrations and deploy
- 2026-10-14 | GPT-6 | main | done | Migrate campaign public reads and editor to safe allowlisted server workflows; provide RLS and webhook index SQL | verify CI; complete docs handoff and keep live migrations gated
- 2026-10-14 | GPT-6 | main | done | Node SSR compilation validated; fixed hidden artifact upload; isolated notification server helpers; implemented optional idempotent Resend confirmations | Confirm latest GitHub build/artifact, configure REVERS production secrets, verify RLS on correct database, validate deployment and live payments
- 2026-10-14 | GPT-6 | main | done | Repair CI JSX and CSV escaping; wire production build vars; add donation RLS hotfix script | Validate build run and apply SQL only to verified REVERS project

- 2026-10-14 | GPT-6 | main | done | Secure donation RPCs and signed Stripe webhooks; configure Node SSR build and gated GitHub auto-deploy | Set production deployment vars/secrets and verify GitHub Actions, database RLS, Stripe test payments and live domain

- 2026-10-09 | Lovable | current workspace | active | Apply approved cinema visual direction to REVERS CANADA, presentation only | visual QA and preserve existing flows

- 2026-10-08 | Lovable | current workspace | done | Delivered four reviewed visual concepts using existing REVERS imagery; no application code | user may request more visual variations

Newest first, one line per piece of work. Rule: `AGENTS.md` › Work log rule.
Format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

- 2026-10-08 | claude (owner setup) | default branch | done | Added the work log rule, this log and the stop reminder | every agent follows AGENTS.md › Work log rule
