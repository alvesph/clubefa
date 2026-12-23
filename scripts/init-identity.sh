#!/usr/bin/env bash
# The postgres entrypoint sources this only when initializing a new cluster.
(
  set -eu
  : "${RUNTIME_PASSWORD:?missing runtime password}" "${MIGRATION_PASSWORD:?missing migration password}"
  if [[ "$RUNTIME_PASSWORD" == "$MIGRATION_PASSWORD" || "$POSTGRES_PASSWORD" == "$RUNTIME_PASSWORD" || "$POSTGRES_PASSWORD" == "$MIGRATION_PASSWORD" ]]; then
    echo 'Database roles require distinct passwords.' >&2
    exit 1
  fi
  psql -X -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv runtime_password RUNTIME_PASSWORD
\getenv migration_password MIGRATION_PASSWORD
BEGIN;
SET LOCAL log_statement = 'none';
SET LOCAL log_min_error_statement = 'panic';
CREATE ROLE clubefa_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS PASSWORD :'runtime_password';
CREATE ROLE clubefa_migrator LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS PASSWORD :'migration_password';
REVOKE ALL ON DATABASE :"DBNAME" FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE :"DBNAME" TO clubefa_runtime;
GRANT CONNECT, CREATE ON DATABASE :"DBNAME" TO clubefa_migrator;
ALTER ROLE clubefa_runtime SET timezone TO 'UTC';
ALTER ROLE clubefa_migrator SET timezone TO 'UTC';
COMMIT;
SQL
)
