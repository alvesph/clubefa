#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
lab(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml "$@"; }
sql(){ lab exec -T db psql -X -v ON_ERROR_STOP=1 -U lab -d lab -c "$1" </dev/null; }
fixture(){ sql "UPDATE identity.user_account SET status='$1' WHERE id='ba9b1da4-ff85-46e5-950e-33dca367a410'"; }
restore(){ sql 'GRANT SELECT ON auth_session.sessions TO clubefa_bff'; }
cleanup(){
  if [[ "$paused" == yes ]]; then lab unpause idp; fi
  restore
  fixture active
}
paused=no
trap cleanup EXIT
coproc DRIVER { lab exec -T browser node /tmp/browser.cjs --faults; }
driver=$DRIVER_PID
exec 3<&"${DRIVER[0]}" 4>&"${DRIVER[1]}"
while read -r line <&3; do
  echo "$line"
  case "$line" in
    'READY idp') paused=yes; lab pause idp ;;
    'READY store') lab unpause idp; paused=no; sql 'REVOKE SELECT ON auth_session.sessions FROM clubefa_bff' ;;
    'READY restored') restore ;;
    'READY suspended') fixture suspended ;;
    'READY reactivated') fixture active ;;
    *) continue ;;
  esac
  echo "${line#READY }" >&4
done
wait "$driver"
