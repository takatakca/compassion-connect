# REVERS CANADA — image Node SSR pour Coolify (build pack « Dockerfile »).
# Coolify construit l'image lui-même : cela sert aussi de build vérifié tant que
# GitHub Actions refuse de démarrer (facturation du compte, voir docs/BLOCAGES.md).

FROM oven/bun:1.3.2 AS build
WORKDIR /app

# Valeurs publiques injectées au build (Coolify : « Build Variable »).
# Jamais de secret serveur ici : tout VITE_* finit dans le JavaScript du navigateur.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_TURNSTILE_SITE_KEY
ARG VITE_APP_URL
ARG SOURCE_COMMIT
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
    VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY \
    VITE_TURNSTILE_SITE_KEY=$VITE_TURNSTILE_SITE_KEY \
    VITE_APP_URL=$VITE_APP_URL \
    VITE_RELEASE_SHA=$SOURCE_COMMIT \
    NITRO_PRESET=node-server

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Refuser une image de production sans configuration publique.
RUN for v in VITE_SUPABASE_URL VITE_SUPABASE_ANON_KEY VITE_APP_URL; do \
      eval "test -n \"\$$v\"" || { echo "Missing build value $v" >&2; exit 1; }; \
    done
RUN bun run build && bun run test && test -f .output/server/index.mjs

FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", ".output/server/index.mjs"]
