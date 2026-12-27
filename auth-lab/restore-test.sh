#!/usr/bin/env bash
# Stream directly to isolated copies, never to the working DB or a dump on disk.
set -euo pipefail
cd "$(dirname "$0")/.."
db(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml exec -T db "$@"; }
suffix=$(date +%s)
for source in lab clubefa_keycloak; do
  target="restore_${source}_$suffix"
  db createdb -U lab -T template0 "$target"
  db psql -X -U lab -d lab -v ON_ERROR_STOP=1 -c "REVOKE CONNECT ON DATABASE $target FROM PUBLIC"
  db pg_dump -Fc -U lab "$source" | db pg_restore -U lab -d "$target" --single-transaction
  if [[ "$source" == lab ]]; then
    db psql -X -U lab -d "$target" -v ON_ERROR_STOP=1 <<'SQL'
BEGIN;
UPDATE auth_session.sessions SET sealed=NULL,revoked=now() WHERE revoked IS NULL;
DELETE FROM auth_session.pending;
-- A restored snapshot may predate a withdrawal. Disable all purposes until a fresh revision.
UPDATE legal_privacy.consent_purpose_version SET active=false WHERE active;
COMMIT;
SELECT count(*) AS accounts FROM identity.user_account;
SELECT count(*) AS usable FROM auth_session.sessions WHERE sealed IS NOT NULL OR revoked IS NULL;
SQL
  else
    db psql -X -U lab -d "$target" -v ON_ERROR_STOP=1 -c "SELECT count(*) AS fixtures FROM keycloak.user_entity u JOIN keycloak.realm r ON r.id=u.realm_id WHERE r.name='clubefa'"
  fi
  db psql -X -U lab -d lab -v ON_ERROR_STOP=1 -c "ALTER DATABASE $target ALLOW_CONNECTIONS false"
done
