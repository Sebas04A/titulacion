#!/usr/bin/env bash
# dev.sh — Gestión del entorno de desarrollo local
# Uso: ./dev.sh [start|stop|status|logs]

set -uo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RUN_DIR="$PROJECT_DIR/.dev"
COMPOSE_FILE="$PROJECT_DIR/infrastructure/docker-compose.yml"
if command -v micromamba &> /dev/null; then
  MICROMAMBA="$(command -v micromamba)"
elif [ -f "/home/sebas/.local/bin/micromamba" ]; then
  MICROMAMBA="/home/sebas/.local/bin/micromamba"
else
  MICROMAMBA="/home/sebas/Apps/micromamba/micromamba"
fi

# ── Colores ──────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; NC='\033[0m'
ok()   { echo -e "  ${GREEN}✓${NC} $*"; }
fail() { echo -e "  ${RED}✗${NC} $*"; }
info() { echo -e "  ${YELLOW}→${NC} $*"; }

# ── Helpers ───────────────────────────────────────────────────────────────────
kill_port() {
  local port=$1
  local pids
  pids=$(lsof -ti:"$port" 2>/dev/null) || true
  [ -n "$pids" ] && echo "$pids" | xargs kill -TERM 2>/dev/null || true
}

wait_for_http() {
  local url=$1 retries=15
  while [ $retries -gt 0 ]; do
    curl -s "$url" > /dev/null 2>&1 && return 0
    sleep 1; retries=$((retries - 1))
  done
  return 1
}

# ── Comandos ──────────────────────────────────────────────────────────────────
cmd_start() {
  mkdir -p "$RUN_DIR"

  # 1. Base de datos
  info "Iniciando base de datos (PostGIS)..."
  podman-compose -f "$COMPOSE_FILE" up -d 2>&1 | tail -2
  ok "Base de datos en :5432"

  # 2. Backend
  info "Iniciando backend (FastAPI)..."
  (cd "$PROJECT_DIR/backend" && "$MICROMAMBA" run -n reportes-quito \
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload \
    >> "$RUN_DIR/backend.log" 2>&1) &
  echo $! > "$RUN_DIR/backend.pid"
  if wait_for_http "http://localhost:8000/api/health"; then
    ok "Backend en http://localhost:8000"
  else
    fail "Backend no respondió a tiempo — revisa: $RUN_DIR/backend.log"
  fi

  # 3. Frontend
  info "Iniciando frontend (Vite)..."
  (cd "$PROJECT_DIR/frontend" && pnpm run dev --host \
    >> "$RUN_DIR/frontend.log" 2>&1) &
  echo $! > "$RUN_DIR/frontend.pid"
  if wait_for_http "http://localhost:5173"; then
    ok "Frontend en http://localhost:5173"
  else
    fail "Frontend no respondió a tiempo — revisa: $RUN_DIR/frontend.log"
  fi

  local_ip=$(ip route get 1 2>/dev/null | awk '{print $7; exit}')

  echo ""
  echo "  Frontend : http://localhost:5173"
  echo "  Backend  : http://localhost:8000"
  echo "  API Docs : http://localhost:8000/docs"
  [ -n "$local_ip" ] && echo "" && \
    echo "  En tu celular (misma red):" && \
    echo "    Frontend : http://${local_ip}:5173" && \
    echo "    Backend  : http://${local_ip}:8000"
  echo ""
  echo "  Para ver logs: ./dev.sh logs [backend|frontend]"
}

cmd_stop() {
  info "Deteniendo frontend (puerto 5173)..."
  kill_port 5173
  rm -f "$RUN_DIR/frontend.pid"
  ok "Frontend detenido"

  info "Deteniendo backend (puerto 8000)..."
  kill_port 8000
  rm -f "$RUN_DIR/backend.pid"
  ok "Backend detenido"

  info "Deteniendo base de datos..."
  podman-compose -f "$COMPOSE_FILE" down 2>&1 | tail -2
  ok "Base de datos detenida"
}

cmd_status() {
  echo ""
  echo "Estado del entorno:"
  echo ""

  # DB
  if podman ps --filter name=reportes_quito_db --format "{{.Status}}" 2>/dev/null | grep -q "Up"; then
    ok "Base de datos  — corriendo (PostGIS :5432)"
  else
    fail "Base de datos  — detenida"
  fi

  # Backend
  if curl -s http://localhost:8000/api/health > /dev/null 2>&1; then
    ok "Backend        — http://localhost:8000  |  docs: /docs"
  else
    fail "Backend        — no responde"
  fi

  # Frontend
  if curl -s http://localhost:5173 > /dev/null 2>&1; then
    ok "Frontend       — http://localhost:5173"
  else
    fail "Frontend       — no responde"
  fi

  echo ""
}

cmd_logs() {
  local svc="${2:-}"
  case "$svc" in
    backend)  tail -f "$RUN_DIR/backend.log" ;;
    frontend) tail -f "$RUN_DIR/frontend.log" ;;
    *)
      echo "Mostrando ambos logs (Ctrl+C para salir):"
      tail -f "$RUN_DIR/backend.log" "$RUN_DIR/frontend.log"
      ;;
  esac
}

# ── Entry point ───────────────────────────────────────────────────────────────
case "${1:-help}" in
  start)  cmd_start ;;
  stop)   cmd_stop ;;
  status) cmd_status ;;
  logs)   cmd_logs "$@" ;;
  *)
    echo "Uso: ./dev.sh <comando>"
    echo ""
    echo "  start   — Arranca DB, backend y frontend"
    echo "  stop    — Para todos los servicios"
    echo "  status  — Muestra el estado de cada servicio"
    echo "  logs    — Tail de logs (backend | frontend | ambos)"
    ;;
esac
