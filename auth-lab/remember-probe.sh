#!/usr/bin/env bash
# Destructive only to this job's generated fixture. No published ports or existing volumes.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
work=$(mktemp -d)
project="cf-d01-$(openssl rand -hex 8)"
lab(){ docker compose --env-file .auth-lab/compose.env -p "$project" -f compose.auth.yaml "$@"; }
git archive HEAD auth-lab scripts compose.auth.yaml packages/tokens | tar xf - -C "$work"
cd "$work"
bash auth-lab/prepare.sh
cleanup(){
  lab --profile tools down --volumes --timeout 10
  rm -rf -- "$work"
}
trap cleanup EXIT
# Override the archived templates in the private copy only.
sed -i -e '/^    ports:/d' -e '/^      loop: {}/d' \
  -e '/^  edge:$/a\    image: cf-p004-lab-edge' \
  -e '/^  browser:$/a\    image: cf-p004-lab-browser' \
  -e 's/-Xms128m -Xmx512m/-Xms64m -Xmx224m/' \
  -e '/JAVA_OPTS_KC_HEAP/a\      JAVA_OPTS_APPEND: "-XX:ActiveProcessorCount=2 -XX:MaxMetaspaceSize=192m"' compose.auth.yaml
sed -i '/redir \/ \/entrar 302/a\    respond /auth/callback "ok" 200' auth-lab/Caddyfile
sed -i -e 's/rememberMe:false/rememberMe:true,ssoSessionIdleTimeoutRememberMe:604800,ssoSessionMaxLifespanRememberMe:2592000/' \
  -e 's/clientSessionIdleTimeout:1800,clientSessionMaxLifespan:43200/clientSessionIdleTimeout:0,clientSessionMaxLifespan:0/' \
  -e "s/protocolMappers:\[/protocolMappers:[{name:'Remember probe',protocol:'openid-connect',protocolMapper:'oidc-usersessionmodel-note-mapper',config:{'user.session.note':'rememberMe','claim.name':'cf_remember','jsonType.label':'boolean','id.token.claim':'true','access.token.claim':'true','introspection.token.claim':'true'}},/" auth-lab/realm.cjs
if grep -q 'ports:' compose.auth.yaml; then exit 1; fi
lab run --rm -T --no-deps provision
lab up --no-build -d db idp edge
lab cp edge:/data/caddy/pki/authorities/local/root.crt .auth-lab/root.crt
lab up --no-build -d browser
docker run --rm --network none "${D01_WORKSPACE:-cf-p004-workspace}" tar cf - \
  node_modules/{playwright,playwright-core,openid-client,jose,oauth4webapi} |
  lab exec -T browser tar xf - -C /tmp
lab cp "$root/auth-lab/remember-probe.cjs" browser:/tmp/remember-probe.cjs
sed -n 's/^CLIENT_SECRET=//p' .auth-lab/compose.env |
  lab exec -T -e CF_D01_DISPOSABLE=1 browser node /tmp/remember-probe.cjs
