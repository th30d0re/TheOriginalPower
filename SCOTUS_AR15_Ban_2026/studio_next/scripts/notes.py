#!/usr/bin/env python3
"""Note tracker for the studio. Lists open notes and marks notes done.

Notes live in studio_next/project.json. Done marks live in studio_next/notes_status.json,
so an open studio page that saves its project copy cannot erase them. A mark stores a hash of
the note text: if the note is edited after it was marked, the note counts as open again.

  python3 scripts/notes.py list            # open notes only (default)
  python3 scripts/notes.py list --all      # every note with its state
  python3 scripts/notes.py show 37e1d4c1   # one note in full
  python3 scripts/notes.py done 37e1d4c1 "Division shown on screen (scene ratio)"
  python3 scripts/notes.py wontfix 75e410fe "Speculation about intent; left out"
  python3 scripts/notes.py reopen 37e1d4c1
  python3 scripts/notes.py stats

When the studio runs (port 5198), marks go through its API so they merge with marks made in
the page. Otherwise the tool writes the file directly.
"""
import argparse
import datetime as dt
import json
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECT = ROOT / "project.json"
STATUS = ROOT / "notes_status.json"
API = os.environ.get("STUDIO_URL", "http://127.0.0.1:5198") + "/api/note-status"


def note_hash(text: str) -> str:
    """FNV-1a 32-bit over UTF-8, as 8 hex digits (same as src/noteStatus.ts)."""
    h = 0x811C9DC5
    for b in text.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def load_notes():
    return sorted(json.loads(PROJECT.read_text())["notes"], key=lambda n: n["time"])


def load_status():
    if not STATUS.exists():
        return {"version": 1, "notes": {}}
    return json.loads(STATUS.read_text())


def state(note, status):
    mark = status["notes"].get(note["id"])
    if not mark:
        return "open", None
    if mark["textHash"] != note_hash(note["text"]):
        return "changed", mark
    return mark["status"], mark


def clock(t):
    t = int(t)
    return f"{t // 3600}:{t // 60 % 60:02d}:{t % 60:02d}"


def find(notes, prefix):
    hits = [n for n in notes if n["id"].startswith(prefix)]
    if len(hits) != 1:
        sys.exit(f"{len(hits)} notes match '{prefix}'. Give more of the id.")
    return hits[0]


def send(note_id, mark):
    body = json.dumps({"id": note_id, "mark": mark}).encode()
    try:
        req = urllib.request.Request(API, data=body, method="PATCH", headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=3) as r:
            json.loads(r.read())
        return "studio API"
    except OSError:
        status = load_status()
        if mark:
            status["notes"][note_id] = mark
        else:
            status["notes"].pop(note_id, None)
        tmp = STATUS.with_suffix(".tmp")
        tmp.write_text(json.dumps(status, indent=2) + "\n")
        tmp.replace(STATUS)
        return "file"


def line(n, st, mark, full=False):
    text = n["text"] if full else " ".join(n["text"].split())[:150]
    out = f"[{st:7}] {n['id'][:8]}  {clock(n['time'])}  {text}"
    if full and n.get("during"):
        out += f"\n           during: {n['during']}"
    if mark and (full or st != "open"):
        out += f"\n           {mark['status']} {mark['at'][:10]}: {mark['by']}"
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd")
    p = sub.add_parser("list"); p.add_argument("--all", action="store_true"); p.add_argument("--done", action="store_true")
    p = sub.add_parser("show"); p.add_argument("id")
    for name in ("done", "wontfix"):
        p = sub.add_parser(name); p.add_argument("id"); p.add_argument("resolution")
    p = sub.add_parser("reopen"); p.add_argument("id")
    sub.add_parser("stats")
    a = ap.parse_args()
    notes, status = load_notes(), load_status()

    if a.cmd in (None, "list"):
        for n in notes:
            st, mark = state(n, status)
            is_open = st in ("open", "changed")
            if getattr(a, "all", False) or (getattr(a, "done", False) and not is_open) or (not getattr(a, "done", False) and is_open):
                print(line(n, st, mark))
    elif a.cmd == "show":
        n = find(notes, a.id); print(line(n, *state(n, status), full=True))
    elif a.cmd in ("done", "wontfix"):
        n = find(notes, a.id)
        mark = {"status": a.cmd, "by": a.resolution, "at": dt.datetime.now().astimezone().isoformat(timespec="seconds"),
                "textHash": note_hash(n["text"])}
        print(f"{a.cmd}: {n['id'][:8]} via {send(n['id'], mark)}")
    elif a.cmd == "reopen":
        n = find(notes, a.id); print(f"reopened: {n['id'][:8]} via {send(n['id'], None)}")
    elif a.cmd == "stats":
        counts = {}
        for n in notes:
            st, _ = state(n, status); counts[st] = counts.get(st, 0) + 1
        print(f"{len(notes)} notes: " + ", ".join(f"{v} {k}" for k, v in sorted(counts.items())))


if __name__ == "__main__":
    main()
