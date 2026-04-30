#!/bin/sh
# -----------------------------------------------------------------------------
# apps/web dev entrypoint — hot reload. NEVER used in production.
# -----------------------------------------------------------------------------
set -eu

echo "[web-dev] waiting for postgres at ${DATABASE_URL:-unset}..."
echo "[web-dev] starting Next.js in dev mode with Turbopack"
exec pnpm --filter @hub/web dev
