# Work log

- 2026-10-14 | GPT-6 | main | active | Complete server-only campaign moderation, donor refund verification, payout status restrictions, financial RLS script and Node SSR smoke | validate latest CI, update handoff SHA, identify verified REVERS database/host for deployment
- 2026-10-14 | GPT-6 | main | active | Migrate campaign public reads and editor to safe allowlisted server workflows; provide RLS and webhook index SQL | verify CI; complete docs handoff and keep live migrations gated
- 2026-10-14 | GPT-6 | main | done | Node SSR compilation validated; fixed hidden artifact upload; isolated notification server helpers; implemented optional idempotent Resend confirmations | Confirm latest GitHub build/artifact, configure REVERS production secrets, verify RLS on correct database, validate deployment and live payments
- 2026-10-14 | GPT-6 | main | done | Repair CI JSX and CSV escaping; wire production build vars; add donation RLS hotfix script | Validate build run and apply SQL only to verified REVERS project

- 2026-10-14 | GPT-6 | main | done | Secure donation RPCs and signed Stripe webhooks; configure Node SSR build and gated GitHub auto-deploy | Set production deployment vars/secrets and verify GitHub Actions, database RLS, Stripe test payments and live domain

- 2026-10-09 | Lovable | current workspace | active | Apply approved cinema visual direction to REVERS CANADA, presentation only | visual QA and preserve existing flows

- 2026-10-08 | Lovable | current workspace | done | Delivered four reviewed visual concepts using existing REVERS imagery; no application code | user may request more visual variations

Newest first, one line per piece of work. Rule: `AGENTS.md` › Work log rule.
Format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

- 2026-10-08 | claude (owner setup) | default branch | done | Added the work log rule, this log and the stop reminder | every agent follows AGENTS.md › Work log rule
