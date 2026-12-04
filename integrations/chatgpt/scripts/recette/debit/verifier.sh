#!/usr/bin/env bash
# All traffic stays on this run's private Docker network.
set -euo pipefail
cd "$(dirname "$0")"
project="avecstudy-quota-$$"
compose=(docker compose -p "$project" -f compose.yml)
trap '"${compose[@]}" down -v >/dev/null' EXIT
"${compose[@]}" up -d
redis=("${compose[@]}" exec -T quota redis-cli)
request() {
  "${compose[@]}" exec -T "$1" curl -sS -o /dev/null -w '%{http_code}' \
    -H 'Accept: application/json, text/event-stream' -H 'Content-Type: application/json' \
    -H 'Authorization: Bearer marqueur-fictif-a-exclure' \
    -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"recette","version":"1"}}}' \
    "http://127.0.0.1:8080${2:-/mcp}"
}
for gate in porte-a porte-b; do
  for i in {1..30}; do
    if [[ "$(request "$gate")" == 200 ]]; then break; fi
    sleep 1
  done
  [[ "$(request "$gate")" == 200 ]]
done
# Place the disposable counter at its boundary, then contend for the last slot.
"${redis[@]}" set avecstudy:mcp 119 px 60000 >/dev/null
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"; "${compose[@]}" down -v >/dev/null' EXIT
request porte-a >"$tmp/a" & a=$!
request porte-b >"$tmp/b" & b=$!
wait "$a"; wait "$b"
[[ "$(cat "$tmp/a" "$tmp/b")" =~ ^(200429|429200)$ ]]
[[ "$(request porte-a)" == 429 && "$(request porte-b)" == 429 ]]
"${redis[@]}" pexpire avecstudy:mcp 1 >/dev/null
sleep 0.1
[[ "$(request porte-b)" == 200 ]]
"${redis[@]}" set avecstudy:oauth 120 px 60000 >/dev/null
[[ "$(request porte-a '/api/chatgpt/token')" == 429 ]]
[[ "$(request porte-b '/app/integrations/chatgpt/autoriser?state=marqueur-fictif-a-exclure')" == 429 ]]
"${compose[@]}" stop quota >/dev/null
[[ "$(request porte-a)" == 503 && "$(request porte-b)" == 503 ]]
"${compose[@]}" logs --no-log-prefix porte-a porte-b >"$tmp/journal"
python3 - "$tmp/journal" <<'PY'
import json,sys
from pathlib import Path
raw=Path(sys.argv[1]).read_text()
assert 'marqueur-fictif' not in raw
logs=[json.loads(line) for line in raw.splitlines() if line.startswith('{')]
assert all(set(row)=={'time','instance','route','status','quota'} for row in logs)
for group,status,decision in [('mcp',200,'allowed'),('mcp',429,'denied'),('oauth',429,'denied'),('mcp',503,'unavailable')]:
 assert len({r['instance'] for r in logs if (r['route'],r['status'],r['quota'])==(group,status,decision)})==2
print('OK deux passerelles et deux MCP, dernier crédit atomique, 429 partagé, renouvellement, OAuth refusé aux deux entrées, panne 503, journaux minimisés')
PY
