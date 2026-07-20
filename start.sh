#!/usr/bin/env bash
# ==============================================================
# start.sh – Linux / macOS convenience startup script
# ==============================================================
# Usage: bash start.sh
# Starts backend and frontend concurrently.

set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== AI Research Assistant ==="

# ── Backend ──────────────────────────────────────────────────
start_backend() {
  echo "Starting backend on port 8000..."
  cd "$ROOT/backend"
  if [ ! -d ".venv" ]; then
    python3 -m venv .venv
  fi
  source .venv/bin/activate
  pip install -r requirements.txt -q
  uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
  BACKEND_PID=$!
  echo "Backend PID: $BACKEND_PID"
}

# ── Frontend ─────────────────────────────────────────────────
start_frontend() {
  echo "Starting frontend on port 5173..."
  cd "$ROOT/frontend"
  npm install -s
  npm run dev &
  FRONTEND_PID=$!
  echo "Frontend PID: $FRONTEND_PID"
}

start_backend
start_frontend

echo ""
echo "Backend  → http://localhost:8000"
echo "API Docs → http://localhost:8000/docs"
echo "Frontend → http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both services."

wait
