#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

PORT="${PORT:-5000}"
URL="http://localhost:${PORT}"
LOG_FILE="app.log"

echo "=== TYPEME (Node.js) ==="

# Check Node.js
if ! command -v node >/dev/null 2>&1; then
    echo "ERROR: Node.js is not installed."
    echo "Install it from https://nodejs.org/ or via your package manager."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [[ "$NODE_VERSION" -lt 18 ]]; then
    echo "WARNING: Node.js 18+ is recommended. You have $(node -v)"
fi

# Install dependencies if needed
if [[ ! -d "node_modules" ]]; then
    echo "Installing dependencies..."
    npm install
fi

# Free the port if something is already listening
if command -v fuser >/dev/null 2>&1; then
    fuser -k -TERM "${PORT}/tcp" 2>/dev/null || true
elif command -v lsof >/dev/null 2>&1; then
    PIDS=$(lsof -ti "tcp:${PORT}" 2>/dev/null || true)
    if [[ -n "$PIDS" ]]; then
        kill -TERM $PIDS 2>/dev/null || true
    fi
fi

sleep 1

echo "Starting server on port ${PORT}..."
nohup node server.js > "$LOG_FILE" 2>&1 &
SERVER_PID=$!

# Wait for the server to respond
echo "Waiting for website..."
for i in {1..30}; do
    if curl -fsS "$URL" >/dev/null 2>&1; then
        echo "Website started successfully!"
        echo "Open: $URL"
        if command -v xdg-open >/dev/null 2>&1; then
            xdg-open "$URL" >/dev/null 2>&1 &
        fi
        echo "Server log: $LOG_FILE"
        echo "Server PID: $SERVER_PID"
        exit 0
    fi

    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
        echo "ERROR: Server stopped unexpectedly."
        cat "$LOG_FILE"
        exit 1
    fi
    sleep 1
done

echo "ERROR: Website did not respond within 30 seconds."
echo "Check $LOG_FILE for errors."
exit 1
