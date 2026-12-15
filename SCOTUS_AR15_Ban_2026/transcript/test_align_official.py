#!/usr/bin/env python3
"""Acceptance tests for official transcript parsing and audio alignment."""

from pathlib import Path
import re

from align_official import SPEAKERS, align_turns, make_report, parse_official


HERE = Path(__file__).resolve().parent


def run_tests() -> None:
    turns = parse_official(HERE / "official_transcript.txt")
    assert len(turns) >= 640, len(turns)
    assert turns[0]["speaker"] == "roberts", turns[0]
    assert turns[0]["text"].startswith("We will hear"), turns[0]["text"]
    assert {turn["speaker"] for turn in turns} <= set(SPEAKERS.values())
    assert all("Heritage Reporting" not in turn["text"] for turn in turns)
    assert all(
        not re.match(r"^\d{1,2}\s{2,}\S", turn["text"]) for turn in turns
    )

    aligned, overall = align_turns(turns, HERE / "raw_whisper.json")
    assert overall >= 0.80, overall
    assert all(
        left["start"] <= right["start"]
        for left, right in zip(aligned, aligned[1:])
    )
    good = sum(turn["matched_fraction"] >= 0.5 for turn in aligned)
    assert good / len(aligned) >= 0.95, (good, len(aligned))
    first_patterson = next(turn for turn in aligned if turn["speaker"] == "patterson")
    assert 360 <= first_patterson["start"] <= 380, first_patterson["start"]
    print(make_report(aligned, overall), end="")


if __name__ == "__main__":
    run_tests()
