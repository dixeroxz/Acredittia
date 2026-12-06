#!/usr/bin/env bash
# Levanta ACREDITTIA con Docker Compose y espera a que la API responda.
# Uso:  ./iniciar.sh            construye y levanta
#       ./iniciar.sh --bajar    detiene (conserva los datos)
#       ./iniciar.sh --limpiar  detiene y borra base de datos y archivos subidos
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v docker >/dev/null 2>&1 || ! docker compose version >/dev/null 2>&1; then
  echo "Se necesita Docker con el plugin Compose v2." >&2
  exit 1
fi

case "${1:-}" in
  --bajar)   docker compose down; exit 0 ;;
  --limpiar) docker compose down -v; exit 0 ;;
esac

[ -f .env ] || { cp .env.example .env; echo "Se creó .env desde .env.example (cambia las claves marcadas con 'cambiar-')."; }

docker compose up --build -d

API_PORT="$(grep -E '^API_PORT=' .env | cut -d= -f2 || true)"
WEB_PORT="$(grep -E '^WEB_PORT=' .env | cut -d= -f2 || true)"
API_PORT="${API_PORT:-8000}"
WEB_PORT="${WEB_PORT:-3000}"

echo "Esperando a la API en http://localhost:${API_PORT}/health ..."
for _ in $(seq 1 90); do
  if curl -fsS "http://localhost:${API_PORT}/health" >/dev/null 2>&1; then
    echo
    echo "Listo."
    echo "  Aplicación web : http://localhost:${WEB_PORT}"
    echo "  API (OpenAPI)  : http://localhost:${API_PORT}/docs"
    docker compose ps
    exit 0
  fi
  printf '.'
  sleep 2
done

echo
echo "La API no respondió a tiempo. Revisa: docker compose logs migrate api" >&2
exit 1
