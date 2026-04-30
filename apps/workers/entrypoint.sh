#!/bin/sh
# -----------------------------------------------------------------------------
# Hub — apps/workers production entrypoint.
# -----------------------------------------------------------------------------
set -eu

: "${NODE_ENV:?NODE_ENV must be set}"
: "${DATABASE_URL:?DATABASE_URL must be set}"
: "${REDIS_URL:?REDIS_URL must be set}"

echo "[workers] starting NODE_ENV=${NODE_ENV} LOG_LEVEL=${LOG_LEVEL:-info}"
exec "$@"
