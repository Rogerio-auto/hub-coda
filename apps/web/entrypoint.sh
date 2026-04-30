#!/bin/sh
# -----------------------------------------------------------------------------
# Hub — apps/web production entrypoint.
# -----------------------------------------------------------------------------
# Fail-fast on missing env. Do NOT run migrations here — that is a separate
# deploy step performed by the migrate job so multiple web instances don't race.
# -----------------------------------------------------------------------------
set -eu

: "${NODE_ENV:?NODE_ENV must be set}"
: "${DATABASE_URL:?DATABASE_URL must be set}"
: "${NEXT_PUBLIC_SUPABASE_URL:?NEXT_PUBLIC_SUPABASE_URL must be set}"
: "${NEXT_PUBLIC_SUPABASE_ANON_KEY:?NEXT_PUBLIC_SUPABASE_ANON_KEY must be set}"

echo "[web] starting NODE_ENV=${NODE_ENV} PORT=${PORT:-3000}"
exec "$@"
