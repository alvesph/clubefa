#!/usr/bin/env bash
# Disposable local gate only. Does not use .env or the normal application project/volume.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
command -v docker >/dev/null || { echo 'Docker Engine + Compose v2 obrigatórios.' >&2; exit 1; }
command -v curl >/dev/null || { echo 'curl obrigatório.' >&2; exit 1; }
docker compose version >/dev/null
docker info >/dev/null
export WEB_PORT="${GATE_WEB_PORT:-13000}" API_PORT="${GATE_API_PORT:-13001}" STORYBOOK_PORT="${GATE_STORYBOOK_PORT:-16006}"
test_password() { od -An -N24 -tx1 /dev/urandom | tr -d ' \n'; }
export POSTGRES_USER=gate POSTGRES_DB=gate
export POSTGRES_PASSWORD="$(test_password)"
export RUNTIME_PASSWORD="$(test_password)"
export MIGRATION_PASSWORD="$(test_password)"
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@db/gate"
export CLUBEFA_TEST_DATABASE_URL="postgresql://clubefa_runtime:$RUNTIME_PASSWORD@db/gate"
export OTEL_SDK_DISABLED=true OTEL_TRACES_EXPORTER=none OTEL_METRICS_EXPORTER=none OTEL_LOGS_EXPORTER=none OTEL_EXPORTER_OTLP_ENDPOINT=''
project="clubefa-gate-$(date +%s)-$$"
compose=(docker compose --env-file /dev/null -p "$project" -f "$root/compose.yaml" --profile storybook)
# Only one-off jobs receive the migration URL. The API never receives it.
migrate_identity() {
  "${compose[@]}" run --rm --no-deps -T -e DATABASE_URL= -e MIGRATION_DATABASE_URL api npm run db:migrate -w @clubefa/api
}
test_identity() {
  "${compose[@]}" run --rm --no-deps -T -e MIGRATION_DATABASE_URL -e CLUBEFA_IDENTITY_FIXTURES=disposable \
    -e CLUBEFA_AFTER_RESTART="$1" api node --test tests/identity.integration.cjs tests/clubs.integration.cjs
}
test_tenancy() {
  "${compose[@]}" exec -T api test ! -e /app/tests/tenancy
  "${compose[@]}" run --rm --no-deps -T -v "$root/tests/tenancy:/app/tests/tenancy:ro" \
    api node_modules/.bin/tsc -p tests/tenancy/tsconfig.json
  "${compose[@]}" run --rm --no-deps -T -v "$root/tests/tenancy:/app/tests/tenancy:ro" \
    -e MIGRATION_DATABASE_URL -e CLUBEFA_AFTER_RESTART="$1" api node --test \
    tests/tenancy/policy.cjs tests/tenancy/postgres.cjs
}
cleanup(){
  # This exact unique project and the disposable volume it created only.
  "${compose[@]}" down --volumes --remove-orphans >/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
wait_http(){
  local url="$1"
  for ((i=0;i<90;i++)); do
    if curl -fsS --max-time 3 "$url" >/dev/null; then return 0; fi
    sleep 2
  done
  echo "Timeout: $url" >&2
  "${compose[@]}" ps >&2
  return 1
}
echo "Projeto descartável: $project; portas $WEB_PORT/$API_PORT/$STORYBOOK_PORT."
"${compose[@]}" config --quiet
"${compose[@]}" build
"${compose[@]}" up -d --wait --wait-timeout 180 db
migrate_identity
migrate_identity
"${compose[@]}" up -d --wait --wait-timeout 180
wait_http "http://127.0.0.1:$API_PORT/api/v1/health/live"
wait_http "http://127.0.0.1:$API_PORT/api/v1/health/ready"
wait_http "http://127.0.0.1:$WEB_PORT/health"
wait_http "http://127.0.0.1:$STORYBOOK_PORT/"
read_build_id() {
  curl -fsS --max-time 10 -D - -o /dev/null "$1" | awk 'tolower($1)=="x-build-id:" {sub(/\r$/, "", $2); print $2}'
}
build_id="$(read_build_id "http://127.0.0.1:$API_PORT/api/v1/health/live")"
[[ "$build_id" =~ ^[a-f0-9]{20}$ ]]
[[ "$build_id" == "$(read_build_id "http://127.0.0.1:$WEB_PORT/health")" ]]
echo "Build ID comum: $build_id"
page="$(curl -fsS --max-time 10 "http://127.0.0.1:$WEB_PORT/")"
[[ "$page" == *"API e banco disponíveis"* ]]
test_identity 0
test_tenancy 0
"${compose[@]}" run --rm --no-deps -T -e CLUBEFA_TEST_DATABASE_URL api npm test
# All writes are isolated in the fresh disposable database and project.
"${compose[@]}" exec -T db psql -U gate -d gate -v ON_ERROR_STOP=1 -c "CREATE TABLE gate_probe (id integer PRIMARY KEY); INSERT INTO gate_probe VALUES (42);"
"${compose[@]}" stop web api db
"${compose[@]}" up -d --wait --wait-timeout 180 db api web
wait_http "http://127.0.0.1:$API_PORT/api/v1/health/ready"
wait_http "http://127.0.0.1:$WEB_PORT/health"
[[ "$("${compose[@]}" exec -T db psql -U gate -d gate -At -v ON_ERROR_STOP=1 -c 'SELECT id FROM gate_probe')" == '42' ]]
page="$(curl -fsS --max-time 10 "http://127.0.0.1:$WEB_PORT/")"
[[ "$page" == *"API e banco disponíveis"* ]]
migrate_identity
test_identity 1
test_tenancy 1
echo 'Compose gate OK: config, builds, readiness, web, Storybook, restart e persistência.'
