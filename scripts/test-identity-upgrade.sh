#!/usr/bin/env bash
# Local synthetic rehearsal only. Each PostgreSQL gets its own anonymous volume.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
p02=${1:?Informe a imagem API P02}
p03=${2:?Informe a imagem API da revisão atual}
[[ $(docker run --rm --network none "$p02" cat packages/contracts/build-id.json) == '"61783a175a62f35220fe"' ]]
tmp=$(mktemp -d)
net="cf-upgrade-$(date +%s)-$$"
ids=()
docker network create --internal "$net" >/dev/null
cleanup() {
  for id in "${ids[@]}"; do docker rm -fv "$id" >/dev/null || true; done
  docker network rm "$net" >/dev/null
  rm -f "$tmp/p02.dump" "$tmp/checksum"
  rmdir "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT TERM
password() { od -An -N24 -tx1 /dev/urandom | tr -d ' \n'; }
export POSTGRES_USER=fixture POSTGRES_DB=fixture
POSTGRES_PASSWORD=$(password)
RUNTIME_PASSWORD=$(password)
MIGRATION_PASSWORD=$(password)
export POSTGRES_PASSWORD RUNTIME_PASSWORD MIGRATION_PASSWORD
start() {
  local id
  id=$(docker run -d --network "$net" "$@")
  ids+=("$id")
}
wait_db() {
  for ((i=0;i<60;i++)); do
    if docker exec "$1" pg_isready -h 127.0.0.1 -U fixture >/dev/null; then return; fi
    sleep 1
  done
  return 1
}
new_db() {
  start --name "$1" -e POSTGRES_USER -e POSTGRES_DB -e POSTGRES_PASSWORD postgres:17-bookworm
  wait_db "$1"
}
sql() { docker exec "$1" psql -XqAt -v ON_ERROR_STOP=1 -U fixture -d fixture -c "$2"; }
fingerprint() {
  sql "$1" 'SELECT * FROM public.gate_probe ORDER BY id; SELECT * FROM public.fixture_notes ORDER BY id; SELECT last_value,is_called FROM public.fixture_notes_id_seq;' | sha256sum
}
api() {
  DATABASE_URL="postgresql://$2@$3/fixture" start --name "$1" -e DATABASE_URL -e OTEL_SDK_DISABLED=true "$4"
}
health() {
  docker exec "$1" node -e '
    const assert = require("node:assert/strict");
    const url = "http://127.0.0.1:3001/api/v1/health/";
    (async()=>{
      let live;
      for(let i=0;i<100 && !live;i++){
        try { live=await fetch(url+"live"); }
        catch { await new Promise(r=>setTimeout(r,200)); }
      }
      assert.equal(live?.status,200);
      const ready=await fetch(url+"ready");
      const expected=Number(process.argv[1]);
      assert.equal(ready.status,expected);
      assert.deepEqual(await ready.json(),{status:expected===200?"ok":"unavailable",version:"0.1.0"});
    })().catch(e=>{console.error(e);process.exit(1)})' "$2"
  echo "$1 live 200 ready $2"
}
restore() {
  sha256sum -c "$tmp/checksum"
  docker exec -i "$1" pg_restore --exit-on-error --single-transaction -U fixture -d fixture < "$tmp/p02.dump"
  [[ $(fingerprint "$1") == "$baseline" ]]
  [[ $(sql "$1" "SELECT count(*) FROM pg_roles WHERE rolname IN ('clubefa_runtime','clubefa_migrator')") == 0 ]]
}
src=$net-source
dst=$net-target
rollback=$net-rollback
new_db "$src"
sql "$src" "CREATE TABLE public.gate_probe(id integer PRIMARY KEY);
 INSERT INTO public.gate_probe VALUES (42);
 CREATE TABLE public.fixture_notes(id serial PRIMARY KEY, note text);
 INSERT INTO public.fixture_notes(note) VALUES ('Fã fictício'),('segunda linha'),(NULL);"
api "$net-old" "fixture:$POSTGRES_PASSWORD" "$src" "$p02"
health "$net-old" 200
docker stop "$net-old" >/dev/null
baseline=$(fingerprint "$src")
echo "P02 fingerprint $baseline"
docker exec "$src" pg_dump -Fc -U fixture fixture > "$tmp/p02.dump"
sha256sum "$tmp/p02.dump" > "$tmp/checksum"
docker exec -i "$src" pg_restore --list < "$tmp/p02.dump" >/dev/null
new_db "$dst"
restore "$dst"
docker exec -i -e RUNTIME_PASSWORD -e MIGRATION_PASSWORD "$dst" bash -s < scripts/init-identity.sh
api "$net-new" "clubefa_runtime:$RUNTIME_PASSWORD" "$dst" "$p03"
health "$net-new" 503
[[ $(sql "$dst" "SELECT count(*) FROM pg_namespace WHERE nspname IN ('identity','drizzle')") == 0 ]]
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@$dst/fixture"
docker run --rm --network "$net" -e MIGRATION_DATABASE_URL "$p03" npm run db:migrate -w @clubefa/api
unset MIGRATION_DATABASE_URL
[[ $(sql "$dst" 'SELECT count(*) FROM drizzle.__drizzle_migrations') == 6 ]]
health "$net-new" 200
drift() {
  echo "Teste de incompatibilidade: $1"
  sql "$dst" "$2"
  health "$net-new" 503
  sql "$dst" "$3"
  health "$net-new" 200
}
drift clubes "ALTER TABLE clubs.club RENAME slug_normalized TO missing" "ALTER TABLE clubs.club RENAME missing TO slug_normalized"
drift tipo 'ALTER TABLE identity.user_account ALTER display_name TYPE varchar(80)' 'ALTER TABLE identity.user_account ALTER display_name TYPE text'
drift coluna 'ALTER TABLE identity.external_identity RENAME subject TO missing' 'ALTER TABLE identity.external_identity RENAME missing TO subject'
drift acesso 'REVOKE SELECT(status) ON identity.user_account FROM clubefa_runtime' 'GRANT SELECT(status) ON identity.user_account TO clubefa_runtime'
docker restart "$dst" >/dev/null
wait_db "$dst"
health "$net-new" 200
[[ $(fingerprint "$dst") == "$baseline" ]]
docker stop "$net-new" >/dev/null
new_db "$rollback"
restore "$rollback"
api "$net-return" "fixture:$POSTGRES_PASSWORD" "$rollback" "$p02"
health "$net-return" 200
[[ $(fingerprint "$src") == "$baseline" ]]
echo 'Upgrade e rollback OK. Dados e sequência preservados.'
