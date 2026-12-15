#!/usr/bin/env bash
# Dictation API smoke on port 5181 (start Vite there first). Does not use CDP fake mic.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MIC="${MIC:-/private/tmp/claude-501/-Users-emmanuel-Documents-R-sum-/fc480f29-fa91-4874-a2f5-ae4a7c9a91ea/scratchpad/mic.wav}"
TMPWEBM="$(mktemp /tmp/studio-dictate.XXXXXX).webm"
trap 'rm -f "$TMPWEBM"' EXIT
curl -sf "http://127.0.0.1:5181/" >/dev/null
ffmpeg -y -i "$MIC" -t 8 -c:a libopus "$TMPWEBM" 2>/dev/null
TEXT=$(curl -sf -X POST -H "Origin: http://127.0.0.1:5181" -F "file=@$TMPWEBM;type=audio/webm" "http://127.0.0.1:5181/api/transcribe" | python3 -c "import sys,json; print(json.load(sys.stdin).get('text',''))")
echo "TRANSCRIBE: $TEXT"
test -n "$TEXT"