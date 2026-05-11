# REVERS CANADA — MochaHost Transfer Plan

This document describes how to migrate the project from the Lovable
TanStack Start template to a MochaHost-friendly Node.js deployment **later**,
once the app is feature-complete inside Lovable.

We are intentionally NOT doing this conversion now because it would break
the Lovable preview, which depends on the TanStack Start + Cloudflare Worker
toolchain.

---

## 1. Current state (Phase 1)

- Framework: TanStack Start (React 19) + Vite 7
- Routing: file-based under `src/routes/`
- Styling: Tailwind v4 via `src/styles.css`
- Backend: Supabase (your own project) via `@supabase/supabase-js`
- Payments: Stripe structure prepared (no live charges yet)
- Hosting target during build: **Lovable preview + Lovable Publish**
- Hosting target at the end: **MochaHost Node.js**

## 2. What MochaHost expects

MochaHost Node.js hosting expects:

- A Node app that listens on `process.env.PORT`
- A `start` script in `package.json` that boots that server
- Static frontend assets bundled into a single folder (typically `dist/`)
- An Express (or similar) server that serves `dist/` and falls back to
  `index.html` so React Router / SPA refresh works

## 3. The conversion (do this AFTER all features are built)

### Step A — Switch to a plain Vite SPA

1. Replace TanStack Start file-based routing with `react-router-dom`
   (or keep TanStack Router but in non-SSR mode).
2. Remove `@lovable.dev/vite-tanstack-config` from `vite.config.ts` and
   replace with the standard `@vitejs/plugin-react`.
3. Add a `src/main.tsx` entry that mounts `<App />` inside `<BrowserRouter>`.
4. Make sure `vite build` outputs to `dist/` with a real `index.html`.

> ⚠ This step will break the Lovable live preview. Do it on a branch, or
> only after you have downloaded the project from Lovable.

### Step B — Add `server.cjs`

Create `server.cjs` at the project root:

```js
const express = require("express");
const path = require("path");
const compression = require("compression");

const app = express();
app.use(compression());

const dist = path.join(__dirname, "dist");
app.use(express.static(dist, { maxAge: "1y", index: false }));

// SPA fallback — every unknown route returns index.html
app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`REVERS CANADA listening on ${port}`));
```

Install runtime deps:

```bash
npm install express compression
```

### Step C — Update `package.json`

```json
{
  "scripts": {
    "build": "vite build",
    "start": "node server.cjs"
  }
}
```

MochaHost will run `npm install`, then `npm run build` (you can do this
locally and upload `dist/`), then `npm start`.

### Step D — Environment variables on MochaHost

In the MochaHost Node.js control panel, set:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_STRIPE_PUBLISHABLE_KEY`
- `VITE_APP_URL` (your final domain)
- `STRIPE_SECRET_KEY` (only when you wire payments server-side)
- `SUPABASE_SERVICE_ROLE_KEY` (only for trusted admin tasks)

> `VITE_*` vars are read at **build time** — rebuild after changing them.
> `STRIPE_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are runtime-only
> and must NEVER be prefixed with `VITE_`.

### Step E — Avoiding 503 errors on MochaHost

A 503 almost always means MochaHost couldn't start the Node process. Check:

1. `package.json` `start` script exists and points to `server.cjs`.
2. The Node version configured in MochaHost matches what your app needs
   (use Node 20+).
3. `dist/index.html` exists after build — without it, Express has nothing
   to serve and the process may exit.
4. The app listens on `process.env.PORT`, NOT a hardcoded port.
5. `node_modules` is installed on the server (run `npm install --omit=dev`
   on MochaHost or upload `node_modules` if their plan requires it).
6. Logs: open the MochaHost Node app log to see the real crash reason.

## 4. Files that will change in the conversion

- `vite.config.ts` — drop Lovable preset, use `@vitejs/plugin-react`
- `src/router.tsx` — remove or replace with React Router setup
- `src/routes/__root.tsx` and `src/routes/*` — port content into
  `src/pages/*` + a single `App.tsx` with `<Routes>`
- `package.json` — add `start`, `express`, `compression`
- New: `server.cjs`
- Remove: `wrangler.jsonc`, Cloudflare-specific code

## 5. Deployment checklist for MochaHost

- [ ] `npm install` succeeds
- [ ] `npm run build` produces `dist/index.html`
- [ ] `npm start` listens on `process.env.PORT`
- [ ] Refreshing `/browse` returns the app, not a 404
- [ ] Supabase env vars are set in MochaHost
- [ ] Stripe keys are set (publishable in build env, secret in runtime env)
- [ ] Custom domain points to MochaHost

## 6. Recommended sequence

1. Finish all features inside Lovable (Phases 1–4).
2. Click **Publish** in Lovable to validate the app on `.lovable.app`.
3. Export / download the project.
4. On a separate branch, perform Steps A–C above.
5. Deploy to MochaHost and validate using Step E checklist.

This staged approach guarantees we never break the Lovable preview while
the app is being built.
