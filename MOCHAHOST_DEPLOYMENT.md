> **Update (2026-10-14):** This is the historical Cloudflare export plan, not the current build configuration. The default `vite.config.ts` now targets Node via Nitro. Consult [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md) for the build, deployment gate, production secrets, and verification steps. No live server migration has been confirmed yet.

# REVERS CANADA — MochaHost Deployment Guide

## Phase 4 Final Decision: Option D — Export branch + documented conversion

**The current Lovable project cannot be deployed to MochaHost as-is.**
The app runs on TanStack Start built for Cloudflare Workers
(`@cloudflare/vite-plugin`, `wrangler.jsonc`, `src/server.ts`). MochaHost
runs Node.js — not a Workers runtime — so the build output is not
compatible without changes.

To preserve the Lovable preview AND ship to MochaHost, follow this
**post-export conversion** procedure on a separate branch / downloaded copy
of the project. Do NOT apply these changes inside Lovable — they will
break the preview.

---

## 1. Architecture Audit (current state)

| Concern | Current | MochaHost-ready? |
|---|---|---|
| Build target | Cloudflare Worker (`@cloudflare/vite-plugin`) | No — needs Node target |
| SSR entry | `src/server.ts` (Worker fetch handler) | No — needs Node listener |
| Page routes | TanStack file-based (`src/routes/`) | Yes (kept) |
| Server functions | `createServerFn` (TanStack Start) | Yes if we keep TanStack Start in Node mode |
| Stripe webhook | `src/routes/api/public/stripe.webhook.ts` | Yes (kept; URL stays the same) |
| Supabase clients | Browser + admin (`*.server.ts`) | Yes (env-driven) |
| Env vars | `import.meta.env.VITE_*` (client) + `process.env.*` (server) | Yes |

What breaks on MochaHost without conversion:
- `wrangler.jsonc` and the Cloudflare plugin produce a Worker bundle, not
  a Node server.
- `src/server.ts` exports a Worker `fetch` handler, not an HTTP listener.
- There is no `start` script that boots a Node process.

---

## 2. Recommended Strategy

**Option D — export branch.** Keep the Lovable preview alive (TanStack
Start + Cloudflare). On a separate branch / on the MochaHost copy:

1. Remove the Cloudflare plugin and `wrangler.jsonc`.
2. Switch the TanStack Start preset to its Node server output, OR wrap
   the SSR handler in an Express server.
3. Add `server.cjs` listening on `process.env.PORT`.
4. Upload the built `.output/` (Node preset) plus `server.cjs` to MochaHost.

This keeps every Phase 1–3B feature (auth, fundraisers, donations,
Stripe webhook, withdrawals, admin moderation) intact.

> Why not convert in-place: removing `@lovable.dev/vite-tanstack-config`,
> the Cloudflare plugin, and `src/server.ts` immediately breaks the
> Lovable preview, which is the whole reason we picked Option D last
> turn.

---

## 3. Post-Export Conversion Steps (run on the MochaHost copy)

### 3.1 Install Node server deps

```bash
npm install express compression
npm install --save-dev @types/express @types/compression
```

### 3.2 Replace `vite.config.ts`

Drop the Lovable preset and Cloudflare plugin. Use TanStack Start's
default Node preset:

```ts
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({ target: "node-server" }),
    viteReact(),
  ],
});
```

### 3.3 Delete Cloudflare-only files

- `wrangler.jsonc`
- `src/server.ts` (the Worker entry — TanStack Start's Node preset
  generates its own listener at `.output/server/index.mjs`)

### 3.4 Add `server.cjs` (only if NOT using TanStack Start's built-in
node-server output — pick one or the other)

```js
// server.cjs — used only if you converted to a plain Vite SPA (Option B)
const express = require("express");
const compression = require("compression");
const path = require("path");

const app = express();
app.use(compression());

const dist = path.join(__dirname, "dist");
app.use(express.static(dist, { maxAge: "1y", index: false }));
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`REVERS CANADA listening on :${port}`));
```

> **Recommended**: keep TanStack Start with the `node-server` preset
> instead of going SPA. That preserves `createServerFn` (donations,
> withdrawals) and `/api/public/stripe/webhook` without rewriting them.

### 3.5 Update `package.json` scripts

```json
{
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "start": "node .output/server/index.mjs",
    "typecheck": "tsc --noEmit",
    "verify": "tsc --noEmit && vite build"
  }
}
```

(If you went the SPA + Express route from 3.4: `"start": "node server.cjs"`.)

---

## 4. Environment Variables (MochaHost control panel)

### Frontend (build-time — must be set BEFORE `npm run build`)

| Var | Example |
|---|---|
| `VITE_SUPABASE_URL` | `https://xxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOi...` |
| `VITE_APP_URL` | `https://reverscanada.com` |

### Server (runtime)

| Var | Notes |
|---|---|
| `SUPABASE_URL` | Same as above (no VITE prefix) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret — never expose** |
| `STRIPE_SECRET_KEY` | Live key for production |
| `STRIPE_WEBHOOK_SECRET` | From Stripe Dashboard webhook endpoint |
| `APP_URL` | `https://reverscanada.com` |
| `NODE_ENV` | `production` |
| `PORT` | Provided by MochaHost — do NOT hardcode |

---

## 5. Stripe Webhook Setup

**Endpoint URL** (set in Stripe Dashboard → Developers → Webhooks):

```
https://reverscanada.com/api/public/stripe/webhook
```

**Events to enable:**
- `checkout.session.completed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

**Verification:** the route already validates the signature against
`STRIPE_WEBHOOK_SECRET`. No code change needed.

**Test:**
```bash
stripe listen --forward-to https://reverscanada.com/api/public/stripe/webhook
stripe trigger checkout.session.completed
```

Common errors:
- `400 invalid signature` → wrong `STRIPE_WEBHOOK_SECRET` for the
  environment (test vs live).
- `503` → MochaHost Node process isn't running (see §8).
- Donation never marked paid → check `transaction_logs` table for the
  event id (idempotency record).

---

## 6. Supabase Production Checklist

- [ ] Run `supabase/schema.sql` in Supabase SQL editor
- [ ] Confirm tables: `profiles`, `user_roles`, `campaigns`,
      `campaign_updates`, `donations`, `transaction_logs`,
      `withdrawal_requests`
- [ ] Confirm storage bucket `campaign-images` (public read)
- [ ] Confirm RLS enabled on all user-data tables
- [ ] Confirm `handle_new_user` trigger on `auth.users`
- [ ] Confirm `recalc_campaign_totals` trigger on `donations`
- [ ] Confirm `calculate_available_balance(uuid)` function exists
- [ ] Confirm `receipt_seq` sequence exists
- [ ] Grant yourself admin:
      `insert into user_roles(user_id, role) values ('<your-uuid>', 'admin');`

---

## 7. Build Verification (run on the export branch)

```bash
npm install
npm run typecheck
npm run build
ls -la .output/server/index.mjs   # node-server preset
# OR: ls -la dist/index.html      # SPA preset
npm start
curl -I http://localhost:3000     # expect 200
```

---

## 8. MochaHost Deploy Steps

1. SSH / cPanel → Setup Node.js App
2. **Node version**: 20.x or newer
3. **Application root**: project folder
4. **Application startup file**: `.output/server/index.mjs` (or
   `server.cjs` for SPA mode)
5. Upload project files (excluding `node_modules`, `.output`, `dist`)
6. Run `npm install --omit=dev`
7. Run `npm run build` (with all `VITE_*` env vars set)
8. Add all env vars from §4 in the cPanel Node app settings
9. Click **Restart** in cPanel
10. Open the live URL

### Troubleshooting 503

| Symptom | Cause | Fix |
|---|---|---|
| 503 immediately | Node process didn't start | Check cPanel "Node app log" |
| 503 after deploy | Wrong startup file | Point to `.output/server/index.mjs` |
| 503 + `EADDRINUSE` | Hardcoded port | App must use `process.env.PORT` |
| 503 + `Cannot find module` | Missing `npm install` | Run install on the server |
| 503 + missing env | `process.env.X undefined` | Add var, restart |
| Refresh `/browse` → 404 | SPA fallback missing | Use node-server preset OR fix Express catch-all |

---

## 9. End-to-End Smoke Test (after deploy)

- [ ] Homepage loads at `https://reverscanada.com/`
- [ ] `/browse` shows campaigns
- [ ] `/signup` creates an auth user and `profiles` row
- [ ] `/login` works; header shows user
- [ ] `/start` wizard publishes a draft campaign
- [ ] Admin approves campaign in `/admin/campaigns`
- [ ] `/fundraiser/<id>` shows the campaign with donate button
- [ ] Stripe test donation completes → returns to `/donation/success`
- [ ] Webhook fires; `donations.payment_status='succeeded'`
- [ ] `campaigns.raised_amount` updated by trigger
- [ ] Organizer sees the donation in `/dashboard/donations`
- [ ] Withdrawal request appears in `/admin/withdrawals`
- [ ] Admin approves → status updates

---

## 10. Final Report

**Q: Is the Lovable project directly deployable to MochaHost now?**
**A: No.** The Cloudflare-Worker build target is the blocker.

**Safest path:** Option D — keep Lovable preview running, perform the
conversion in §3 on a downloaded / branched copy, then deploy that copy
to MochaHost.

**Files added this turn:**
- `MOCHAHOST_DEPLOYMENT.md` (this file)

**Files unchanged (preserves preview):**
- `vite.config.ts`, `wrangler.jsonc`, `src/server.ts`,
  `package.json` scripts, all routes, all server functions.

**Remaining risks:**
- TanStack Start's `node-server` preset must be verified against
  MochaHost's Node version (use Node 20+).
- MochaHost shared hosting may not support long-running Node processes
  for some plans; confirm Node app hosting is enabled.
- If MochaHost cannot run TanStack Start's Node output, fall back to the
  SPA + Express path in §3.4 — but you lose `createServerFn` and must
  move Stripe checkout creation + webhook to a separate Express route or
  Supabase Edge Function.

**Next prompt to run after this:** the final pre-upload audit prompt
referenced in the project plan.
