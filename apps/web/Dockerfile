# syntax=docker/dockerfile:1.7
# -----------------------------------------------------------------------------
# Hub — apps/web (Next.js 15, standalone output)
# -----------------------------------------------------------------------------
# Multi-stage. Non-root user. No dev tooling in the final image.
# Built FROM the monorepo root (the build context is the repo root, not
# apps/web — pnpm needs the workspace to hoist deps).
#
# Build:  docker build -f apps/web/Dockerfile -t hub-web .
# Run:    docker run --rm -p 3000:3000 --env-file .env hub-web
# -----------------------------------------------------------------------------

# ----- Stage 1: deps -----
FROM node:22-alpine AS deps
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /repo

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY turbo.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/db/package.json packages/db/
COPY packages/ui/package.json packages/ui/
COPY packages/shared/package.json packages/shared/
COPY packages/config/package.json packages/config/

RUN --mount=type=cache,id=pnpm,target=/root/.pnpm-store \
    pnpm install --frozen-lockfile --filter @hub/web...

# ----- Stage 2: builder -----
FROM node:22-alpine AS builder
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/web/node_modules ./apps/web/node_modules
COPY . .

RUN pnpm --filter @hub/web build

# ----- Stage 3: runtime -----
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME="0.0.0.0"

RUN addgroup -S app && adduser -S app -G app

# Copy the Next.js standalone bundle (it includes only the minimal node_modules
# needed to run). Assets and public files are copied separately.
COPY --from=builder --chown=app:app /repo/apps/web/.next/standalone /app/
COPY --from=builder --chown=app:app /repo/apps/web/.next/static /app/apps/web/.next/static
COPY --from=builder --chown=app:app /repo/apps/web/public /app/apps/web/public
COPY --chown=app:app apps/web/entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

USER app
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null 2>&1 || exit 1

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["node", "apps/web/server.js"]
