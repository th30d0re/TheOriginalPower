"""Second pass over UNKNOWN spans from ocr_speakers.py.

C-SPAN uses two other layouts:
  - two photos side by side with short labels below (y≈238 at 640x360): crosstalk
    between a justice and counsel → label "a+b"
  - the full bench grid: no single speaker → label "BENCH"
Rewrites ocr_segments.csv (the first pass is kept as ocr_segments_pass1.csv).
"""
import csv
import pathlib
import shutil
import subprocess
import sys
import tempfile

here = pathlib.Path(__file__).parent
SHORT = {
    "ROBERTS": "roberts", "THOMAS": "thomas", "ALITO": "alito", "SOTOMAYOR": "sotomayor",
    "KAGAN": "kagan", "GORSUCH": "gorsuch", "KAVANAUGH": "kavanaugh", "BARRETT": "barrett",
    "JACKSON": "jackson", "PATTERSON": "patterson", "SAUER": "sauer", "PRELOGAR": "prelogar",
}


def labels_at(video, t):
    with tempfile.NamedTemporaryFile(suffix=".png") as f:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", video, "-frames:v", "1",
                        "-vf", "crop=640:22:0:240,scale=1920:-1,format=gray,negate", f.name], check=True)
        txt = subprocess.run(["tesseract", f.name, "-", "--psm", "7"],
                             capture_output=True, text=True).stdout.upper()
    found = [v for k, v in SHORT.items() if k in txt]
    return "+".join(sorted(set(found))) if found else "BENCH"


def main(video):
    seg_path = here / "ocr_segments.csv"
    p1 = here / "ocr_segments_pass1.csv"
    if not p1.exists():
        shutil.copy(seg_path, p1)
    rows = list(csv.DictReader(open(p1)))
    out = []
    for r in rows:
        s, e = float(r["start"]), float(r["end"])
        if r["speaker"] != "UNKNOWN":
            out.append([s, e, r["speaker"]])
            continue
        t = s
        while t < e:  # 1 sample per second inside the span
            lab = labels_at(video, t + 0.25)
            if out and out[-1][2] == lab and abs(out[-1][1] - t) < 1e-6:
                out[-1][1] = min(t + 1, e)
            else:
                out.append([t, min(t + 1, e), lab])
            t += 1
    with open(seg_path, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["start", "end", "speaker"])
        for s, e, spk in out:
            w.writerow([f"{s:.1f}", f"{e:.1f}", spk])
    print(f"{len(out)} segments after overlap pass")


if __name__ == "__main__":
    main(sys.argv[1])
