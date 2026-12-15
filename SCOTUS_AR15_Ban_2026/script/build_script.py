#!/usr/bin/env python3
"""Build KHAYA_v_COOK_COUNTY.md and archive/clips.yaml from script_source.md,
clips_plan.json, and transcript/official_aligned.json.

Stdlib only. Run with: python3 -I script/build_script.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
CASE_DIR = SCRIPT_DIR.parent
SOURCE_PATH = SCRIPT_DIR / "script_source.md"
PLAN_PATH = SCRIPT_DIR / "clips_plan.json"
TRANSCRIPT_PATH = CASE_DIR / "transcript" / "official_aligned.json"
OUTPUT_SCRIPT_PATH = SCRIPT_DIR / "KHAYA_v_COOK_COUNTY.md"
OUTPUT_CLIPS_YAML = SCRIPT_DIR / "archive" / "clips.yaml"

AUDIO_SOURCE_REL = "SCOTUS_AR15_Ban_2026/audio/raw/25-238.mp3"
CITATION = (
    "Oral argument, Khaya v. Cook County, No. 25-238 (U.S. Dec. 2, 2026), "
    "official audio, supremecourt.gov"
)
ORIGIN_URL = "https://www.supremecourt.gov/oral_arguments/audio/2026/25-238"

SPEAKER_RE = re.compile(
    r"^\s*(?P<display_name>.+?)\s*\((?P<timestamp>\d{1,3}:\d{2})\)\s*$"
)
COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)
CLIP_TAG_RE = re.compile(r"\[clip:([A-Za-z0-9_\-]+)\]")
ANY_TAG_RE = re.compile(r"\[[^\]]+\]")
PAREN_ANNOTATION_RE = re.compile(r"\([^)]*\)")
EMBEDDED_SPEAKER_RE = re.compile(
    r"(?:CHIEF JUSTICE|JUSTICE|MR\.|MS\.|GENERAL)\s+[A-Z]+:\s*"
)
WHITESPACE_RE = re.compile(r"\s+")

ALLOWED_SPEAKERS = {"Emmanuel Theodore", "Oral Argument"}
WPM = 150.0


def fail(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)
    raise SystemExit(1)


def clean_spoken_turn(text: str) -> str:
    text = PAREN_ANNOTATION_RE.sub(" ", text)
    text = EMBEDDED_SPEAKER_RE.sub(" ", text)
    return WHITESPACE_RE.sub(" ", text).strip()


def format_speaker_name(raw: str) -> str:
    return raw.strip().capitalize()


def yaml_quote(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def fmt_hms(seconds: float) -> str:
    total = int(round(seconds))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}"


def load_clips(
    plan_path: Path, transcript_path: Path
) -> tuple[dict[str, dict], list[str]]:
    if not transcript_path.exists():
        fail(f"Transcript not found: {transcript_path}")
    if not plan_path.exists():
        fail(f"Clips plan not found: {plan_path}")

    turns = json.loads(transcript_path.read_text(encoding="utf-8"))
    if not isinstance(turns, list) or not turns:
        fail("Transcript JSON must be a non-empty list of turns")

    pl_to_idx: dict[str, int] = {}
    for idx, turn in enumerate(turns):
        pl = turn.get("page_line")
        if not pl:
            fail(f"Turn {idx} missing page_line")
        if pl in pl_to_idx:
            fail(f"Duplicate page_line {pl!r} in transcript")
        pl_to_idx[pl] = idx

    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    raw_clips = plan.get("clips")
    if not isinstance(raw_clips, list) or not raw_clips:
        fail("clips_plan.json must contain a non-empty 'clips' list")

    clips_by_id: dict[str, dict] = {}
    clip_order: list[str] = []
    intervals: list[tuple[int, int, float, float, str]] = []

    for entry in raw_clips:
        cid = entry.get("id")
        first_pl = entry.get("first")
        last_pl = entry.get("last")
        if not cid or not first_pl or not last_pl:
            fail(f"Clip entry missing id/first/last: {entry!r}")
        if cid in clips_by_id:
            fail(f"Duplicate clip id {cid!r} in clips_plan.json")
        if first_pl not in pl_to_idx:
            fail(f"Clip {cid!r}: unknown first page_line {first_pl!r}")
        if last_pl not in pl_to_idx:
            fail(f"Clip {cid!r}: unknown last page_line {last_pl!r}")

        first_idx = pl_to_idx[first_pl]
        last_idx = pl_to_idx[last_pl]
        if last_idx < first_idx:
            fail(
                f"Clip {cid!r} runs backwards: first={first_pl} (idx {first_idx}) "
                f"> last={last_pl} (idx {last_idx})"
            )

        slice_turns = turns[first_idx : last_idx + 1]
        raw_start = float(slice_turns[0]["start"])
        raw_end = float(slice_turns[-1]["end"])
        if raw_end <= raw_start:
            fail(
                f"Clip {cid!r} has non-positive duration: "
                f"raw_start={raw_start}, raw_end={raw_end}"
            )

        start = round(max(0.0, raw_start - 0.15), 2)
        end = round(raw_end + 0.25, 2)
        if end <= start:
            fail(f"Clip {cid!r} ends before it starts: {start}..{end}")

        speakers: list[str] = []
        spoken_parts: list[str] = []
        for t in slice_turns:
            sp = format_speaker_name(str(t["speaker"]))
            if sp not in speakers:
                speakers.append(sp)
            cleaned = clean_spoken_turn(str(t["text"]))
            if cleaned:
                spoken_parts.append(cleaned)

        caption_text = " ".join(spoken_parts).strip()
        if not caption_text:
            fail(f"Clip {cid!r} produced empty caption text")

        clips_by_id[cid] = {
            "id": cid,
            "first": first_pl,
            "last": last_pl,
            "first_idx": first_idx,
            "last_idx": last_idx,
            "raw_start": raw_start,
            "raw_end": raw_end,
            "start": start,
            "end": end,
            "duration": round(end - start, 2),
            "speakers": speakers,
            "content_note": ", ".join(speakers),
            "caption_text": caption_text,
        }
        clip_order.append(cid)
        intervals.append((first_idx, last_idx, raw_start, raw_end, cid))

    # Check for overlaps across all defined clips
    intervals.sort(key=lambda x: (x[0], x[1]))
    for i in range(len(intervals) - 1):
        a_first, a_last, a_rstart, a_rend, a_id = intervals[i]
        b_first, b_last, b_rstart, b_rend, b_id = intervals[i + 1]
        if a_last >= b_first:
            fail(
                f"Clips overlap on turns: {a_id!r} [{a_first}..{a_last}] "
                f"and {b_id!r} [{b_first}..{b_last}]"
            )
        if a_rend > b_rstart + 1e-6:
            fail(
                f"Clips overlap in audio time: {a_id!r} ends at {a_rend:.2f}s, "
                f"{b_id!r} starts at {b_rstart:.2f}s"
            )

    return clips_by_id, clip_order


def write_clips_yaml(
    out_path: Path, clips_by_id: dict[str, dict], clip_order: list[str]
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    lines = ["clips:"]
    for cid in clip_order:
        c = clips_by_id[cid]
        lines.append(f"  {cid}:")
        lines.append(f"    source: {yaml_quote(AUDIO_SOURCE_REL)}")
        lines.append(f"    start: {c['start']:.2f}")
        lines.append(f"    end: {c['end']:.2f}")
        lines.append(f"    citation: {yaml_quote(CITATION)}")
        lines.append(f"    origin_url: {yaml_quote(ORIGIN_URL)}")
        lines.append(f"    content_note: {yaml_quote(c['content_note'])}")
    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def build_script(
    source_path: Path, output_path: Path, clips_by_id: dict[str, dict]
) -> dict:
    if not source_path.exists():
        fail(f"Source script not found: {source_path}")

    raw_lines = source_path.read_text(encoding="utf-8").splitlines()
    out_lines: list[str] = []

    current_speaker: str | None = None
    current_header_line = 0
    current_body: list[str] = []

    emmanuel_turns = 0
    emmanuel_words = 0
    oral_turns = 0
    played_clip_ids: list[str] = []

    def flush_turn() -> None:
        nonlocal current_speaker, current_header_line, current_body
        nonlocal emmanuel_turns, emmanuel_words, oral_turns

        if current_speaker is None:
            return

        body_str = "\n".join(current_body)
        no_comments = COMMENT_RE.sub(" ", body_str)
        stripped = WHITESPACE_RE.sub(" ", no_comments).strip()

        if current_speaker == "Oral Argument":
            oral_turns += 1
            matches = CLIP_TAG_RE.findall(no_comments)
            if len(matches) != 1:
                fail(
                    f"Oral Argument turn at line {current_header_line} must contain "
                    f"exactly one [clip:id] tag (found {len(matches)}: {matches!r})"
                )
            cid = matches[0]
            expected_tag = f"[clip:{cid}]"
            if stripped != expected_tag:
                fail(
                    f"Oral Argument turn at line {current_header_line} must contain "
                    f"only {expected_tag!r} (got {stripped!r})"
                )
            if cid not in clips_by_id:
                fail(
                    f"Oral Argument turn at line {current_header_line} references "
                    f"unknown clip id {cid!r}"
                )
            clip = clips_by_id[cid]
            played_clip_ids.append(cid)

            replaced = False
            for bline in current_body:
                if expected_tag in bline and not replaced:
                    out_lines.append(
                        bline.replace(
                            expected_tag, f"{expected_tag} {clip['caption_text']}", 1
                        )
                    )
                    replaced = True
                else:
                    out_lines.append(bline)
        else:
            emmanuel_turns += 1
            if CLIP_TAG_RE.search(no_comments):
                fail(
                    f"Emmanuel Theodore turn at line {current_header_line} contains "
                    f"a [clip:...] tag"
                )
            spoken_only = ANY_TAG_RE.sub(" ", no_comments)
            words = re.findall(r"[A-Za-z0-9']+(?:-[A-Za-z0-9']+)*", spoken_only)
            if not words:
                fail(
                    f"Emmanuel Theodore turn at line {current_header_line} has no spoken words"
                )
            emmanuel_words += len(words)
            out_lines.extend(current_body)

        current_speaker = None
        current_header_line = 0
        current_body = []

    for lineno, line in enumerate(raw_lines, start=1):
        m = SPEAKER_RE.match(line)
        if m:
            speaker_name = m.group("display_name").strip()
            if speaker_name not in ALLOWED_SPEAKERS:
                fail(
                    f"Unknown speaker {speaker_name!r} at line {lineno}; "
                    f"allowed: {sorted(ALLOWED_SPEAKERS)}"
                )
            flush_turn()
            current_speaker = speaker_name
            current_header_line = lineno
            current_body = []
            out_lines.append(line)
        else:
            if current_speaker is None:
                out_lines.append(line)
            else:
                current_body.append(line)

    flush_turn()

    unused = sorted(set(clips_by_id) - set(played_clip_ids))
    if unused:
        fail(f"Unused clips in clips_plan.json not referenced in script_source.md: {unused}")

    output_path.write_text("\n".join(out_lines) + "\n", encoding="utf-8")

    unique_clip_seconds = sum(c["duration"] for c in clips_by_id.values())
    played_clip_seconds = sum(clips_by_id[cid]["duration"] for cid in played_clip_ids)
    emmanuel_seconds = (emmanuel_words / WPM) * 60.0
    total_seconds = played_clip_seconds + emmanuel_seconds

    return {
        "unique_clips": len(clips_by_id),
        "played_clips": len(played_clip_ids),
        "unique_clip_seconds": unique_clip_seconds,
        "played_clip_seconds": played_clip_seconds,
        "emmanuel_turns": emmanuel_turns,
        "oral_turns": oral_turns,
        "emmanuel_words": emmanuel_words,
        "emmanuel_seconds": emmanuel_seconds,
        "total_seconds": total_seconds,
    }


def main() -> None:
    clips_by_id, clip_order = load_clips(PLAN_PATH, TRANSCRIPT_PATH)
    write_clips_yaml(OUTPUT_CLIPS_YAML, clips_by_id, clip_order)
    stats = build_script(SOURCE_PATH, OUTPUT_SCRIPT_PATH, clips_by_id)

    print("=== KHAYA v. COOK COUNTY — SCRIPT BUILD REPORT ===")
    print(f"Clips defined (unique): {stats['unique_clips']}")
    print(f"Clips played (turns):   {stats['played_clips']}")
    print(
        f"Unique clip audio:      {stats['unique_clip_seconds']:.1f}s "
        f"({stats['unique_clip_seconds']/60:.2f} min / {fmt_hms(stats['unique_clip_seconds'])})"
    )
    print(
        f"Played clip audio:      {stats['played_clip_seconds']:.1f}s "
        f"({stats['played_clip_seconds']/60:.2f} min / {fmt_hms(stats['played_clip_seconds'])})"
    )
    print(f"Emmanuel turns:         {stats['emmanuel_turns']}")
    print(f"Emmanuel spoken words:  {stats['emmanuel_words']}")
    print(
        f"Emmanuel est. duration: {stats['emmanuel_seconds']:.1f}s "
        f"({stats['emmanuel_seconds']/60:.2f} min / {fmt_hms(stats['emmanuel_seconds'])}) @ {int(WPM)} wpm"
    )
    print(
        f"Estimated total runtime:{stats['total_seconds']:.1f}s "
        f"({stats['total_seconds']/60:.2f} min / {fmt_hms(stats['total_seconds'])})"
    )
    print(f"Wrote: {OUTPUT_SCRIPT_PATH}")
    print(f"Wrote: {OUTPUT_CLIPS_YAML}")


if __name__ == "__main__":
    main()
