#!/usr/bin/env bash
# Backend FastAPI aislado para probar RehniMarket Mobile: BD desechable (postgres-test, tmpfs),
# MinIO desechable, correo apagado y datos de demostración. Nunca toca la BD local ni producción.
#
#   bash scripts/qa-movil-backend.sh start            # solo este equipo (127.0.0.1)
#   QA_PUBLIC_HOST=192.168.1.20 bash scripts/qa-movil-backend.sh start   # alcanzable desde un teléfono
#   bash scripts/qa-movil-backend.sh stop
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${QA_PORT:-58000}"
PUBLIC_HOST="${QA_PUBLIC_HOST:-127.0.0.1}"
WORK="${QA_WORKDIR:-$HOME/.cache/rehnimarket-qa}"
PG_CONTAINER="rehni-market-postgres-test-1"
PG_DB="rehnimarket_test"
MINIO_CONTAINER="rehni-qa-minio"
# Misma imagen fijada en docker-compose.yml para MinIO.
MINIO_IMAGE="cgr.dev/chainguard/minio@sha256:3c60a2a8c4d33409a9bc7a623a7fcbfb4605adc3d89422d2f53b3f673a6e5597"

# Con un host distinto de 127.0.0.1 la API escucha en todas las interfaces para que el teléfono llegue.
if [ "$PUBLIC_HOST" = "127.0.0.1" ]; then BIND="127.0.0.1"; else BIND="0.0.0.0"; fi

stop() {
  if [ -f "$WORK/uvicorn.pid" ]; then
    kill "$(cat "$WORK/uvicorn.pid")" 2>/dev/null || true
    rm -f "$WORK/uvicorn.pid"
  fi
  docker rm -f "$MINIO_CONTAINER" >/dev/null 2>&1 || true
  (cd "$ROOT" && docker compose --profile test stop postgres-test >/dev/null)
  echo "Backend QA detenido (la BD en tmpfs se descarta)."
}

start() {
  mkdir -p "$WORK"
  cd "$ROOT"

  docker compose --profile test up -d --wait postgres-test >/dev/null
  docker exec "$PG_CONTAINER" psql -U rehni_test -d postgres -q \
    -c "DROP DATABASE IF EXISTS $PG_DB" -c "CREATE DATABASE $PG_DB" >/dev/null

  docker rm -f "$MINIO_CONTAINER" >/dev/null 2>&1 || true
  docker run -d --name "$MINIO_CONTAINER" -p 127.0.0.1:59000:9000 \
    --tmpfs /data:uid=65532,gid=65532 \
    -e MINIO_ROOT_USER=qaminio -e MINIO_ROOT_PASSWORD=qaminio-secret-123 \
    "$MINIO_IMAGE" server /data >/dev/null

  (cd RehniMarket-backend && UV_PROJECT_ENVIRONMENT="$WORK/venv" uv sync --python 3.13 --frozen -q)

  # Todas las variables explícitas: Config.py completa con el .env raíz lo que falte, y ese
  # .env apunta a pgbouncer y a Gmail reales.
  cat > "$WORK/backend.env" <<EOF
URL_DATABASE=postgresql://rehni_test:rehni_test@127.0.0.1:55433/$PG_DB
URL_DATABASE_POOLED=postgresql://rehni_test:rehni_test@127.0.0.1:55433/$PG_DB
SECRET_KEY=qa-$(head -c 24 /dev/urandom | base64 | tr -dc 'a-zA-Z0-9')
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_DAYS=7
MINIO_URL=127.0.0.1:59000
MINIO_ROOT_USER=qaminio
MINIO_ROOT_PASSWORD=qaminio-secret-123
URL_FRONTEND=http://127.0.0.1:5173
URL_BACKEND=http://$PUBLIC_HOST:$PORT
RUN_SEED=true
RATE_LIMIT_ENABLED=false
DOCS_ENABLED=true
CORS_EXTRA_ORIGINS=
SMTP_HOST=127.0.0.1
SMTP_PORT=1
SMTP_TIMEOUT=1
SMTP_USERNAME=qa@example.invalid
SMTP_PASSWORD=x
GMAIL_USERNAME=qa@example.invalid
GMAIL_APP_PASSWORD=x
EMAIL_FROM=qa@example.invalid
USER_NAME_OWNER="QA Owner"
OWNER_DEFAULT=owner@qa.example
OWNER_PASSWORD_DEFAULT=QaOwner#2026
EOF

  cd RehniMarket-backend
  set -a
  # shellcheck disable=SC1091
  . "$WORK/backend.env"
  set +a
  "$WORK/venv/bin/alembic" upgrade head >/dev/null 2>&1
  nohup "$WORK/venv/bin/uvicorn" app.main:app --host "$BIND" --port "$PORT" \
    >"$WORK/backend.log" 2>&1 &
  echo $! >"$WORK/uvicorn.pid"

  echo "Sembrando datos de demostración (1-3 min)..."
  for _ in $(seq 1 180); do
    if curl -sf -m 2 "http://127.0.0.1:$PORT/health/database" >/dev/null; then
      echo "Backend QA listo: http://$PUBLIC_HOST:$PORT  (log: $WORK/backend.log)"
      echo "App:          EXPO_PUBLIC_API_URL=http://$PUBLIC_HOST:$PORT"
      echo "Integración:  EXPO_PUBLIC_API_URL=http://127.0.0.1:$PORT pnpm test:integration"
      return 0
    fi
    if ! kill -0 "$(cat "$WORK/uvicorn.pid")" 2>/dev/null; then
      echo "El backend QA no arrancó; revisa $WORK/backend.log" >&2
      exit 1
    fi
    sleep 2
  done
  echo "Tiempo de espera agotado; revisa $WORK/backend.log" >&2
  exit 1
}

case "${1:-}" in
  start) start ;;
  stop) stop ;;
  *) echo "Uso: $0 start|stop" >&2; exit 2 ;;
esac
