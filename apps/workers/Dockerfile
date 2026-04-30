# syntax=docker/dockerfile:1.7
# -----------------------------------------------------------------------------
# Hub — apps/workers (NestJS standalone, BullMQ processors)
# -----------------------------------------------------------------------------
# Multi-stage. Non-root user. No build tooling in the final image.
# Built FROM the monorepo root.
#
# Build:  docker build -f apps/workers/Dockerfile -t hub-workers .
# Run:    docker run --rm --env-file .env hub-workers
# -----------------------------------------------------------------------------

FROM node:22-alpine AS deps
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /repo

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc ./
COPY turbo.json tsconfig.base.json ./
COPY apps/workers/package.json apps/workers/
COPY packages/db/package.json packages/db/
COPY packages/shared/package.json packages/shared/
COPY packages/config/package.json packages/config/

RUN --mount=type=cache,id=pnpm,target=/root/.pnpm-store \
    pnpm install --frozen-lockfile --filter @hub/workers...

FROM node:22-alpine AS builder
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /repo
ENV NODE_ENV=production

COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/workers/node_modules ./apps/workers/node_modules
COPY . .

RUN pnpm --filter @hub/workers build

# Produce a deterministic, production-only node_modules the runtime can copy.
RUN pnpm deploy --filter=@hub/workers --prod /prod/workers

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    LOG_LEVEL=info

RUN addgroup -S app && adduser -S app -G app

COPY --from=builder --chown=app:app /prod/workers /app
COPY --from=builder --chown=app:app /repo/apps/workers/dist /app/dist
COPY --chown=app:app apps/workers/entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

USER app

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "process.exit(0)" || exit 1

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["node", "dist/main.js"]
