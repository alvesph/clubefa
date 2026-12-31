#!/usr/bin/env bash
# Disposable PostgreSQL 17 only. No PH .env, host ports or persistent lab mounts.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
work=$(mktemp -d)
project=cf-fan-restore-$(openssl rand -hex 8)
lab(){ docker compose --env-file "$work/.auth-lab/compose.env" -p "$project" -f "$work/compose.auth.yaml" "$@"; }
cleanup(){
  if [[ -f "$work/.auth-lab/compose.env" ]]; then lab down --volumes; fi
  rm -rf -- "$work"
}
trap cleanup EXIT
trap 'exit 130' INT TERM
image=$(docker build -q -f auth-lab/Dockerfile .)
cp -r compose.auth.yaml auth-lab scripts packages "$work/"
cd "$work"
bash auth-lab/prepare.sh
source .auth-lab/compose.env
lab run --rm -T --no-deps provision
lab up -d --wait --wait-timeout 120 db
db(){ lab exec -T db "$@"; }
sql(){ db psql -XqAt -v ON_ERROR_STOP=1 -U lab -d "$@"; }
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@db/lab"
docker run --rm --network "${project}_default" -e MIGRATION_DATABASE_URL "$image" sh -ec \
    'npm run build -w @clubefa/api && npm run db:migrate -w @clubefa/api'
for file in fixture legal onboarding;do
  lab exec -T -e PGPASSWORD="$MIGRATION_PASSWORD" db psql -Xq -h 127.0.0.1 -v ON_ERROR_STOP=1 \
    -U clubefa_migrator -d lab <"auth-lab/$file.sql"
done
sql lab < auth-lab/restore-fan-seed.sql
# Real pinned Keycloak, offline import only. No HTTP server or active SSO sessions.
lab run --rm -T --no-deps idp import --file /opt/keycloak/data/import/clubefa-realm.json
for source in lab clubefa_keycloak;do
  target=copy_$source
  db createdb -U lab -T template0 "$target"
  sql lab -c "REVOKE ALL ON DATABASE $target FROM PUBLIC"
  db pg_dump -Fc -U lab "$source" | db pg_restore --exit-on-error --single-transaction -U lab -d "$target"
done
# Compare exact persisted data before applying the recovery quarantine.
snapshot(){
  for rel in identity.user_account identity.external_identity identity.fan_handle identity.fan_choice \
    clubs.registry_entry legal_privacy.{document,document_release,document_text,document_requirement,acceptance_event,consent_purpose_version,consent_event} \
    auth_session.{sessions,pending} drizzle.__drizzle_migrations;do
    echo "SELECT '$rel',to_jsonb(r) FROM $rel r ORDER BY 2;"
  done | sql "$1" | sha256sum
}
original=$(snapshot lab)
restored=$(snapshot copy_lab)
[[ "$original" == "$restored" ]]
echo 'PASS persisted accounts, identities, handles, choices, legal history, sessions and journal'
for database in lab copy_lab;do
  sql "$database" -c 'SELECT hash FROM drizzle.__drizzle_migrations ORDER BY id' >"$work/hashes"
  sha256sum "$root"/apps/api/migrations/*.sql | cut -d' ' -f1 >"$work/expected"
  [[ $(sort -u "$work/expected" | wc -l) == 6 ]]
  cmp "$work/expected" "$work/hashes"
done
echo 'PASS six ordered migration hashes'
sql copy_lab -c "SELECT subject FROM identity.external_identity WHERE issuer='https://id.localhost:8443/realms/clubefa' AND verified_at IS NOT NULL ORDER BY subject" >subjects
[[ $(wc -l < subjects) == 2 ]]
for database in clubefa_keycloak copy_clubefa_keycloak;do
  sql "$database" -c "SELECT u.id FROM keycloak.user_entity u JOIN keycloak.realm r ON r.id=u.realm_id WHERE r.name='clubefa' AND u.enabled ORDER BY u.id" >idp
  cmp subjects idp
  [[ $(sql "$database" -c 'SELECT count(*) FROM keycloak.offline_user_session') == 0 ]]
done
echo 'PASS Keycloak realm and issuer/subject consistency'
sql copy_lab < auth-lab/restore-fan-check.sql
echo 'PASS restored isolation, grants, reservations, legal evidence and session quarantine'
