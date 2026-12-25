#!/usr/bin/env bash
set -euo pipefail
umask 077
mkdir .auth-lab
for key in POSTGRES_PASSWORD RUNTIME_PASSWORD MIGRATION_PASSWORD KC_PASSWORD SESSION_PASSWORD CLIENT_SECRET VAULT_KEY; do
  printf '%s=%s\n' "$key" "$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')"
done >.auth-lab/compose.env
mkdir .auth-lab/import
chmod 755 .auth-lab/import
