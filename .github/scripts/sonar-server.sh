#!/usr/bin/env bash
# Maneja el contenedor de SonarQube temporal del job sonarqube.
# Uso: sonar-server.sh start | diagnose | cleanup
set -euo pipefail

CONTAINER=sonarqube-ci

existe() {
  docker container inspect "$CONTAINER" >/dev/null 2>&1
}

case "${1:-}" in
  start)
    sudo sysctl -w vm.max_map_count=524288
    sudo sysctl -w fs.file-max=131072
    docker run --detach --name "$CONTAINER" \
      --publish 127.0.0.1:9000:9000 \
      --ulimit nofile=131072:131072 \
      --ulimit nproc=8192:8192 \
      "$SONAR_IMAGE"
    ;;
  diagnose)
    # Guarda logs y estado del contenedor, sin su entorno ni credenciales
    mkdir -p "$RUNNER_TEMP/sonar-reports"
    if existe; then
      docker logs "$CONTAINER" > "$RUNNER_TEMP/sonar-reports/server.log" 2>&1
      docker inspect --format '{{json .State}}' "$CONTAINER" > "$RUNNER_TEMP/sonar-reports/container-state.json"
    fi
    ;;
  cleanup)
    if existe; then
      docker rm --force --volumes "$CONTAINER"
    fi
    ;;
  *)
    echo "Uso: $0 start | diagnose | cleanup" >&2
    exit 1
    ;;
esac
