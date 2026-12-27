#!/usr/bin/env bash
# No browser polling during remote logout. Check PostgreSQL before replaying the old cookie.
set -euo pipefail
cd "$(dirname "$0")/.."
lab(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml "$@"; }
sql(){ lab exec -T db psql -X -At -v ON_ERROR_STOP=1 -U lab -d lab -c "$1" </dev/null; }
account="account='ba9b1da4-ff85-46e5-950e-33dca367a410'"
[[ $(sql "SELECT count(*) FROM auth_session.sessions WHERE $account AND revoked IS NULL") == 0 ]]
lab cp auth-lab/browser.cjs browser:/tmp/browser.cjs
coproc DRIVER { lab exec -T browser node /tmp/browser.cjs --backchannel; }
driver=$DRIVER_PID
exec 3<&"${DRIVER[0]}" 4>&"${DRIVER[1]}"
while read -r line <&3; do
  echo "$line"
  if [[ "$line" == 'READY backchannel' ]]; then
    [[ $(sql "SELECT count(*) FROM auth_session.sessions WHERE $account AND revoked IS NULL") == 1 ]]
    before=$(sql 'SELECT count(*) FROM auth_session.replay')
    bash auth-lab/maintenance.sh --logout </dev/null
    [[ $(sql "SELECT revoked IS NOT NULL AND sealed IS NULL FROM auth_session.sessions WHERE $account ORDER BY issued DESC LIMIT 1") == t ]]
    after=$(sql 'SELECT count(*) FROM auth_session.replay')
    (( after > before ))
    echo 'PASS backchannel committed before browser request'
    echo check >&4
  fi
done
wait "$driver"
