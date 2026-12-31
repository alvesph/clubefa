#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
image=$(awk '/image: quay.io\/keycloak\/keycloak:/{print $2}' compose.auth.yaml)
[[ "$image" == quay.io/keycloak/keycloak:26.8.4@sha256:d6fa62cdbf02f731d58ecc23d26dc90d3696a7bd839d6452189ad19b454bb165 ]]
docker run --rm --network none --entrypoint bash -v "$PWD/auth-lab/providers:/src:ro" "$image" -ec '
  cp=$(printf "%s:" /opt/keycloak/lib/lib/main/*.jar)
  mkdir /tmp/classes
  java -m jdk.compiler/com.sun.tools.javac.Main -proc:none -cp "$cp" -d /tmp/classes /src/*.java
  java -m jdk.jartool/sun.tools.jar.Main --create --file /tmp/clubefa.jar -C /tmp/classes . -C /src META-INF
  java -cp "/tmp/clubefa.jar:$cp" clubefa.PolicyPreflight >&2
  # A rollback with classes but no registered provider must fail closed.
  if java -cp "/tmp/classes:$cp" clubefa.PolicyPreflight 2>/tmp/negative; then exit 1; fi
  grep -q "Missing password policy SPI" /tmp/negative
  cat /tmp/clubefa.jar
'
