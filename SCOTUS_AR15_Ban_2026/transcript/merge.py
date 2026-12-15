"""Join Whisper word timestamps to the OCR speaker segments.

Each word gets the speaker whose on-screen label covers the word's midpoint.
C-SPAN's graphic can trail the audio by a moment, so LAG seconds are added to the
word time before lookup (tune by spot-checking turn changes against the video).

Usage: python3 SCOTUS_AR15_Ban_2026/transcript/merge.py [LAG]
Writes transcript/attributed.json and transcript/attributed.md.
"""
import bisect
import csv
import json
import pathlib
import sys

here = pathlib.Path(__file__).parent
root = here.parent
LAG = float(sys.argv[1]) if len(sys.argv) > 1 else 1.6
NAMES = {
    "roberts": "CHIEF JUSTICE ROBERTS", "thomas": "JUSTICE THOMAS", "alito": "JUSTICE ALITO",
    "sotomayor": "JUSTICE SOTOMAYOR", "kagan": "JUSTICE KAGAN", "gorsuch": "JUSTICE GORSUCH",
    "kavanaugh": "JUSTICE KAVANAUGH", "barrett": "JUSTICE BARRETT", "jackson": "JUSTICE JACKSON",
    "patterson": "MR. PATTERSON", "sauer": "GENERAL SAUER", "prelogar": "MS. PRELOGAR",
    "UNKNOWN": "UNKNOWN",
}

segs = [(float(r["start"]), float(r["end"]), r["speaker"])
        for r in csv.DictReader(open(root / "attribution" / "ocr_segments.csv"))]
starts = [s[0] for s in segs]


def speaker_at(t):
    i = bisect.bisect_right(starts, t) - 1
    return segs[i][2] if i >= 0 and t < segs[i][1] else "UNKNOWN"


words = []
for seg in json.load(open(here / "raw_whisper.json"))["segments"]:
    for w in seg.get("words", []):
        mid = (w["start"] + w["end"]) / 2 + LAG
        words.append({**w, "speaker": speaker_at(mid)})

# Snap each speaker change to the nearest sentence end within SNAP words.
SNAP = 6
ENDS = tuple(".?!-—")
i = 1
while i < len(words):
    if words[i]["speaker"] != words[i - 1]["speaker"]:
        new_spk, old_spk = words[i]["speaker"], words[i - 1]["speaker"]
        best = None
        for d in sorted(range(-SNAP, SNAP + 1), key=abs):
            j = i + d
            if 0 < j < len(words) and words[j - 1]["word"].strip().endswith(ENDS):
                best = j
                break
        if best is not None and best != i:
            lo, hi = sorted((best, i))
            for k in range(lo, hi):
                words[k]["speaker"] = new_spk if best < i else old_spk
            i = max(best, i)
    i += 1

turns = []
for w in words:
    if turns and turns[-1]["speaker"] == w["speaker"]:
        turns[-1]["end"] = w["end"]
        turns[-1]["text"] += w["word"]
    else:
        turns.append({"speaker": w["speaker"], "start": w["start"], "end": w["end"], "text": w["word"]})

(here / "attributed.json").write_text(json.dumps(turns, indent=1))


def hms(t):
    t = int(t)
    return f"{t // 3600}:{t % 3600 // 60:02d}:{t % 60:02d}"


with open(here / "attributed.md", "w") as f:
    f.write("# Khaya v. Cook County / Grant v. Higgins — attributed transcript (machine)\n\n")
    f.write("Source: C-SPAN video; speakers from on-screen labels (OCR), words from Whisper "
            "large-v3-turbo. Verify against the official transcript before quoting.\n\n")
    for t in turns:
        f.write(f"**[{hms(t['start'])}] {NAMES.get(t['speaker'], t['speaker'])}:** {t['text'].strip()}\n\n")

unk = sum(1 for w in words if w["speaker"] == "UNKNOWN")
print(f"{len(words)} words, {len(turns)} turns, {unk} words UNKNOWN ({unk / max(1, len(words)):.1%})")
