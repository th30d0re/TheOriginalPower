#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMPCLIP="$(mktemp /tmp/studio-clip.XXXXXX).webm"
cleanup() {
  rm -f "$TMPCLIP"
  if [[ -n "${VITE_PID:-}" ]]; then kill "$VITE_PID" 2>/dev/null || true; fi
  sleep 2
  if pgrep -f "fermion serve phonon-2" >/dev/null; then
  echo "WARN: fermion still running"
  exit 1
  fi
}
trap cleanup EXIT
ffmpeg -y -ss 5628 -t 12 -i "$ROOT/public/audio/25-238.mp3" -c:a libopus "$TMPCLIP" 2>/dev/null
cd "$ROOT"
npx vite --host 127.0.0.1 --port 5179 --strictPort >/tmp/studio-vite-5179.log 2>&1 &
VITE_PID=$!
for i in $(seq 1 60); do
  curl -sf "http://127.0.0.1:5179/" >/dev/null && break
  sleep 0.5
done
TEXT=$(curl -sf -X POST -H "Origin: http://127.0.0.1:5179" -F "file=@$TMPCLIP;type=audio/webm" "http://127.0.0.1:5179/api/transcribe" | python3 -c "import sys,json; print(json.load(sys.stdin).get('text',''))")
echo "TRANSCRIBE: $TEXT"
echo "$TEXT" | grep -qi "how" || echo "WARN: expected fragment not found"
kill "$VITE_PID" 2>/dev/null || true
VITE_PID=
wait "$VITE_PID" 2>/dev/null || true