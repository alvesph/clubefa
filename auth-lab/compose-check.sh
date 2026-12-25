#!/usr/bin/env bash
# Validate the templates, never interpolate or print environment values.
set -euo pipefail
cd "$(dirname "$0")/.."
for rev in 4a7d40b9f11af01b099d997ecb832b93f9065f7b HEAD; do
  git show "$rev:compose.auth.yaml" | awk '
  /(PASSWORD|SECRET|VAULT_KEY|DATABASE_URL): / {
    total++
    if ($2 !~ /^(postgresql:\/\/clubefa_(runtime|bff):)?\$\{[A-Z_]+:\?\}(@db\/lab)?$/ || NF!=2) exit 1
    if ($1 ~ /DATABASE_URL/) urls++
  }
  END { if (total!=11 || urls!=2) exit 1 }'
  test -z "$(git ls-tree -r --name-only "$rev" -- .auth-lab)"
  echo "PASS $rev: 11 required references, 2 URLs, no tracked lab secrets directory"
done
