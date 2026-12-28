#!/usr/bin/env bash
# Destructive only to this job's generated fixture. No published ports or existing volumes.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
work=$(mktemp -d)
project="cf-d01-$(openssl rand -hex 8)"
lab(){ docker compose --env-file .auth-lab/compose.env -p "$project" -f compose.auth.yaml "$@"; }
git archive HEAD auth-lab scripts compose.auth.yaml packages/tokens | tar xf - -C "$work"
export D01_WORKSPACE=${D01_WORKSPACE:-cf-d08-code}
docker build -q -t "$D01_WORKSPACE" -f auth-lab/Dockerfile .
bash auth-lab/providers/build.sh > "$work/clubefa.jar"
cd "$work"
bash auth-lab/prepare.sh
cleanup(){
  lab --profile tools down --volumes --timeout 10
  rm -rf -- "$work"
}
trap cleanup EXIT
# Override the archived templates in the private copy only.
sed -i -e '/^    ports:/d' -e '/^      loop: {}/d' \
  -e '/^      - .*data\/import:ro/a\      - ./clubefa.jar:/opt/keycloak/providers/clubefa.jar:ro' \
  -e '/^  edge:$/a\    image: cf-p004-lab-edge' \
  -e '/^  browser:$/a\    image: cf-p004-lab-browser' \
  -e 's/-Xms128m -Xmx512m/-Xms64m -Xmx224m/' \
  -e '/JAVA_OPTS_KC_HEAP/a\      JAVA_OPTS_APPEND: "-XX:ActiveProcessorCount=2 -XX:MaxMetaspaceSize=192m"' compose.auth.yaml
sed -i '/redir \/ \/entrar 302/a\    respond /entrar "ok" 200\n    @probe {\n      path /auth/callback\n      not header Cookie *__Host-flow=*\n    }\n    respond @probe "ok" 200' auth-lab/Caddyfile
sed -i 's/image: cf-p004-workspace/image: ${D01_WORKSPACE:?}/; /SESSION_DATABASE_URL:/a\      CF_REMEMBER_LAB: "1"' compose.auth.yaml
sed -i -e 's/rememberMe:false/eventsListeners:["jboss-logging","clubefa-revoke"],rememberMe:true,ssoSessionIdleTimeoutRememberMe:604800,ssoSessionMaxLifespanRememberMe:2592000/' \
  -e 's/clientSessionIdleTimeout:1800,clientSessionMaxLifespan:43200/clientSessionIdleTimeout:0,clientSessionMaxLifespan:0/' \
  -e "s/protocolMappers:\[/protocolMappers:[{name:'Remember probe',protocol:'openid-connect',protocolMapper:'clubefa-remember',config:{'id.token.claim':'true','access.token.claim':'true','introspection.token.claim':'true'}},/" auth-lab/realm.cjs
if grep -q 'ports:' compose.auth.yaml; then exit 1; fi
lab run --rm -T --no-deps provision
lab up --no-build -d db idp edge
lab cp edge:/data/caddy/pki/authorities/local/root.crt .auth-lab/root.crt
lab up --no-build -d browser
source .auth-lab/compose.env
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@db/lab"
lab run --rm -T --no-deps -e MIGRATION_DATABASE_URL kit sh -ec 'npm run build -w @clubefa/api && npm run db:migrate -w @clubefa/api'
export PGPASSWORD=$MIGRATION_PASSWORD
for f in auth-lab/fixture.sql auth-lab/legal.sql;do
  lab exec -T -e PGPASSWORD db psql -v ON_ERROR_STOP=1 -X -h 127.0.0.1 -U clubefa_migrator -d lab < "$f" >/dev/null
done
lab up --no-build -d api
docker run --rm --network none "${D01_WORKSPACE:-cf-p004-workspace}" tar cf - \
  node_modules/{playwright,playwright-core,openid-client,jose,oauth4webapi} |
  lab exec -T browser tar xf - -C /tmp
lab cp "$root/auth-lab/remember-probe.cjs" browser:/tmp/remember-probe.cjs
sed -n 's/^CLIENT_SECRET=//p' .auth-lab/compose.env |
  lab exec -T -e CF_D01_DISPOSABLE=1 browser node /tmp/remember-probe.cjs
