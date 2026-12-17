# Argument Studio

Local workspace for scrubbing the SCOTUS 25-238 oral argument, annotating moments, and promoting notes into timed interjection slides.

## Prepare data

From the repository root (`SCOTUS_AR15_Ban_2026/`):

```bash
python3 studio/scripts/prepare.py
```

This writes `studio/public/data/turns.json`, `peaks.json`, and `words.json` (per-turn word timings from `transcript/official_whisper.json`), links (or copies) `studio/public/audio/25-238.mp3`, and creates `studio_next/project.json` from seed when missing.

## Run

```bash
cd studio
npm install
npm run dev
```

Open [http://127.0.0.1:5198](http://127.0.0.1:5198). Desktop layout only (viewport width ≥ 1600px).

Type is set in **`studio/public/fonts/`** (OpenDyslexic + OpenDyslexic Mono, with fallbacks for logic symbols).

## Build and test

```bash
npm run build
npm test
```

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| Space | Play / pause |
| ← / → | Seek ±5 seconds |
| Shift + ← / → | Previous / next transcript turn |
| N | Pause and open note composer at playhead |

Timeline: click or drag on the canvas to scrub; Ctrl + wheel zooms; **Follow** keeps the playhead in view. In the **current** chat turn and on the **Now speaking** stage, the active word is highlighted; click a word to seek. Without `words.json`, highlighting is off.

## Notes and project file

Edits autosave to `studio_next/project.json` through the dev server (`GET` / `PUT` `/api/project`, 500 ms debounce). The header shows **Saved** when the server has the latest copy. If the API is unreachable, the app falls back to `localStorage` key `argument-studio`.

Seed data lives in `studio/seed/project.seed.json`. The Vite plugin copies it to `project.json` on first dev start when no file exists.

## Playhead session

The dev server stores listener position in `studio_next/session.json` (`GET` / `PUT` `/api/session`, plus `POST /api/session` for `sendBeacon` on tab hide). Fields include `t`, `playing`, `turn_index`, `speaker`, `page_line`, `tab_id`, and `interacted_at` (last transport action in that tab). The client saves every 2 s while playing and on pause, seek, slide hold, or page hide **only after transport interaction in that tab**; the server returns **409** when another tab’s `interacted_at` is newer.

On load, restore order is URL `?t=` → saved session → `localStorage` key `argument-studio-pos` → `0`. The URL updates via `history.replaceState` about every 2 s so reloads stay in sync. Vite ignores writes to `session.json` so orchestrator updates do not force a full reload.

## Voice dictation (local)

In the note composer and slide body editor, **Dictate** records from the microphone, then `POST /api/transcribe` runs **ffmpeg** → 16 kHz WAV → local **Phonon-2** (`SCRIPTCAST_FERMION` or `.venv-fermion/bin/fermion serve phonon-2`). The dev server starts Phonon lazily on first warm-up and stops it when Vite exits. Transcript text is appended for editing only; argument audio pauses during recording. Origins must be `http://127.0.0.1:<port>`.

Smoke test without touching port 5198:

```bash
studio/scripts/accept-transcribe.sh
```

On a copy dev server (e.g. port 5181), the same Phonon path can be checked without CDP:

```bash
npx vite --host 127.0.0.1 --port 5181 --strictPort
studio/scripts/dictate-smoke-5181.sh
```

## My interjections (scriptCast / omnivoice)

Rendered clips live under `studio/public/interjections/` (gitignored). The player reads `manifest.json` and splices at each turn’s `at` anchor on the official hearing clock.

Resume or start the batch render (skips turns that already have `duration` in the manifest):

```bash
bash script/resume_render_interjections.sh
tail -f studio/public/interjections/render.log
```

Rebuild script timings after `script_source.md` edits:

```bash
python3 -I script/build_script.py
python3 -I script/render_interjections.py --all   # or use resume script above
```

## Export

**Export draft ↗** calls `POST /api/export` and writes:

- `studio/exports/script_draft.md` — slides in time order with the two preceding turns quoted
- `studio/exports/slides.json` — slide records sorted by `in`

## Slides with payload

When a slide defines `payload`, the stage shows a summary panel until `@studio-kit/renderPayload` is wired in. Slides without `payload` use the built-in kind-specific renderer.
## Note tracker

Done marks for notes live in `notes_status.json`, separate from `project.json`, so an open page that saves its project copy cannot erase them. In the chat header, "Notes: N open · M done" counts them; ↑/↓ jump between open notes; "Hide done" hides finished ones. Each note has a Done / Reopen button. A note edited after it was marked opens again.

From the shell (marks go through the running studio, or straight to the file when it is not running):

```bash
python3 scripts/notes.py list            # open notes only
python3 scripts/notes.py done <id> "what fixed it"
python3 scripts/notes.py stats
```
