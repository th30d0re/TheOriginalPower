"""Read the C-SPAN on-screen speaker label over time.

C-SPAN shows the current speaker's name in a fixed band (y=133..161 at 640x360).
Lawyers: label left, photo right. Justices: photo left, label right. The script
OCRs the full-width band, so it handles both layouts.

Method: sample the band at FPS, OCR only when the band image changes (labels are
static within a turn), fuzzy-match the text to the roster, and merge runs into
segments.

Usage: .venv-voice/bin/python SCOTUS_AR15_Ban_2026/attribution/ocr_speakers.py <video>
Writes attribution/ocr_segments.csv and attribution/ocr_raw.csv.
"""
import csv
import difflib
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

FPS = 2
W, H, Y = 640, 28, 133
ROSTER = {
    "CHIEF JUSTICE JOHN ROBERTS": "roberts",
    "JUSTICE CLARENCE THOMAS": "thomas",
    "JUSTICE SAMUEL ALITO": "alito",
    "JUSTICE SONIA SOTOMAYOR": "sotomayor",
    "JUSTICE ELENA KAGAN": "kagan",
    "JUSTICE NEIL GORSUCH": "gorsuch",
    "JUSTICE BRETT KAVANAUGH": "kavanaugh",
    "JUSTICE AMY CONEY BARRETT": "barrett",
    "JUSTICE KETANJI BROWN JACKSON": "jackson",
    "PETER PATTERSON": "patterson",
    "JOHN SAUER": "sauer",
    "ELIZABETH PRELOGAR": "prelogar",
}
KEYS = list(ROSTER)
here = pathlib.Path(__file__).parent


def match(text: str):
    text = " ".join(t for t in text.upper().split() if len(t) > 1 and t.isalpha())
    best, score = None, 0.0
    for k in KEYS:
        # score the roster name against every window of the OCR text
        toks, n = text.split(), len(k.split())
        for i in range(max(1, len(toks) - n + 1)):
            s = difflib.SequenceMatcher(None, " ".join(toks[i:i + n]), k).ratio()
            if s > score:
                best, score = k, s
    return (ROSTER[best], score) if score >= 0.75 else (None, score)


def ocr(img: Image.Image) -> str:
    with tempfile.NamedTemporaryFile(suffix=".png") as f:
        img.resize((W * 3, H * 3)).save(f.name)
        r = subprocess.run(["tesseract", f.name, "-", "--psm", "7"],
                           capture_output=True, text=True)
    return r.stdout.strip()


def main(video: str):
    cmd = ["ffmpeg", "-v", "error", "-i", video, "-vf",
           f"fps={FPS},crop={W}:{H}:0:{Y},format=gray,negate",
           "-f", "rawvideo", "-pix_fmt", "gray", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    size = W * H
    prev, prev_label, i = None, (None, 0.0, ""), 0
    raw = []
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        a = np.frombuffer(buf, np.uint8).reshape(H, W)
        if prev is None or np.abs(a.astype(int) - prev).mean() > 6:
            text = ocr(Image.fromarray(a))
            spk, sc = match(text)
            prev_label = (spk, sc, text)
        prev = a.astype(int)
        raw.append((i / FPS, *prev_label))
        i += 1
    proc.wait()

    with open(here / "ocr_raw.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["t", "speaker", "score", "ocr_text"])
        w.writerows(raw)

    # merge runs; a None between two equal labels inherits the label
    segs = []
    for t, spk, sc, _ in raw:
        if segs and segs[-1][2] == spk:
            segs[-1][1] = t + 1 / FPS
        else:
            segs.append([t, t + 1 / FPS, spk])
    with open(here / "ocr_segments.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["start", "end", "speaker"])
        for s, e, spk in segs:
            w.writerow([f"{s:.1f}", f"{e:.1f}", spk or "UNKNOWN"])
    known = sum(1 for r in raw if r[1])
    print(f"{len(raw)} samples, {known} labeled ({known/len(raw):.0%}), {len(segs)} segments")


if __name__ == "__main__":
    main(sys.argv[1])
