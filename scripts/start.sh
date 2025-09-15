#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)
BACKEND_DIR="$ROOT_DIR/backend/cmd/server"
FRONTEND_DIR="$ROOT_DIR/frontend"

export NEXT_PUBLIC_API_BASE_URL="http://localhost:8080"

echo "[start] building backend"
mkdir -p "$ROOT_DIR/bin"
( cd "$BACKEND_DIR" && go build -o "$ROOT_DIR/bin/server" . )

echo "[start] building frontend"
( cd "$FRONTEND_DIR" && npm run build )

echo "[start] starting backend"
"$ROOT_DIR/bin/server" &
BACK_PID=$!

cleanup() {
  if kill -0 "$BACK_PID" 2>/dev/null; then
    echo "[start] stopping backend (pid $BACK_PID)"
    kill "$BACK_PID" 2>/dev/null || true
    wait "$BACK_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "[start] starting frontend"
( cd "$FRONTEND_DIR" && npm start )
