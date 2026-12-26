#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml \
  run --rm --no-deps -T --entrypoint node api - < auth-lab/http-limits.cjs
