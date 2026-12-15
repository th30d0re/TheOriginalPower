#!/usr/bin/env bash
# Resume omnivoice interjection render (detached). Safe to re-run; skips finished turns.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="$ROOT/studio/public/interjections/render.log"
mkdir -p "$ROOT/studio/public/interjections"
cd "$ROOT"
nohup caffeinate -i python3 -I script/render_interjections.py --all >>"$LOG" 2>&1 &
echo "Started render PID $! — tail -f $LOG"