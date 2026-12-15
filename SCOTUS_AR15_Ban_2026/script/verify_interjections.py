#!/usr/bin/env python3
"""Transcribe each rendered interjection and flag any that do not match its text."""
import difflib, json, re
from pathlib import Path
import mlx_whisper
D = Path(__file__).resolve().parent.parent / "studio/public/interjections"
norm = lambda t: re.findall(r"[a-z]+", t.lower())
items = json.loads((D / "manifest.json").read_text())["items"]
bad, n = [], 0
for i, x in enumerate(items):
    f = D / x["file"]
    if not x.get("duration") or not f.exists():
        bad.append(f"MISSING turn {i+1}: {x['text'][:80]}"); continue
    n += 1
    got = mlx_whisper.transcribe(str(f), path_or_hf_repo="mlx-community/whisper-large-v3-turbo")["text"]
    r = difflib.SequenceMatcher(None, norm(x["text"]), norm(got), autojunk=False).ratio()
    if r < 0.8:
        bad.append(f"CHECK turn {i+1} match={r:.2f} file={x['file']}\n  script: {x['text'][:300]}\n  heard:  {got.strip()[:300]}")
(D / "verify.txt").write_text(f"{n} of {len(items)} rendered, {len(bad)} to check\n" + "\n".join(bad) + "\n")
print(n, "rendered;", len(bad), "to check")
