#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)

echo "[install] ensuring frontend deps"
( cd "$ROOT_DIR/frontend" && npm ci || npm install )

echo "[install] fetching Go modules"
( cd "$ROOT_DIR/backend/cmd/server" && go mod tidy )

echo "[install] done"

