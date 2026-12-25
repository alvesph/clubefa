#!/usr/bin/env bash
(
set -eu
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -X -v ON_ERROR_STOP=1 <<'SQL'
\getenv kc KC_PASSWORD
\getenv session SESSION_PASSWORD
SET log_statement='none';
SET log_min_error_statement='panic';
CREATE ROLE clubefa_keycloak LOGIN NOINHERIT PASSWORD :'kc';
CREATE ROLE clubefa_bff LOGIN NOINHERIT PASSWORD :'session';
CREATE DATABASE clubefa_keycloak;
REVOKE CONNECT ON DATABASE postgres,template1,clubefa_keycloak FROM PUBLIC;
GRANT CONNECT ON DATABASE clubefa_keycloak TO clubefa_keycloak;
GRANT CONNECT ON DATABASE :"DBNAME" TO clubefa_bff;
\connect clubefa_keycloak
REVOKE ALL ON SCHEMA public FROM PUBLIC;
CREATE SCHEMA keycloak AUTHORIZATION clubefa_keycloak;
ALTER ROLE clubefa_keycloak SET search_path=keycloak;
SQL
)
