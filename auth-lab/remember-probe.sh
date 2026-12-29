#!/usr/bin/env bash
# Destructive only to this job's generated fixture. No published ports or existing volumes.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
work=$(mktemp -d)
project="cf-d01-$(openssl rand -hex 8)"
lab(){ docker compose --env-file .auth-lab/compose.env -p "$project" -f compose.auth.yaml "$@"; }
git archive HEAD auth-lab scripts compose.auth.yaml packages/tokens | tar xf - -C "$work"
export D01_WORKSPACE=cf-d08-code
docker build -q -t "$D01_WORKSPACE" -f auth-lab/Dockerfile .
bash auth-lab/providers/build.sh > "$work/clubefa.jar"
cd "$work"
bash auth-lab/prepare.sh
printf 'D08_SECRET=%s\n' "$(openssl rand -hex 32)" >>.auth-lab/compose.env
cp -r "$root"/auth-lab/theme/clubefa/login/. auth-lab/theme/clubefa/login/
cleanup(){
  lab --profile tools down --volumes --timeout 10
  rm -rf -- "$work"
}
trap cleanup EXIT
# Override the archived templates in the private copy only.
sed -i -e '/^    ports:/d' -e '/^      loop: {}/d' \
  -e '/^      - .*data\/import:ro/a\      - ./clubefa.jar:/opt/keycloak/providers/clubefa.jar:ro\n      - ./auth-lab/providers/start-checked.sh:/opt/keycloak/start-checked.sh:ro' \
  -e '/^  idp:$/a\    entrypoint: ["/bin/bash","/opt/keycloak/start-checked.sh"]' \
  -e '/^  edge:$/a\    image: cf-p004-lab-edge' \
  -e '/^  browser:$/a\    image: cf-p004-lab-browser\n    network_mode: service:idp' \
  -e '/KC_DB: postgres/a\      KC_BOOTSTRAP_ADMIN_CLIENT_ID: cf-d08-temp\n      CF_SYNTHETIC_REGISTRATION: "1"\n      KC_BOOTSTRAP_ADMIN_CLIENT_SECRET: ${D08_SECRET:?}' \
  -e 's/-Xms128m -Xmx512m/-Xms64m -Xmx224m/' \
  -e '/JAVA_OPTS_KC_HEAP/a\      JAVA_OPTS_APPEND: "-XX:ActiveProcessorCount=2 -XX:MaxMetaspaceSize=192m"' compose.auth.yaml
sed -i '/redir \/ \/entrar 302/a\    respond /entrar "ok" 200\n    @probe {\n      path /auth/callback\n      not header Cookie *__Host-flow=*\n    }\n    respond @probe "ok" 200' auth-lab/Caddyfile
sed -i 's/image: cf-p004-workspace/image: ${D01_WORKSPACE:?}/; /SESSION_DATABASE_URL:/a\      CF_REMEMBER_LAB: "1"\n      CF_SYNTHETIC_REGISTRATION: "1"' compose.auth.yaml
sed -i -e 's/rememberMe:false/eventsListeners:["jboss-logging","clubefa-revoke"],rememberMe:true,ssoSessionIdleTimeoutRememberMe:604800,ssoSessionMaxLifespanRememberMe:2592000/' \
  -e 's/clientSessionIdleTimeout:1800,clientSessionMaxLifespan:43200/clientSessionIdleTimeout:0,clientSessionMaxLifespan:0/' \
  -e "s/protocolMappers:\[/protocolMappers:[{name:'Remember probe',protocol:'openid-connect',protocolMapper:'clubefa-remember',config:{'id.token.claim':'true','access.token.claim':'true','introspection.token.claim':'true'}},/" auth-lab/realm.cjs
sed -i 's/emailVerified:false,totp:true/emailVerified:true,totp:true/' auth-lab/realm.cjs
# Native maxLength counts UTF-16 units. The SPI enforces 128 code points;
# 256 UTF-16 units is the largest possible representation of those 128.
sed -i 's/length(15) and maxLength(128)/clubefaIdentity(undefined) and length(15) and maxLength(256)/' auth-lab/policy.cjs
if grep -q 'ports:' compose.auth.yaml; then exit 1; fi
lab run --rm -T --no-deps provision
sed -i 's@/resources/\*@/realms/clubefa/login-actions/registration /resources/*@' auth-lab/Caddyfile
sed -i '/^  smtp:$/a\    image: cf-p004-lab-smtp' compose.auth.yaml
sed -i 's/networks: \[default, loop\]/networks: [default]/' compose.auth.yaml
lab up --no-build -d db idp edge smtp
lab cp edge:/data/caddy/pki/authorities/local/root.crt .auth-lab/root.crt
lab up --no-build -d browser
source .auth-lab/compose.env
export MIGRATION_DATABASE_URL="postgresql://clubefa_migrator:$MIGRATION_PASSWORD@db/lab"
lab run --rm -T --no-deps -e MIGRATION_DATABASE_URL kit sh -ec 'npm run build -w @clubefa/api && npm run db:migrate -w @clubefa/api'
export PGPASSWORD=$MIGRATION_PASSWORD
for f in auth-lab/fixture.sql auth-lab/legal.sql;do
  lab exec -T -e PGPASSWORD db psql -v ON_ERROR_STOP=1 -X -h 127.0.0.1 -U clubefa_migrator -d lab < "$f" >/dev/null
done
lab exec -T -e PGPASSWORD db psql -v ON_ERROR_STOP=1 -X -h 127.0.0.1 -U clubefa_migrator -d lab < "$root/auth-lab/onboarding.sql"
lab up --no-build -d api
docker run --rm --network none "${D01_WORKSPACE:-cf-p004-workspace}" tar cf - \
  node_modules/{playwright,playwright-core,openid-client,jose,oauth4webapi} |
  lab exec -T browser tar xf - -C /tmp
lab exec -T browser node -e 'async function ready(){for(let i=0;i<120;i++){
  if((await fetch("https://app.localhost:8443/auth/session").catch(()=>null))?.ok && (await fetch("https://id.localhost:8443/realms/clubefa/.well-known/openid-configuration").catch(()=>null))?.ok)return;
  await new Promise(resolve=>setTimeout(resolve,2000));
}process.exit(1)}ready()'
lab exec -T -w /app/apps/api -e CF_D01_DISPOSABLE=1 api node < "$root/auth-lab/session-race.cjs"
lab exec -T -w /app/apps/api -e CF_D01_DISPOSABLE=1 api node < "$root/auth-lab/enrollment-race.cjs"
lab exec -T db psql -X -v ON_ERROR_STOP=1 -U lab -d clubefa_keycloak <<'SQL'
CREATE SEQUENCE keycloak.rollback_attempt;
GRANT USAGE ON SEQUENCE keycloak.rollback_attempt TO clubefa_keycloak;
CREATE FUNCTION keycloak.abort_fixture() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN PERFORM nextval('keycloak.rollback_attempt'); RAISE EXCEPTION 'synthetic rollback'; END $$;
CREATE CONSTRAINT TRIGGER abort_fixture AFTER UPDATE ON keycloak.user_entity
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.id='ba9b1da4-ff85-46e5-950e-33dca367a411' AND NEW.first_name='Rollback Test')
EXECUTE FUNCTION keycloak.abort_fixture();
SQL
lab cp "$root/auth-lab/remember-probe.cjs" browser:/tmp/remember-probe.cjs
lab cp "$root/auth-lab/onboarding-probe.cjs" browser:/tmp/onboarding-probe.cjs
lab cp "$root/auth-lab/registration-probe.cjs" browser:/tmp/registration-probe.cjs
lab cp "$root/auth-lab/credential-probe.cjs" browser:/tmp/credential-probe.cjs
printf '%s\n%s\n' "$CLIENT_SECRET" "$D08_SECRET" |
  lab exec -T -e CF_D01_DISPOSABLE=1 browser node /tmp/remember-probe.cjs
lab exec -T db psql -XAt -v ON_ERROR_STOP=1 -U lab -d clubefa_keycloak -c 'SELECT is_called FROM keycloak.rollback_attempt' | grep -qx t
