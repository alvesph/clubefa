#!/usr/bin/env bash
# Reuse the locked @fontsource/inter files and their license. No registry or CDN.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .auth-lab/fonts
docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml exec -T kit \
  tar -C node_modules/@fontsource/inter -cf - LICENSE files/inter-latin-{400,500,600,700}-normal.woff2 |
  tar --no-same-owner -xf - -C .auth-lab/fonts
