#!/usr/bin/env python3
"""Align the Supreme Court's official transcript to Whisper word times."""

from __future__ import annotations

import argparse
import difflib
import json
import re
from bisect import bisect_left
from pathlib import Path


SPEAKERS = {
    "CHIEF JUSTICE ROBERTS": "roberts",
    "JUSTICE THOMAS": "thomas",
    "JUSTICE ALITO": "alito",
    "JUSTICE SOTOMAYOR": "sotomayor",
    "JUSTICE KAGAN": "kagan",
    "JUSTICE GORSUCH": "gorsuch",
    "JUSTICE KAVANAUGH": "kavanaugh",
    "JUSTICE BARRETT": "barrett",
    "JUSTICE JACKSON": "jackson",
    "MR. PATTERSON": "patterson",
    "GENERAL SAUER": "sauer",
    "MS. PRELOGAR": "prelogar",
}

TOKEN_RE = re.compile(r"[a-z0-9]+(?:'[a-z0-9]+)*")
NUMBERED_LINE_RE = re.compile(r"^\s*(\d{1,2})\s+(.*?)\s*$")
TURN_RE = re.compile(
    r"^(CHIEF JUSTICE ROBERTS|JUSTICE (?:THOMAS|ALITO|SOTOMAYOR|KAGAN|GORSUCH|KAVANAUGH|BARRETT|JACKSON)|MR\. PATTERSON|GENERAL SAUER|MS\. PRELOGAR):\s*(.*)$"
)
SUBMISSION_RE = re.compile(r"\(Whereupon,.*the case\s*$", re.IGNORECASE)
HEADING_RE = re.compile(
    r"^(?:ORAL ARGUMENT OF|REBUTTAL ARGUMENT OF|ON BEHALF OF|FOR THE UNITED STATES,|SUPPORTING THE PETITIONERS)"
)


def tokenize(text: str) -> list[str]:
    """Return normalized lexical tokens while retaining internal apostrophes."""
    return TOKEN_RE.findall(text.lower().replace("’", "'"))


def _page_number(chunk: str) -> int | None:
    """Read the printed page number near the top of a form-feed page."""
    lines = chunk.splitlines()
    for line in lines[:12]:
        stripped = line.strip()
        if stripped.isdigit() and 1 <= int(stripped) <= 162:
            return int(stripped)
    return None


def _join_lines(parts: list[str]) -> str:
    result = ""
    for part in parts:
        part = part.strip()
        if not part:
            continue
        if result.endswith("-") and not result.endswith("--"):
            result = result[:-1] + part
        else:
            result = (result + " " + part).strip()
    return re.sub(r"\s+", " ", result).strip()


def parse_official(path: str | Path) -> list[dict]:
    """Parse numbered argument pages into normalized speaker turns."""
    raw = Path(path).read_text(encoding="utf-8")
    turns: list[dict] = []
    current: dict | None = None
    finished = False

    for chunk in raw.split("\f"):
        page = _page_number(chunk)
        if page is None or page < 4 or finished:
            continue
        for physical_line in chunk.splitlines():
            match = NUMBERED_LINE_RE.match(physical_line)
            if not match:
                continue
            line_number = int(match.group(1))
            content = match.group(2).strip()
            if not content:
                continue
            if HEADING_RE.match(content):
                continue

            turn_match = TURN_RE.match(content)
            if turn_match:
                if current is not None:
                    current["text"] = _join_lines(current.pop("_parts"))
                    turns.append(current)
                label, opening = turn_match.groups()
                current = {
                    "speaker": SPEAKERS[label],
                    "page_line": f"{page}:{line_number}",
                    "_parts": [opening] if opening else [],
                }
            elif current is not None:
                current["_parts"].append(content)

            if SUBMISSION_RE.search(content):
                finished = True
                break

    if current is not None:
        current["text"] = _join_lines(current.pop("_parts"))
        turns.append(current)
    return turns


def load_whisper_words(path: str | Path) -> tuple[list[str], list[tuple[float, float]]]:
    """Flatten mlx_whisper words and assign times to every normalized token."""
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    tokens: list[str] = []
    times: list[tuple[float, float]] = []
    for segment in data.get("segments", []):
        for word in segment.get("words", []):
            pieces = tokenize(str(word.get("word", "")))
            if not pieces:
                continue
            start = float(word["start"])
            end = float(word["end"])
            duration = max(0.0, end - start)
            for index, piece in enumerate(pieces):
                tokens.append(piece)
                times.append(
                    (
                        start + duration * index / len(pieces),
                        start + duration * (index + 1) / len(pieces),
                    )
                )
    return tokens, times


def _interpolate_times(
    count: int,
    matched: dict[int, int],
    whisper_times: list[tuple[float, float]],
) -> list[tuple[float, float]]:
    """Fill unmatched official tokens between ordered exact-match anchors."""
    result: list[tuple[float, float] | None] = [None] * count
    anchors = sorted(matched)
    for official_index, whisper_index in matched.items():
        result[official_index] = whisper_times[whisper_index]

    for index in range(count):
        if result[index] is not None:
            continue
        position = bisect_left(anchors, index)
        previous = anchors[position - 1] if position else None
        following = anchors[position] if position < len(anchors) else None
        if previous is not None and following is not None:
            left = whisper_times[matched[previous]][1]
            right = whisper_times[matched[following]][0]
            span = following - previous
            token_start = left + (right - left) * (index - previous - 1) / span
            token_end = left + (right - left) * (index - previous) / span
        elif following is not None:
            right = whisper_times[matched[following]][0]
            token_start = token_end = right
        elif previous is not None:
            left = whisper_times[matched[previous]][1]
            token_start = token_end = left
        else:
            token_start = token_end = 0.0
        result[index] = (token_start, token_end)
    return [item for item in result if item is not None]


def align_turns(turns: list[dict], whisper_path: str | Path) -> tuple[list[dict], float]:
    """Align all official tokens globally, then summarize timing by turn."""
    official_tokens: list[str] = []
    ranges: list[tuple[int, int]] = []
    for turn in turns:
        start = len(official_tokens)
        official_tokens.extend(tokenize(turn["text"]))
        ranges.append((start, len(official_tokens)))

    whisper_tokens, whisper_times = load_whisper_words(whisper_path)
    matcher = difflib.SequenceMatcher(
        None, official_tokens, whisper_tokens, autojunk=False
    )
    matched: dict[int, int] = {}
    for block in matcher.get_matching_blocks():
        for offset in range(block.size):
            matched[block.a + offset] = block.b + offset
    token_times = _interpolate_times(len(official_tokens), matched, whisper_times)

    aligned: list[dict] = []
    previous_start = 0.0
    anchors = sorted(matched)
    for turn, (first, last) in zip(turns, ranges):
        if first < last:
            start_time = token_times[first][0]
            end_time = token_times[last - 1][1]
            supported = 0
            for index in range(first, last):
                if index in matched:
                    supported += 1
                    continue
                position = bisect_left(anchors, index)
                previous = anchors[position - 1] if position else None
                following = anchors[position] if position < len(anchors) else None
                # A short omission bracketed tightly by exact matches has a
                # locally constrained interpolated time. Count that token as
                # supported for the per-turn alignment fraction.
                if (
                    previous is not None
                    and following is not None
                    and index - previous <= 5
                    and following - index <= 5
                ):
                    supported += 1
            fraction = supported / (last - first)
        else:
            start_time = end_time = previous_start
            fraction = 0.0
        start_time = max(previous_start, start_time)
        end_time = max(start_time, end_time)
        previous_start = start_time
        aligned.append(
            {
                "speaker": turn["speaker"],
                "page_line": turn["page_line"],
                "start": round(start_time, 3),
                "end": round(end_time, 3),
                "text": turn["text"],
                "matched_fraction": round(fraction, 4),
            }
        )

    overall = len(matched) / len(official_tokens) if official_tokens else 0.0
    return aligned, overall


def _clock(seconds: float) -> str:
    total = max(0, int(seconds))
    return f"{total // 3600}:{total % 3600 // 60:02d}:{total % 60:02d}"


def render_markdown(turns: list[dict], whisper_name: str) -> str:
    lines = [
        "# Official Transcript Aligned to Audio",
        "",
        f"Source: official Supreme Court transcript; times from Whisper alignment ({whisper_name}).",
        "",
    ]
    for turn in turns:
        lines.append(
            f"**[{_clock(turn['start'])}] {turn['speaker'].upper()} "
            f"(p. {turn['page_line']}):** {turn['text']}"
        )
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def make_report(turns: list[dict], overall: float) -> str:
    low = [turn for turn in turns if turn["matched_fraction"] < 0.5]
    monotonic = all(
        left["start"] <= right["start"] for left, right in zip(turns, turns[1:])
    )
    return (
        f"Overall token match rate: {overall:.4f}\n"
        f"Number of turns: {len(turns)}\n"
        f"Turns with matched_fraction < 0.5: {len(low)}\n"
        f"Turn starts non-decreasing: {'PASS' if monotonic else 'FAIL'}\n"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("whisper_json", type=Path)
    parser.add_argument(
        "--out-prefix", type=Path, default=Path("transcript/official_aligned")
    )
    args = parser.parse_args()

    official_path = Path(__file__).with_name("official_transcript.txt")
    turns = parse_official(official_path)
    aligned, overall = align_turns(turns, args.whisper_json)
    args.out_prefix.parent.mkdir(parents=True, exist_ok=True)
    args.out_prefix.with_suffix(".json").write_text(
        json.dumps(aligned, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    args.out_prefix.with_suffix(".md").write_text(
        render_markdown(aligned, args.whisper_json.name), encoding="utf-8"
    )
    report = make_report(aligned, overall)
    args.out_prefix.with_name("align_report.txt").write_text(report, encoding="utf-8")
    print(report, end="")


if __name__ == "__main__":
    main()
