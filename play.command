#!/bin/bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-4173}"
URL="http://127.0.0.1:${PORT}"

if ! command -v python3 >/dev/null 2>&1; then
  osascript -e 'display alert "Python 3 is required to launch Classic Snake locally."'
  exit 1
fi

cd "$ROOT_DIR"

python3 -m http.server "$PORT" >/tmp/classic-snake-http.log 2>&1 &
SERVER_PID=$!

cleanup() {
  kill "$SERVER_PID" >/dev/null 2>&1 || true
}

trap cleanup EXIT

sleep 1
open "$URL"

osascript -e 'display dialog "Classic Snake is running in your browser. Close this window to stop the local server." buttons {"Stop"} default button "Stop"'
