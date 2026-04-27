#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

# Load nvm so we get Node 20
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"
nvm use 20 2>/dev/null || true

echo "==> Starting Expense Advisor"

# --- Backend ---
echo "  [backend] Setting up Python virtualenv…"
cd "$ROOT"
if [ ! -d .venv ]; then
  python3 -m venv .venv
fi
source .venv/bin/activate
pip install -q -r backend/requirements.txt

echo "  [backend] Starting FastAPI on http://localhost:8000"
uvicorn backend.main:app --reload --port 8000 &
BACKEND_PID=$!

# --- Frontend ---
echo "  [frontend] Installing npm dependencies…"
cd "$ROOT/frontend"
npm install --silent

echo "  [frontend] Starting Next.js on http://localhost:3000"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  App:     http://localhost:3000"
echo "  API:     http://localhost:8000"
echo ""
echo "  Press Ctrl-C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
