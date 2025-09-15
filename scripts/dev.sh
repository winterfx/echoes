#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)

BACKEND_DIR="$ROOT_DIR/backend/cmd/server"
FRONTEND_DIR="$ROOT_DIR/frontend"

export NEXT_PUBLIC_API_BASE_URL="http://localhost:8080"

backend_pid=""

cleanup() {
  if [[ -n "${backend_pid}" ]] && kill -0 "${backend_pid}" 2>/dev/null; then
    echo "[dev] stopping backend (pid ${backend_pid})"
    kill "${backend_pid}" 2>/dev/null || true
    wait "${backend_pid}" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "[dev] starting backend (go run) on :8080"
(
  cd "$BACKEND_DIR"
  exec go run .
) &
backend_pid=$!

# Optionally wait for backend health
wait_for_backend() {
  for i in {1..20}; do
    if command -v curl >/dev/null 2>&1; then
      if curl -sSf "http://localhost:8080/health" >/dev/null 2>&1; then
        echo "[dev] backend is healthy"
        return 0
      fi
    fi
    sleep 0.5
  done
  echo "[dev] continue without health confirmation"
}
wait_for_backend

echo "[dev] starting frontend (next dev) on :3000"
(
  cd "$FRONTEND_DIR"
  exec npm run dev
)

