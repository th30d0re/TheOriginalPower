#!/usr/bin/env python3
"""Contract, transcript-blame, timing, Lean-theorem, and precedent-bug validator for studio-content."""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

PAYLOAD_KINDS = {"terminal", "diff", "review", "checks", "lint", "blame", "lean"}
SLIDE_KINDS = {"holding", "theorem", "history", "data", "commentary"} | PAYLOAD_KINDS
MODES = {"pause-tape", "over-tape"}
TERM_LINE_KINDS = {"cmd", "out", "ok", "err", "warn", "dim"}
DIFF_OPS = {" ", "+", "-"}
REVIEW_SEVERITIES = {"blocking", "suggestion", "nit", "praise"}
REVIEW_VERDICTS = {"fail", "pass"}
CHECK_STATUSES = {"pass", "fail", "pending", "skipped"}
LINT_LEVELS = {"error", "warning", "info"}
MAX_AUDIO_SECONDS = 8198.5

EXPECTED_BUG_LEVELS = {
    "BUG-01": "error",    # P0
    "BUG-02": "error",    # P0
    "BUG-03": "error",    # P0
    "BUG-04": "error",    # P1
    "BUG-05": "error",    # P1
    "BUG-06": "error",    # P1
    "BUG-07": "warning",  # P2
    "BUG-08": "error",    # P1
    "BUG-09": "warning",  # P2
    "BUG-10": "warning",  # P2
}


def norm_ws(text: str) -> str:
    return " ".join(text.split())


def is_num(val: object) -> bool:
    return isinstance(val, (int, float)) and not isinstance(val, bool)


def check_keys(obj: dict, required: set[str], optional: set[str], ctx: str, errors: list[str]) -> bool:
    missing = required - set(obj.keys())
    extra = set(obj.keys()) - (required | optional)
    if missing:
        errors.append(f"{ctx}: missing required field(s): {sorted(missing)}")
    if extra:
        errors.append(f"{ctx}: unknown field(s): {sorted(extra)}")
    return not missing and not extra


def load_lean_theorems(lean_dir: Path, errors: list[str]) -> dict[str, str]:
    lean_files = sorted(lean_dir.glob("*.lean"))
    if not lean_files:
        errors.append(f"No .lean files found in {lean_dir}")
        return {}
    rx = re.compile(r"^\s*theorem\s+([A-Za-z_][A-Za-z0-9_']*)\b", re.M)
    found: dict[str, str] = {}
    for lf in lean_files:
        text = lf.read_text(encoding="utf-8")
        for match in rx.finditer(text):
            found[match.group(1)] = lf.name
    return found


def validate_payload(
    payload: object,
    slide_kind: str,
    ctx: str,
    turns: list[dict],
    lean_theorems: dict[str, str],
    stats: Counter,
    errors: list[str],
) -> None:
    if not isinstance(payload, dict):
        errors.append(f"{ctx}.payload: expected dict, got {type(payload).__name__}")
        return
    pkind = payload.get("kind")
    if pkind not in PAYLOAD_KINDS:
        errors.append(f"{ctx}.payload.kind: invalid kind {pkind!r}")
        return
    if pkind != slide_kind:
        errors.append(f"{ctx}: payload.kind {pkind!r} != slide.kind {slide_kind!r}")

    if pkind == "terminal":
        check_keys(payload, {"kind", "lines"}, {"title"}, f"{ctx}.payload", errors)
        if "title" in payload and not isinstance(payload["title"], str):
            errors.append(f"{ctx}.payload.title: must be str")
        lines = payload.get("lines")
        if not isinstance(lines, list) or not lines:
            errors.append(f"{ctx}.payload.lines: must be non-empty list")
        else:
            for idx, line in enumerate(lines):
                lctx = f"{ctx}.payload.lines[{idx}]"
                if not isinstance(line, dict):
                    errors.append(f"{lctx}: must be dict")
                    continue
                check_keys(line, {"kind", "text"}, set(), lctx, errors)
                if line.get("kind") not in TERM_LINE_KINDS:
                    errors.append(f"{lctx}.kind: invalid {line.get('kind')!r}")
                if not isinstance(line.get("text"), str):
                    errors.append(f"{lctx}.text: must be str")

    elif pkind == "diff":
        check_keys(payload, {"kind", "file", "hunks"}, set(), f"{ctx}.payload", errors)
        if not isinstance(payload.get("file"), str) or not payload.get("file"):
            errors.append(f"{ctx}.payload.file: must be non-empty str")
        hunks = payload.get("hunks")
        if not isinstance(hunks, list) or not hunks:
            errors.append(f"{ctx}.payload.hunks: must be non-empty list")
        else:
            for h_idx, hunk in enumerate(hunks):
                hctx = f"{ctx}.payload.hunks[{h_idx}]"
                if not isinstance(hunk, dict):
                    errors.append(f"{hctx}: must be dict")
                    continue
                check_keys(hunk, {"header", "lines"}, set(), hctx, errors)
                if not isinstance(hunk.get("header"), str):
                    errors.append(f"{hctx}.header: must be str")
                hlines = hunk.get("lines")
                if not isinstance(hlines, list) or not hlines:
                    errors.append(f"{hctx}.lines: must be non-empty list")
                else:
                    for l_idx, hline in enumerate(hlines):
                        lctx = f"{hctx}.lines[{l_idx}]"
                        if not isinstance(hline, dict):
                            errors.append(f"{lctx}: must be dict")
                            continue
                        check_keys(hline, {"op", "text"}, set(), lctx, errors)
                        if hline.get("op") not in DIFF_OPS:
                            errors.append(f"{lctx}.op: invalid {hline.get('op')!r}")
                        if not isinstance(hline.get("text"), str):
                            errors.append(f"{lctx}.text: must be str")

    elif pkind == "review":
        check_keys(
            payload,
            {"kind", "author", "path", "line", "severity", "body"},
            {"code", "verdict"},
            f"{ctx}.payload",
            errors,
        )
        for sfield in ("author", "path", "line", "body"):
            if not isinstance(payload.get(sfield), str) or not payload.get(sfield):
                errors.append(f"{ctx}.payload.{sfield}: must be non-empty str")
        if payload.get("severity") not in REVIEW_SEVERITIES:
            errors.append(f"{ctx}.payload.severity: invalid {payload.get('severity')!r}")
        if "code" in payload:
            code_val = payload["code"]
            if not isinstance(code_val, str) or not code_val:
                errors.append(f"{ctx}.payload.code: must be non-empty str")
            else:
                norm_code = norm_ws(code_val)
                if not any(norm_code in norm_ws(t["text"]) for t in turns):
                    errors.append(f"{ctx}.payload.code: quote not found verbatim in official_aligned.json")
                else:
                    stats["review_quotes_verified"] += 1
        if "verdict" in payload and payload["verdict"] not in REVIEW_VERDICTS:
            errors.append(f"{ctx}.payload.verdict: invalid {payload['verdict']!r}")

    elif pkind == "checks":
        check_keys(payload, {"kind", "checks"}, {"title"}, f"{ctx}.payload", errors)
        if "title" in payload and not isinstance(payload["title"], str):
            errors.append(f"{ctx}.payload.title: must be str")
        checks = payload.get("checks")
        if not isinstance(checks, list) or not checks:
            errors.append(f"{ctx}.payload.checks: must be non-empty list")
        else:
            for c_idx, chk in enumerate(checks):
                cctx = f"{ctx}.payload.checks[{c_idx}]"
                if not isinstance(chk, dict):
                    errors.append(f"{cctx}: must be dict")
                    continue
                check_keys(chk, {"name", "status"}, {"detail"}, cctx, errors)
                if not isinstance(chk.get("name"), str) or not chk.get("name"):
                    errors.append(f"{cctx}.name: must be non-empty str")
                if chk.get("status") not in CHECK_STATUSES:
                    errors.append(f"{cctx}.status: invalid {chk.get('status')!r}")
                if "detail" in chk and not isinstance(chk["detail"], str):
                    errors.append(f"{cctx}.detail: must be str")

    elif pkind == "lint":
        check_keys(payload, {"kind", "file", "items"}, set(), f"{ctx}.payload", errors)
        if not isinstance(payload.get("file"), str) or not payload.get("file"):
            errors.append(f"{ctx}.payload.file: must be non-empty str")
        items = payload.get("items")
        if not isinstance(items, list) or not items:
            errors.append(f"{ctx}.payload.items: must be non-empty list")
        else:
            for i_idx, item in enumerate(items):
                ictx = f"{ctx}.payload.items[{i_idx}]"
                if not isinstance(item, dict):
                    errors.append(f"{ictx}: must be dict")
                    continue
                check_keys(item, {"loc", "rule", "level", "message"}, {"speaker"}, ictx, errors)
                for sfield in ("loc", "rule", "message"):
                    if not isinstance(item.get(sfield), str) or not item.get(sfield):
                        errors.append(f"{ictx}.{sfield}: must be non-empty str")
                if item.get("level") not in LINT_LEVELS:
                    errors.append(f"{ictx}.level: invalid {item.get('level')!r}")
                if "speaker" in item and not isinstance(item["speaker"], str):
                    errors.append(f"{ictx}.speaker: must be str")

    elif pkind == "blame":
        check_keys(payload, {"kind", "rows"}, set(), f"{ctx}.payload", errors)
        rows = payload.get("rows")
        if not isinstance(rows, list) or not rows:
            errors.append(f"{ctx}.payload.rows: must be non-empty list")
        else:
            for r_idx, row in enumerate(rows):
                rctx = f"{ctx}.payload.rows[{r_idx}]"
                if not isinstance(row, dict):
                    errors.append(f"{rctx}: must be dict")
                    continue
                if not check_keys(row, {"ref", "speaker", "time", "text"}, set(), rctx, errors):
                    continue
                if not all(isinstance(row[k], str) and row[k].strip() for k in ("ref", "speaker", "time", "text")):
                    errors.append(f"{rctx}: ref, speaker, time, text must be non-empty strings")
                    continue
                raw_ref = row["ref"].strip()
                norm_ref = raw_ref[3:].strip() if raw_ref.startswith("p. ") else raw_ref
                norm_speaker = row["speaker"].strip().lower()
                norm_quote = norm_ws(row["text"])
                matched_turns = [
                    t
                    for t in turns
                    if t["speaker"].lower() == norm_speaker
                    and t["page_line"] == norm_ref
                    and norm_quote in norm_ws(t["text"])
                ]
                if not matched_turns:
                    errors.append(
                        f"{rctx}: no turn in official_aligned.json matches speaker={norm_speaker!r}, "
                        f"page_line={norm_ref!r} (ref={raw_ref!r}), text={row['text'][:80]!r}"
                    )
                else:
                    stats["blame_rows_verified"] += 1

    elif pkind == "lean":
        check_keys(payload, {"kind", "theorem", "hyps", "goal"}, {"highlight"}, f"{ctx}.payload", errors)
        thm = payload.get("theorem")
        if not isinstance(thm, str) or not thm:
            errors.append(f"{ctx}.payload.theorem: must be non-empty str")
        else:
            short_thm = thm.split(".")[-1]
            if short_thm not in lean_theorems:
                errors.append(f"{ctx}.payload.theorem: {thm!r} not found in ../formal/Formal/*.lean")
            else:
                stats["lean_theorems_verified"] += 1
        hyps = payload.get("hyps")
        if not isinstance(hyps, list):
            errors.append(f"{ctx}.payload.hyps: must be list")
        else:
            for h_idx, hyp in enumerate(hyps):
                hctx = f"{ctx}.payload.hyps[{h_idx}]"
                if not isinstance(hyp, dict):
                    errors.append(f"{hctx}: must be dict")
                    continue
                check_keys(hyp, {"name", "type"}, set(), hctx, errors)
                if not isinstance(hyp.get("name"), str) or not hyp.get("name"):
                    errors.append(f"{hctx}.name: must be non-empty str")
                if not isinstance(hyp.get("type"), str) or not hyp.get("type"):
                    errors.append(f"{hctx}.type: must be non-empty str")
            if "highlight" in payload:
                hl = payload["highlight"]
                if not isinstance(hl, int) or isinstance(hl, bool) or not (0 <= hl < len(hyps)):
                    errors.append(f"{ctx}.payload.highlight: {hl!r} out of range for {len(hyps)} hyps")
        if not isinstance(payload.get("goal"), str) or not payload.get("goal"):
            errors.append(f"{ctx}.payload.goal: must be non-empty str")


def validate_precedent_bugs(slides: list[dict], stats: Counter, errors: list[str]) -> None:
    lint_bugs_seen: dict[str, str] = {}
    diff_bugs_seen: set[str] = set()

    for slide in slides:
        if not isinstance(slide, dict):
            continue
        sid = str(slide.get("id", ""))
        skind = slide.get("kind")
        payload = slide.get("payload")
        refs = slide.get("refs") if isinstance(slide.get("refs"), list) else []

        if skind == "lint" and isinstance(payload, dict):
            pfile = str(payload.get("file", ""))
            for item in payload.get("items", []):
                if not isinstance(item, dict):
                    continue
                rule = str(item.get("rule", ""))
                if rule.startswith("bug/"):
                    bug_id = rule[4:]
                    if bug_id not in EXPECTED_BUG_LEVELS:
                        errors.append(f"{sid}: unknown bug lint rule {rule!r}")
                        continue
                    if not (pfile.startswith("precedent/") and pfile.endswith(".md")):
                        errors.append(f"{sid}: bug lint file {pfile!r} must match 'precedent/<case>.md'")
                    exp_lvl = EXPECTED_BUG_LEVELS[bug_id]
                    if item.get("level") != exp_lvl:
                        errors.append(f"{sid}: {rule} expected level {exp_lvl!r}, got {item.get('level')!r}")
                    if bug_id not in refs:
                        errors.append(f"{sid}: {bug_id} missing from slide.refs")
                    if bug_id in lint_bugs_seen:
                        errors.append(f"{sid}: duplicate lint slide for {bug_id} (already in {lint_bugs_seen[bug_id]})")
                    lint_bugs_seen[bug_id] = sid

        elif skind == "diff" and isinstance(payload, dict):
            pfile = str(payload.get("file", ""))
            bug_refs = [r for r in refs if r in EXPECTED_BUG_LEVELS]
            if pfile.startswith("precedent/") and bug_refs:
                ops = {
                    hline.get("op")
                    for hunk in payload.get("hunks", [])
                    if isinstance(hunk, dict)
                    for hline in hunk.get("lines", [])
                    if isinstance(hline, dict)
                }
                if "-" not in ops or "+" not in ops:
                    errors.append(f"{sid}: patch diff must contain both '-' and '+' lines")
                else:
                    diff_bugs_seen.add(bug_refs[0])

    for bug_id in sorted(EXPECTED_BUG_LEVELS):
        if bug_id not in lint_bugs_seen:
            errors.append(f"Missing precedent bug lint slide for {bug_id}")
        if bug_id not in diff_bugs_seen:
            errors.append(f"Missing proposed-patch diff slide for {bug_id}")

    stats["bug_lint_slides"] = len(lint_bugs_seen)
    stats["bug_patch_diffs"] = len(diff_bugs_seen)

    if slides:
        last = slides[-1]
        if last.get("kind") != "checks" or "patch request" not in str(last.get("title", "")).lower():
            errors.append("Closing slide must be a 'checks' slide titled 'Patch request'")
        else:
            lpayload = last.get("payload", {})
            lchecks = lpayload.get("checks", []) if isinstance(lpayload, dict) else []
            if len(lchecks) != 10:
                errors.append(f"Closing Patch request checks slide must list 10 issues, got {len(lchecks)}")
            for idx, chk in enumerate(lchecks, 1):
                if not isinstance(chk, dict):
                    continue
                exp_bug = f"BUG-{idx:02d}"
                cname = str(chk.get("name", ""))
                if "main" not in cname or exp_bug not in cname:
                    errors.append(f"Patch request check #{idx} name {cname!r} must reference 'main' and {exp_bug!r}")
                if chk.get("status") != "fail":
                    errors.append(f"Patch request check #{idx} ({exp_bug}) must have status 'fail'")
                if not str(chk.get("detail", "")).strip():
                    errors.append(f"Patch request check #{idx} ({exp_bug}) must include patch detail")


def main() -> int:
    here = Path(__file__).resolve().parent
    project_root = here.parent
    slides_path = here / "slides.generated.json"
    notes_path = here / "NOTES.md"
    transcript_path = project_root / "transcript" / "official_aligned.json"
    lean_dir = project_root.parent / "formal" / "Formal"

    errors: list[str] = []
    stats: Counter = Counter()
    kind_counts: Counter = Counter()

    if not slides_path.exists():
        print(f"FAIL: missing {slides_path}", file=sys.stderr)
        return 1
    if not transcript_path.exists():
        print(f"FAIL: missing {transcript_path}", file=sys.stderr)
        return 1

    doc = json.loads(slides_path.read_text(encoding="utf-8"))
    turns = json.loads(transcript_path.read_text(encoding="utf-8"))
    lean_theorems = load_lean_theorems(lean_dir, errors)

    if not isinstance(doc, dict):
        errors.append("Root JSON must be an object")
    else:
        check_keys(doc, {"version", "slides"}, set(), "root", errors)
        if doc.get("version") != 1:
            errors.append(f"root.version: expected 1, got {doc.get('version')!r}")

    slides = doc.get("slides", []) if isinstance(doc, dict) else []
    if not isinstance(slides, list):
        errors.append("root.slides must be a list")
        slides = []
    elif not (35 <= len(slides) <= 55):
        errors.append(f"root.slides: expected 35–55 slides in extended deck, got {len(slides)}")

    seen_ids: set[str] = set()
    prev_in: float | None = None
    prev_out: float | None = None
    prev_id: str = ""

    for idx, slide in enumerate(slides):
        ctx = f"slides[{idx}]"
        if not isinstance(slide, dict):
            errors.append(f"{ctx}: must be dict")
            continue

        sid = slide.get("id", f"<index-{idx}>")
        ctx = f"slides[{idx}]({sid})"
        check_keys(
            slide,
            {"id", "kind", "title", "refs", "in", "out", "mode"},
            {"body", "cite", "payload", "source"},
            ctx,
            errors,
        )

        if not isinstance(sid, str) or not sid.strip():
            errors.append(f"{ctx}.id: must be non-empty str")
        elif sid in seen_ids:
            errors.append(f"{ctx}.id: duplicate slide id {sid!r}")
        else:
            seen_ids.add(sid)

        skind = slide.get("kind")
        if skind not in SLIDE_KINDS:
            errors.append(f"{ctx}.kind: invalid {skind!r}")
        else:
            kind_counts[skind] += 1

        if not isinstance(slide.get("title"), str) or not slide.get("title").strip():
            errors.append(f"{ctx}.title: must be non-empty str")

        for opt_str in ("body", "cite", "source"):
            if opt_str in slide and (not isinstance(slide[opt_str], str) or not slide[opt_str].strip()):
                errors.append(f"{ctx}.{opt_str}: must be non-empty str when present")

        refs = slide.get("refs")
        if not isinstance(refs, list) or not refs or not all(isinstance(r, str) and r.strip() for r in refs):
            errors.append(f"{ctx}.refs: must be non-empty list of non-empty strings")
        else:
            for ref in refs:
                if "_" in ref and ref == ref.lower():
                    if ref not in lean_theorems:
                        errors.append(f"{ctx}.refs: Lean theorem ref {ref!r} not found in {lean_dir}")

        t_in = slide.get("in")
        t_out = slide.get("out")
        if not is_num(t_in) or not is_num(t_out):
            errors.append(f"{ctx}: 'in' and 'out' must be numbers")
        else:
            if not (0.0 <= t_in <= MAX_AUDIO_SECONDS):
                errors.append(f"{ctx}.in: {t_in} outside [0, {MAX_AUDIO_SECONDS}]")
            if not (0.0 <= t_out <= MAX_AUDIO_SECONDS):
                errors.append(f"{ctx}.out: {t_out} outside [0, {MAX_AUDIO_SECONDS}]")
            if t_out <= t_in:
                errors.append(f"{ctx}: out ({t_out}) must be > in ({t_in})")
            dur = round(t_out - t_in, 4)
            if not (6.0 <= dur <= 15.0):
                errors.append(f"{ctx}: duration {dur}s outside recommended [6, 15]s")
            if prev_in is not None and t_in < prev_in:
                errors.append(f"{ctx}: unsorted 'in' ({t_in} < previous {prev_in} on {prev_id})")
            if prev_out is not None and t_in < prev_out:
                errors.append(f"{ctx}: overlaps previous slide {prev_id} (prev out {prev_out} > in {t_in})")
            prev_in = float(t_in)
            prev_out = float(t_out)
            prev_id = str(sid)

        if slide.get("mode") not in MODES:
            errors.append(f"{ctx}.mode: invalid {slide.get('mode')!r}")

        has_payload = "payload" in slide and slide["payload"] is not None
        if skind in PAYLOAD_KINDS and not has_payload:
            errors.append(f"{ctx}: slide.kind is {skind!r} so payload is required")
        if has_payload and isinstance(skind, str):
            validate_payload(slide["payload"], skind, ctx, turns, lean_theorems, stats, errors)

    validate_precedent_bugs(slides, stats, errors)

    if not notes_path.exists():
        errors.append(f"Missing {notes_path}")
    else:
        notes_lines = [ln for ln in notes_path.read_text(encoding="utf-8").splitlines() if ln.startswith("| `s")]
        if len(notes_lines) != len(slides):
            errors.append(f"NOTES.md has {len(notes_lines)} slide rows for {len(slides)} slides")
        for slide, nline in zip(slides, notes_lines):
            sid = slide.get("id", "")
            if f"| `{sid}` |" not in nline:
                errors.append(f"NOTES.md row mismatch for {sid!r}: {nline[:60]!r}")

    if errors:
        print(f"VALIDATION FAILED ({len(errors)} error(s)):")
        for err in errors:
            print(f"  - {err}")
        return 1

    span_lo = slides[0]["in"] if slides else 0.0
    span_hi = slides[-1]["out"] if slides else 0.0
    kinds_str = ", ".join(f"{k}={v}" for k, v in sorted(kind_counts.items()))
    print("VALIDATION PASSED: 0 errors")
    print(f"  Slides: {len(slides)} (sorted, non-overlapping, audio span {span_lo:.2f}s..{span_hi:.2f}s / {MAX_AUDIO_SECONDS}s)")
    print(f"  Kinds:  {kinds_str}")
    print(
        f"  Bugs:   {stats['bug_lint_slides']}/10 precedent lint slides (BUG-01..BUG-10), "
        f"{stats['bug_patch_diffs']}/10 proposed-patch diffs, closing 'Patch request' checks slide verified"
    )
    print(
        f"  Checks: {stats['blame_rows_verified']} blame rows verbatim-matched in official_aligned.json, "
        f"{stats['review_quotes_verified']} review code quotes verified, "
        f"{stats['lean_theorems_verified']} Lean payload theorems verified against {len(lean_theorems)} theorems in ../formal/Formal/*.lean, "
        f"{len(slides)} NOTES.md rows aligned"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
