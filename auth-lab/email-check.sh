#!/usr/bin/env bash
# Only the disposable Compose lab. The browser never receives database credentials.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
  --expiry|--resend) mode=$1 ;;
  *) echo 'Use --expiry or --resend' >&2; exit 2 ;;
esac
lab(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml "$@"; }
sql(){ lab exec -T db psql -X -At -v ON_ERROR_STOP=1 -U lab -d "$1" -c "BEGIN READ ONLY; $2; COMMIT" -q </dev/null; }
subject=ba9b1da4-ff85-46e5-950e-33dca367a413
account=ba9b1da4-ff85-46e5-950e-33dca367a412
state(){
  local idp bff
  idp=$(sql clubefa_keycloak "SELECT u.email_verified,
    (SELECT count(*) FROM keycloak.offline_user_session WHERE user_id=u.id)
    FROM keycloak.user_entity u JOIN keycloak.realm r ON r.id=u.realm_id
    WHERE u.id='$subject' AND u.username='fator-lab' AND u.email='fator@example.invalid'
    AND r.name='clubefa' AND r.verify_email AND NOT r.registration_allowed AND NOT r.reset_password_allowed
    AND EXISTS (SELECT 1 FROM keycloak.credential WHERE user_id=u.id AND type='otp')
    AND EXISTS (SELECT 1 FROM keycloak.realm_attribute WHERE realm_id=r.id
      AND name='actionTokenGeneratedByUserLifespan' AND value='900')")
  bff=$(sql lab "SELECT count(*) FILTER (WHERE revoked IS NULL), count(*)
    FROM auth_session.sessions WHERE account='$account'")
  echo "$idp|$bff"
}
initial=$(state)
[[ $initial =~ ^f\|0\|0\|[0-9]+$ ]] || { echo 'FAIL expected pending fixture, no sessions and approved realm settings' >&2; exit 1; }
total=${initial##*|}
lab cp auth-lab/browser.cjs browser:/tmp/browser.cjs
coproc DRIVER { lab exec -T browser node /tmp/browser.cjs --otp "$mode"; }
driver=$DRIVER_PID
exec 3<&"${DRIVER[0]}" 4>&"${DRIVER[1]}"
seen=''
while read -r line <&3; do
  echo "$line"
  case "$line" in
    'READY email '*)
      step=${line##* }
      case "$step" in
        pending|expired) expected=$initial ;;
        verified) expected="t|1|1|$((total+1))" ;;
        logout|replay) expected="t|0|0|$((total+1))" ;;
        *) exit 1 ;;
      esac
      actual=$(state)
      echo "A15 $step verified|IdP|BFF|BFF-total $actual"
      [[ $actual == "$expected" ]] || { echo "FAIL $step expected $expected" >&2; exit 1; }
      seen+=" $step"
      echo "$step" >&4
      ;;
  esac
done
wait "$driver"
if [[ $mode == --expiry ]]; then
  [[ $seen == ' pending expired' ]]
  expected=$initial
else
  [[ $seen == ' pending verified logout replay' ]]
  expected="t|0|0|$((total+1))"
fi
sleep 2
[[ $(state) == "$expected" ]]
echo "PASS A15 $mode persisted IdP and BFF state"
