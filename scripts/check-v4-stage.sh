#!/usr/bin/env bash
set -euo pipefail
stage="$1"
NEXT_PUBLIC_RECOVERY_STAGE="$stage" npm run build
npm run typecheck
npm test
node --test tests/modular-runtime.mjs
node --test tests/state-contracts-v4.mjs
node_modules/.bin/next start --hostname 127.0.0.1 --port 3000 >/tmp/next-v4.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 30); do if curl -fsS http://127.0.0.1:3000/ >/dev/null; then break; fi; sleep 1; done
curl -fsS http://127.0.0.1:3000/ >/dev/null
npm run test:browser
RECOVERY_STAGE="v4-$stage" node tests/browser-parity-v3.mjs
RECOVERY_STAGE="$stage" node tests/browser-visual-v4.mjs
