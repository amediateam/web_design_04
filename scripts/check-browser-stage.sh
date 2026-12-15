#!/usr/bin/env bash
set -euo pipefail
node_modules/.bin/next start --hostname 127.0.0.1 --port 3000 > /tmp/next-v3.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 30); do if curl -fsS http://127.0.0.1:3000/ >/dev/null; then break; fi; sleep 1; done
curl -fsS http://127.0.0.1:3000/ >/dev/null
npm run test:browser
RECOVERY_STAGE="$1" node tests/browser-parity-v3.mjs
