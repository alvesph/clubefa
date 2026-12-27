#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
lab(){ docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml "$@"; }
fixture=.auth-lab/bruteforce.json
if [[ -e "$fixture" ]]; then
  echo 'Refusing to overwrite an existing private brute-force fixture' >&2
  exit 1
fi
: >"$fixture"
created=yes
cleanup(){
  status=$?
  trap - EXIT
  if [[ "$created" == yes && -s "$fixture" ]]; then
    if ! bash auth-lab/maintenance.sh --delete-bruteforce; then
      echo 'Fixture cleanup failed; retain the private file and investigate the local lab' >&2
      exit 1
    fi
  fi
  if ! lab exec -T browser rm -f /tmp/bruteforce.json; then
    echo 'Browser fixture cleanup failed; retain the private file and investigate the local lab' >&2
    exit 1
  fi
  if [[ -e "$fixture" ]]; then unlink "$fixture"; fi
  exit "$status"
}
trap cleanup EXIT
bash auth-lab/maintenance.sh --create-bruteforce
lab cp auth-lab/browser.cjs browser:/tmp/browser.cjs
lab cp "$fixture" browser:/tmp/bruteforce.json
lab exec -T browser node /tmp/browser.cjs --bruteforce
