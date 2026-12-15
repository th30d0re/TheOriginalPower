# SCOTUS AR-15 Ban Cases — Oral Argument, 2 December 2026

Working folder for the oral argument in the consolidated AR-15 / "assault weapons" ban cases.
Goal: a verified, speaker-attributed transcript → argument analysis → fact-checked claims →
one long-form reaction video and a set of shorts.

## The case (verify each item before it goes on camera)

| Item | What we know | Status |
|---|---|---|
| Lead case | *Viramontes v. Cook County*, No. 25-238 (now captioned *Khaya v. Cook County*) | Cert granted 30 Jun 2026; Viramontes dismissed as a party 23 Nov 2026 → Khaya caption (docket) |
| Companion case | *Grant v. Higgins*, No. 25-566 (Connecticut 2013 ban) | Docket confirmed |
| Laws at issue | Cook County Code §§ 54-211, 54-212 (1993, amended 2006); Conn. Gen. Stat. §§ 53-202a, 53-202c (2013, amended 2023) | Dates confirmed (Wilson v. Cook County, 2012 IL 112026) |
| Argued | 2 December 2026 | Confirmed |
| Counsel | Patterson (petitioners); SG Sauer (U.S. amicus, petitioners); Prelogar (respondents) | Docket |
| Open issue | Mootness deferred 24 Nov: does the question reach Khaya's AK-pattern Galil? | Watch for it in the transcript |
| Reach | 11 or 12 states + D.C. have similar bans — sources disagree | Count from statutes, not press |

## Pipeline

1. **Audio** → `audio/raw/`. Use the Court's official recording (supremecourt.gov → Oral Arguments →
   Argument Audio). The Court posts audio and an official transcript, usually the same day. The live
   stream rip is only a fallback. Audio files are git-ignored.
2. **Transcribe** → `transcript/`. Whisper (`mlx_whisper` lives in `.venv-voice`, not `.venv`).
   Output word-level timestamps to `transcript/raw_whisper.json`.
3. **Attribute** → `attribution/`. Emmanuel supplies anchor timestamps in `speakers.yaml`
   (one or more clean clips per voice). Those clips become the enrollment gallery. Then diarize
   (pyannote Community-1, or Sortformer for research use — see
   `~/Dev/Tools/Duplex/speaker-attribution-apple-silicon.md`) and match each cluster to the
   gallery by WeSpeaker cosine distance. Low-confidence turns are flagged for manual review.
4. **Reconcile** against the official transcript. The Court's transcript already names the
   speaker on every turn. Use it as ground truth and score our attribution against it (that also
   validates the tooling for future cases).
5. **Analyze** → `analysis/`. Argument map, per-justice question log, lean tracker.
6. **Research + fact-check** → `research/`, `factcheck/claims.csv`. Every on-camera claim needs a
   row with a primary source.
7. **Video** → `video/`. Long-form outline and shorts scripts, each pulling only from verified
   claims.

## Folder map

```
SCOTUS_AR15_Ban_2026/
├── README.md               this file
├── audio/raw/              source audio (git-ignored)
├── transcript/             whisper output, official transcript, merged final
├── attribution/
│   └── speakers.yaml       speaker roster + anchor timestamps (fill in)
├── analysis/
│   ├── argument_map.md     each side's arguments, the doctrine they rely on
│   └── justice_tracker.md  per-justice questions, signals, predicted vote
├── research/
│   └── doctrine.md         text, history, precedent; links to Paper/research/markdown_cases
├── factcheck/
│   └── claims.csv          claim → source → verdict
└── video/
    ├── longform_outline.md
    └── shorts/ideas.md
```

## Standard for claims

- Primary sources first: the Constitution, the opinions, the briefs, the official transcript,
  statute text, FBI UCR / CDC data tables.
- Steelman the other side in `argument_map.md` before rebutting it. A short that rebuts a
  strawman gets ratioed; a short that quotes the actual brief and answers it holds up.
- A prediction about the outcome is labeled as a prediction. The decision is not expected
  until 2027 (likely by end of June).

## Status (2 Dec, night)

| Artifact | Path | Notes |
|---|---|---|
| Official audio | `audio/raw/25-238.mp3` | supremecourt.gov; 2:16:38; git-ignored |
| Official transcript | `transcript/official_transcript.pdf` / `.txt` | 162 pp., 656 turns |
| **Production transcript** | `transcript/official_aligned.md` / `.json` | official text + speakers, page:line, times on the official audio (92.2% word match) |
| C-SPAN machine transcript | `transcript/attributed.md` | research only; C-SPAN time = official + 6:02 |
| OCR attribution score | `attribution/ocr_accuracy.txt` | 98.1% by time, 75.6% by turn (misses = short interjections) |
| Analysis | `analysis/` | justice map, fallacies (F1–F13), pro-2A audit (P1–P8, B1–B12), formal logic (T1–T8) |
| Lean | `../formal/Formal/{SecondAmendment,Fallacies,FallaciesSweep,Pro2AAudit}.lean` | builds clean |
| Script outline | `video/script_outline.md` | official timeline |
