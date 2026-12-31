#!/usr/bin/env bash
# Never start a lab with the UTF-16 compatibility ceiling alone.
set -euo pipefail
java -cp '/opt/keycloak/providers/clubefa.jar:/opt/keycloak/lib/lib/main/*' clubefa.PolicyPreflight
exec /opt/keycloak/bin/kc.sh "$@"
