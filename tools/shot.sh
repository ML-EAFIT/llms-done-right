#!/bin/bash
# uso: shot.sh nombre "hash" [ancho] [alto] [wait] [act...]
D="$(cd "$(dirname "$0")" && pwd)"; name="$1"; h="$2"; W="${3:-1500}"; H="${4:-900}"; wait="${5:-3500}"; if [ $# -ge 5 ]; then shift 5; else shift $#; fi
url="http://127.0.0.1:8765/tools/harness.html?wait=$wait&h=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$h")"
for a in "$@"; do url="$url&act=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$a")"; done
timeout 90 firefox --headless --no-remote --profile "$D/ffprof" --window-size=$W,$H --screenshot "$D/shots/$name.png" "$url" >/dev/null 2>&1
ls -la "$D/shots/$name.png" | awk '{print $5, $9}'
