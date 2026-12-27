#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
lab(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml "$@"; }
# Refuse to reuse a copy containing prior evidence.
lab exec -T db createdb -U lab -T lab legal_test
lab exec -T db psql -X -v ON_ERROR_STOP=1 -U lab -d legal_test -c 'REVOKE ALL ON DATABASE legal_test FROM PUBLIC; GRANT CONNECT ON DATABASE legal_test TO clubefa_runtime,clubefa_migrator,clubefa_bff'
source .auth-lab/compose.env
export DATABASE_URL="postgresql://clubefa_runtime:$RUNTIME_PASSWORD@db/legal_test"
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@db/legal_test"
export SESSION_DATABASE_URL="postgresql://clubefa_bff:$SESSION_PASSWORD@db/legal_test"
lab exec -T -e DATABASE_URL -e MIGRATION_DATABASE_URL -e SESSION_DATABASE_URL kit node --test tests/legal.integration.cjs
