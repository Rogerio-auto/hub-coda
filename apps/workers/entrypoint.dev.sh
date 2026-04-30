#!/bin/sh
# -----------------------------------------------------------------------------
# apps/workers dev entrypoint — hot reload via tsx watch. Never used in prod.
# -----------------------------------------------------------------------------
set -eu
exec pnpm --filter @hub/workers dev
