#!/usr/bin/env python3
"""Verify bug_sentences.json against the hearing turns and the bug index.

Each row must quote an exact slice of a candidate turn: a turn by one of the
hit's speakers that starts at or before the hit and ends no more than 180
seconds earlier. Bug ids must exist in bugs.json.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
DATA = HERE / "public" / "data"
turns = json.loads((DATA / "turns.json").read_text())
index = json.loads((DATA / "bugs.json").read_text())
rows = json.loads((DATA / "bug_sentences.json").read_text())

bug_ids = {b["id"] for b in index["bugs"]}
hits = {h["id"]: h for h in index["hits"]}
errors = []

if not isinstance(rows, list):
    errors.append("bug_sentences.json is not an array")
    rows = []

for n, row in enumerate(rows):
    where = f"row {n}"
    turn_i = row.get("turn")
    if not isinstance(turn_i, int) or not 0 <= turn_i < len(turns):
        errors.append(f"{where}: turn {turn_i!r} out of range")
        continue
    turn = turns[turn_i]
    quote = row.get("quote")
    start, end = row.get("start"), row.get("end")
    if not isinstance(quote, str) or not isinstance(start, int) or not isinstance(end, int):
        errors.append(f"{where}: start, end, and quote must be present")
        continue
    if turn["text"][start:end] != quote:
        errors.append(f"{where}: quote is not turns[{turn_i}].text[{start}:{end}]")
    hit_id = row.get("hit")
    hit = hits.get(hit_id)
    if hit is None:
        errors.append(f"{where}: unknown hit {hit_id!r}")
    else:
        if turn["speaker"] not in hit.get("speakers", []):
            errors.append(f"{where}: {turn['speaker']} is not a speaker on {hit_id}")
        if turn["start"] > hit["at"] or hit["at"] - turn["end"] > 180:
            errors.append(f"{where}: turn {turn_i} is outside the 180s window before {hit_id}")
    for bug in row.get("bugs", []):
        if bug not in bug_ids:
            errors.append(f"{where}: unknown bug {bug}")

print(len(rows))
if errors:
    print(f"{len(errors)} errors", file=sys.stderr)
    for err in errors:
        print(err, file=sys.stderr)
    sys.exit(1)
