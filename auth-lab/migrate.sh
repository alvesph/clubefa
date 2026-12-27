#!/usr/bin/env bash
set -euo pipefail
# Exclusively for the new lab, never the default Compose project.
cd "$(dirname "$0")/.."
compose=(docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml)
set -a
source .auth-lab/compose.env
set +a
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@db/lab"
"${compose[@]}" exec -T -e MIGRATION_DATABASE_URL kit npm run db:migrate -w @clubefa/api
export PGPASSWORD=$MIGRATION_PASSWORD
"${compose[@]}" exec -T -e PGPASSWORD db psql -v ON_ERROR_STOP=1 -X -h 127.0.0.1 -U clubefa_migrator -d lab < auth-lab/fixture.sql
"${compose[@]}" exec -T -e PGPASSWORD db psql -v ON_ERROR_STOP=1 -X -h 127.0.0.1 -U clubefa_migrator -d lab < auth-lab/legal.sql
