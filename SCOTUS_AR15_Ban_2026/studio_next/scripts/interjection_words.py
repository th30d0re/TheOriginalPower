#!/usr/bin/env python3
"""Word timings for interjection WAVs → public/interjections/words.json and peaks.json."""
from __future__ import annotations

import array
import difflib
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

STUDIO = Path(__file__).resolve().parents[1]
BOOK = STUDIO.parents[1]  # TheOriginalPower (studio_next/../..)
MANIFEST = STUDIO / "public/interjections/manifest.json"
OUT_WORDS = STUDIO / "public/interjections/words.json"
OUT_PEAKS = STUDIO / "public/interjections/peaks.json"
WAV_DIR = STUDIO / "public/interjections"
PY = BOOK / ".venv-voice/bin/python"
MODEL = "mlx-community/whisper-large-v3-turbo"
BUCKET = 0.05
TOKEN_RE = re.compile(r"[a-z0-9]+(?:'[a-z0-9]+)*", re.I)


def tokenize(text: str) -> list[str]:
    return [m.group(0).lower() for m in TOKEN_RE.finditer(text.replace("’", "'"))]


def peaks_for_wav(path: Path) -> list[float]:
    with wave.open(str(path), "rb") as w:
        n = w.getnframes()
        sr = w.getframerate()
        raw = w.readframes(n)
        width = w.getsampwidth()
    if width == 2:
        samp = array.array("h")
        samp.frombytes(raw)
        vals = [abs(x) / 32768.0 for x in samp]
    else:
        vals = [0.0]
    buckets = int((len(vals) / sr) / BUCKET) + 1
    out = [0.0] * buckets
    for i, v in enumerate(vals):
        b = int((i / sr) / BUCKET)
        if b < buckets:
            out[b] = max(out[b], v)
    return out


def align_words(text: str, whisper_words: list[tuple[str, float, float]], clip_dur: float) -> tuple[list[list[float]], int]:
    display = text.split()
    official: list[str] = []
    spans: list[tuple[int, int]] = []
    for dw in display:
        start = len(official)
        official.extend(tokenize(dw))
        spans.append((start, len(official)))

    w_tokens = [tokenize(w[0])[0] if tokenize(w[0]) else "" for w in whisper_words]
    w_times = [(w[1], w[2]) for w in whisper_words]
    matcher = difflib.SequenceMatcher(None, official, w_tokens, autojunk=False)
    matched: dict[int, int] = {}
    for block in matcher.get_matching_blocks():
        for off in range(block.size):
            matched[block.a + off] = block.b + off

    n = len(official)
    token_times: list[list[float]] = [[0.0, 0.0]] * n
    prev_end = 0.0
    interpolated = 0
    for i in range(n):
        if i in matched:
            j = matched[i]
            token_times[i] = [w_times[j][0], w_times[j][1]]
            prev_end = token_times[i][1]
        else:
            interpolated += 1
            t0 = max(prev_end, token_times[i - 1][1] if i else 0.0)
            t1 = min(clip_dur, t0 + 0.15)
            token_times[i] = [t0, t1]
            prev_end = t1

    word_times: list[list[float]] = []
    for first, last in spans:
        if first >= last:
            word_times.append([round(prev_end, 3), round(min(clip_dur, prev_end + 0.05), 3)])
            continue
        w_start = token_times[first][0]
        w_end = token_times[last - 1][1]
        if word_times and w_start < word_times[-1][1]:
            w_start = word_times[-1][1]
        w_end = max(w_start, min(clip_dur, w_end))
        word_times.append([round(w_start, 3), round(w_end, 3)])
        prev_end = w_end

    for i in range(1, len(word_times)):
        if word_times[i][0] < word_times[i - 1][1]:
            word_times[i][0] = word_times[i - 1][1]
        if word_times[i][1] < word_times[i][0]:
            word_times[i][1] = min(clip_dur, word_times[i][0] + 0.05)

    return word_times, interpolated


def transcribe_mlx(wav: Path) -> list[tuple[str, float, float]]:
    code = f"""
import json, mlx_whisper
r = mlx_whisper.transcribe({str(wav)!r}, path_or_hf_repo={MODEL!r}, word_timestamps=True, condition_on_previous_text=False)
words = []
for seg in r.get('segments', []):
    for w in seg.get('words', []) or []:
        words.append([w.get('word','').strip(), float(w['start']), float(w['end'])])
print(json.dumps(words))
"""
    proc = subprocess.run([str(PY), "-c", code], capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr[-2000:])
    raw = json.loads(proc.stdout.strip())
    return [(a, b, c) for a, b, c in raw]


def transcribe_pieces(wav: Path) -> list[tuple[str, float, float]]:
    """Transcribe in 12-20 s pieces cut at pauses. One full pass can skip a passage or loop on a long take."""
    import tempfile

    with wave.open(str(wav), "rb") as w:
        params, sr, total = w.getparams(), w.getframerate(), w.getnframes() / w.getframerate()
        raw, frame = w.readframes(w.getnframes()), w.getsampwidth() * w.getnchannels()
    peaks = peaks_for_wav(wav)
    cuts = [0.0]
    while total - cuts[-1] > 22:
        lo, hi = int((cuts[-1] + 12) / BUCKET), int((cuts[-1] + 20) / BUCKET)
        cuts.append(min(range(lo, hi), key=lambda b: sum(peaks[b - 2 : b + 3])) * BUCKET + BUCKET / 2)
    cuts.append(total)
    words: list[tuple[str, float, float]] = []
    with tempfile.TemporaryDirectory() as tmp:
        for t0, t1 in zip(cuts, cuts[1:]):
            piece = Path(tmp) / "piece.wav"
            with wave.open(str(piece), "wb") as out:
                out.setparams(params)
                out.writeframes(raw[int(t0 * sr) * frame : int(t1 * sr) * frame])
            words += [(a, b + t0, c + t0) for a, b, c in transcribe_mlx(piece)]
    return words


def longest_gap(times: list[list[float]]) -> float:
    return max((b[0] - a[1] for a, b in zip(times, times[1:])), default=0.0)


def validate_entry(text: str, times: list[list[float]], clip_dur: float) -> bool:
    words = text.split()
    if len(words) != len(times):
        return False
    prev = -1.0
    for t0, t1 in times:
        if t0 < prev - 1e-6 or t1 < t0 or t1 > clip_dur + 0.05:
            return False
        prev = t1
    return True


def main() -> None:
    if not PY.exists():
        sys.exit(f"Missing {PY}")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    existing_words = json.loads(OUT_WORDS.read_text(encoding="utf-8")) if OUT_WORDS.exists() else {}
    existing_peaks = json.loads(OUT_PEAKS.read_text(encoding="utf-8")) if OUT_PEAKS.exists() else {}
    total_interp = 0
    processed = 0
    for it in manifest.get("items", []):
        dur = it.get("duration")
        if not dur:
            continue
        iid = it["id"]
        wav = WAV_DIR / it["file"]
        if not wav.exists():
            print(f"SKIP missing wav {iid}", flush=True)
            continue
        if iid in existing_words and iid in existing_peaks:
            continue
        print(f"Processing {iid} ({dur:.1f}s)…", flush=True)
        existing_peaks[iid] = peaks_for_wav(wav)
        w = transcribe_mlx(wav)
        aligned, interp = align_words(it["text"], w, float(dur))
        if longest_gap(aligned) > 2.5:
            aligned, interp = align_words(it["text"], transcribe_pieces(wav), float(dur))
            print(f"  skipped passage: timed again in pieces, longest gap now {longest_gap(aligned):.2f}s", flush=True)
        total_interp += interp
        if not validate_entry(it["text"], aligned, float(dur)):
            print(f"WARN validate failed {iid} words={len(aligned)} script={len(it['text'].split())}", flush=True)
        existing_words[iid] = aligned
        processed += 1
        OUT_WORDS.write_text(json.dumps(existing_words, separators=(",", ":")), encoding="utf-8")
        OUT_PEAKS.write_text(json.dumps(existing_peaks, separators=(",", ":")), encoding="utf-8")

    import screen_text

    screen_text.write()  # digits for the screen
    rendered = [it for it in manifest.get("items", []) if it.get("duration")]
    print(f"Done. processed={processed} maps={len(existing_words)} peaks={len(existing_peaks)} interpolated_tokens={total_interp}")
    missing = [it["id"] for it in rendered if it["id"] not in existing_words]
    if missing:
        print(f"MISSING: {len(missing)} ids", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()