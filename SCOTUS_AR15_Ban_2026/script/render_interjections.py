#!/usr/bin/env python3
"""Render Emmanuel Theodore interjections via scriptCast (omnivoice).

Resumable batch: writes studio/public/interjections/manifest.json after each turn.
Run from anywhere; paths are absolute under this case dir.

Usage:
  python3 -I script/render_interjections.py --probe
  python3 -I script/render_interjections.py --turns cold_open_2
  python3 -I script/render_interjections.py --all
"""
from __future__ import annotations

import os
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import wave
from dataclasses import dataclass
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
CASE_DIR = SCRIPT_DIR.parent
BOOK_REPO = Path("/Users/emmanuel/Documents/Theory/TheOriginalPower")
TRANSCRIPT = SCRIPT_DIR / "KHAYA_v_COOK_COUNTY.md"
VOICES = SCRIPT_DIR / "voices.yaml"
OUT_DIR = Path(os.environ["IX_OUT"]) if os.environ.get("IX_OUT") else CASE_DIR / "studio" / "public" / "interjections"
WORK_DIR = OUT_DIR / "_work"
MANIFEST_PATH = OUT_DIR / "manifest.json"
CLIPS_YAML = SCRIPT_DIR / "archive" / "clips.yaml"
LOG_PATH = OUT_DIR / "render.log"

SCRIPTCAST = BOOK_REPO / ".venv-voice" / "bin" / "scriptcast"
WHISPER = BOOK_REPO / ".venv-voice" / "bin" / "whisper"

SPEAKER_HDR = re.compile(r"^\s*(?P<name>.+?)\s*\(\d{1,3}:\d{2}\)\s*$")
CLIP_TAG = re.compile(r"\[clip:([A-Za-z0-9_\-]+)\]")
COMMENT = re.compile(r"<!--.*?-->", re.DOTALL)
TAG = re.compile(r"\[[^\]]+\]")


def spoken_hash(text: str) -> str:
    payload = WHITESPACE.sub(" ", text).strip().encode("utf-8")
    return hashlib.sha256(payload).hexdigest()[:16]


WHITESPACE = re.compile(r"\s+")


def clean_spoken(raw: str) -> str:
    raw = COMMENT.sub(" ", raw)
    raw = TAG.sub(" ", raw)
    return WHITESPACE.sub(" ", raw).strip()


def load_clips() -> dict[str, float]:
    """Return clip_id -> end time (seconds) from archive/clips.yaml."""
    ends: dict[str, float] = {}
    if not CLIPS_YAML.exists():
        return ends
    current: str | None = None
    for line in CLIPS_YAML.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^\s{2}([a-z0-9_]+):\s*$", line)
        if m:
            current = m.group(1)
            continue
        if current and line.strip().startswith("end:"):
            ends[current] = float(line.split(":", 1)[1].strip())
    return ends


def parse_script() -> list[dict]:
    """Ordered interjection items with schedule anchor `at` (official-audio seconds)."""
    clip_ends = load_clips()
    lines = TRANSCRIPT.read_text(encoding="utf-8").splitlines()
    items: list[dict] = []
    last_at = 0.0
    cold_open_followups = False
    seen_c00 = False

    i = 0
    while i < len(lines):
        line = lines[i]
        sm = SPEAKER_HDR.match(line)
        if not sm:
            i += 1
            continue
        name = sm.group("name").strip()
        body_lines: list[str] = []
        i += 1
        while i < len(lines):
            nxt = lines[i]
            if SPEAKER_HDR.match(nxt):
                break
            if nxt.strip().startswith("<!-- SEG"):
                i += 1
                break
            body_lines.append(nxt)
            i += 1
        body = "\n".join(body_lines)
        if name == "Oral Argument":
            m = CLIP_TAG.search(body)
            if m:
                cid = m.group(1)
                # Only the first play of c00 is the cold open; its replay is in hearing order.
                if cid == "c00_cold_open_kevlar" and not seen_c00:
                    seen_c00 = True
                    cold_open_followups = True
                    last_at = 0.0
                else:
                    cold_open_followups = False
                    last_at = clip_ends.get(cid, last_at)
            continue
        if name == "Emmanuel Theodore":
            spoken = clean_spoken(body)
            if not spoken:
                continue
            at = 0.0 if cold_open_followups else last_at
            tid = spoken_hash(spoken)
            items.append(
                {
                    "id": tid,
                    "at": at,
                    "text": spoken,
                    "body": body.strip(),
                    "header": line.strip(),
                    "file": f"{tid}.wav",
                }
            )
    return items


@dataclass
class TurnSlice:
    index: int
    item: dict


def write_slice_md(turns: list[TurnSlice], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    chunks: list[str] = []
    for t in turns:
        chunks.append(t.item["header"])
        chunks.append(t.item["body"])
        chunks.append("")
    path.write_text("\n".join(chunks), encoding="utf-8")


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / float(w.getframerate())


def load_manifest() -> dict:
    if MANIFEST_PATH.exists():
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    return {"version": 1, "items": []}


def save_manifest(manifest: dict) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def merge_manifest_items(parsed: list[dict], manifest: dict) -> None:
    by_id = {x["id"]: x for x in manifest.get("items", [])}
    merged: list[dict] = []
    for p in parsed:
        old = by_id.get(p["id"], {})
        merged.append(
            {
                "id": p["id"],
                "file": p["file"],
                "at": p["at"],
                "text": p["text"],
                "duration": old.get("duration"),
            }
        )
    manifest["items"] = merged
    save_manifest(manifest)


def run_scriptcast(md_path: Path, episode: str, max_turns: int | None = None) -> Path:
    cmd = [
        str(SCRIPTCAST),
        "--transcript",
        str(md_path),
        "--voices",
        str(VOICES),
        "--episode-id",
        episode,
        "--out-dir",
        str(WORK_DIR),
        "--resume",
    ]
    if max_turns is not None:
        cmd.extend(["--max-turns", str(max_turns)])
    import os

    env = os.environ.copy()
    log_line = f"$ {' '.join(cmd)}\n"
    with open(LOG_PATH, "a", encoding="utf-8") as log:
        log.write(log_line)
    proc = subprocess.run(cmd, cwd=BOOK_REPO, env=env, capture_output=True, text=True)
    with open(LOG_PATH, "a", encoding="utf-8") as log:
        log.write(proc.stdout)
        if proc.stderr:
            log.write(proc.stderr)
    if proc.returncode != 0:
        raise RuntimeError(f"scriptcast failed ({proc.returncode}): {proc.stderr[-2000:]}")
    out_root = WORK_DIR / episode
    return out_root


def join_turn(out_root: Path, turn_index: int, dest: Path) -> None:
    """Join every segment of a turn, with its pauses, into one wav."""
    data = json.loads((out_root / "episode_manifest.json").read_text(encoding="utf-8"))
    turn = next(t for t in data["turns"] if t["turn_index"] == turn_index)
    segs = sorted(turn["segments"], key=lambda x: x["chunk_index"])
    params, out, prev_end = None, bytearray(), None
    for seg in segs:
        with wave.open(str(out_root / seg["segment_wav"]), "rb") as w:
            fmt = (w.getnchannels(), w.getsampwidth(), w.getframerate())
            params = params or fmt
            if fmt != params:
                raise RuntimeError(f"segment formats differ in turn {turn_index}")
            frames = w.readframes(int(seg["speech_duration_ms"] * fmt[2] / 1000))
        if prev_end is not None:
            gap = max(0, seg["start_ms"] - prev_end)
            out += bytes(int(gap * params[2] / 1000) * params[0] * params[1])
        out += frames
        prev_end = seg["start_ms"] + seg["speech_duration_ms"]
    tmp = dest.with_suffix(".tmp")
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(params[0]); w.setsampwidth(params[1]); w.setframerate(params[2])
        w.writeframes(bytes(out))
    tmp.replace(dest)


def probe_omnivoice() -> None:
    if not SCRIPTCAST.exists():
        raise SystemExit(f"scriptcast not found: {SCRIPTCAST}")
    if not VOICES.exists():
        raise SystemExit(f"voices.yaml missing: {VOICES}")
    ref = BOOK_REPO / "voices/candidates/emmanuel_expressive_clean.wav"
    if not ref.exists():
        raise SystemExit(f"reference audio missing for omnivoice: {ref}")


def render_turns(
    slices: list[TurnSlice],
    episode: str,
    verify_whisper: bool = False,
) -> None:
    probe_omnivoice()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    parsed = parse_script()
    manifest = load_manifest()
    merge_manifest_items(parsed, manifest)

    md = WORK_DIR / f"{episode}.md"
    write_slice_md(slices, md)
    out_root = run_scriptcast(md, episode, max_turns=len(slices))

    for j, sl in enumerate(slices):
        dest = OUT_DIR / sl.item["file"]
        join_turn(out_root, j, dest)
        dur = wav_duration(dest)
        for row in manifest["items"]:
            if row["id"] == sl.item["id"]:
                row["duration"] = round(dur, 3)
                row["file"] = sl.item["file"]
        save_manifest(manifest)
        with open(LOG_PATH, "a", encoding="utf-8") as log:
            log.write(f"OK {sl.item['id']} {dur:.2f}s -> {dest.name}\n")

        if verify_whisper and WHISPER.exists():
            tr = subprocess.run(
                [str(WHISPER), str(dest), "--model", "base", "--language", "en", "--output_format", "txt"],
                capture_output=True,
                text=True,
            )
            txt_path = dest.with_suffix(".txt")
            got = txt_path.read_text(encoding="utf-8").strip() if txt_path.exists() else ""
            with open(LOG_PATH, "a", encoding="utf-8") as log:
                log.write(f"WHISPER: {got[:200]}\n")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--probe", action="store_true")
    parser.add_argument("--turns", choices=["cold_open_2", "all"], default="all")
    parser.add_argument("--all", action="store_true", help="alias for --turns all")
    parser.add_argument("--verify", action="store_true")
    parser.add_argument("--start", type=int, default=0)
    args = parser.parse_args()
    if args.probe:
        probe_omnivoice()
        print("omnivoice reference OK")
        return

    parsed = parse_script()
    if not parsed:
        raise SystemExit("No Emmanuel turns parsed")

    if args.turns == "cold_open_2" and not args.all:
        chosen = parsed[:2]
    else:
        chosen = parsed[args.start :]

    manifest = load_manifest()
    merge_manifest_items(parsed, manifest)
    verify = args.verify or (args.turns == "cold_open_2" and not args.all)

    done = {r["id"] for r in manifest.get("items", []) if r.get("duration")}
    todo = [x for x in chosen if x["id"] not in done]
    size = 6  # the voice model loads once per batch
    for k in range(0, len(todo), size):
        batch = todo[k : k + size]
        key = spoken_hash(" ".join(x["id"] for x in batch))
        render_turns([TurnSlice(n, x) for n, x in enumerate(batch)], f"khaya_ix_{key}")

    print(f"Processed {len(chosen)} turns -> {OUT_DIR}")


if __name__ == "__main__":
    main()