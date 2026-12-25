#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
lab(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml -f auth-lab/admin.compose.yaml "$@"; }
key=.auth-lab/maintenance
if [[ ! -f "$key" ]]; then
  (set -C; openssl rand -hex 32 > "$key")
  lab stop idp
  trap 'lab up -d --no-deps idp' EXIT
  lab run --rm -T --no-deps --entrypoint /bin/bash idp -ec '
    read -r TEMP_SECRET
    export TEMP_SECRET
    exec /opt/keycloak/bin/kc.sh bootstrap-admin service --client-id cf-local-maintenance --client-secret:env TEMP_SECRET --no-prompt
  ' <"$key"
  lab up -d --no-deps idp
  trap - EXIT
fi
for i in {1..90}; do
  if curl -fs --cacert .auth-lab/root.crt https://id.localhost:8443/realms/clubefa/.well-known/openid-configuration >/dev/null; then break; fi
  sleep 2
done
if lab run --rm --no-deps -T maintenance node /maintenance.cjs "$@" <"$key"
then unlink "$key"
else
  count=$(lab exec -T db psql -U lab -d clubefa_keycloak -Atc "select count(*) from keycloak.client where client_id='cf-local-maintenance'")
  if [[ "$count" == 0 ]]; then unlink "$key"; fi
  exit 1
fi
