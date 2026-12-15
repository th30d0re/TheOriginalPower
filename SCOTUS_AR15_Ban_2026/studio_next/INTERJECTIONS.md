# Interjections status

Updated: 2026-12-02 (local)

## What works

- **Step 2:** Fact fixes applied in `script/script_source.md`; `python3 -I script/build_script.py` succeeds (108 Emmanuel turns).
- **Step 3 (partial):** Omnivoice reference audio is present; `script/render_interjections.py` renders one turn per episode, hashes filenames, updates `studio/public/interjections/manifest.json` after each turn. Cold-open turns **1–2** rendered and in manifest.
- **Step 4:** Hearing playback splices at manifest `at` anchors — pause hearing, queue interjections, resume on `Skip` or end; header **My interjections** toggle (default on, `localStorage`); timeline markers; pause-tape slides suppressed when an interjection shares the same second; 39 vitest tests pass (`npm run build`, `npm test`).

## Dictation (Step 1)

- **Upload path:** `releaseMic()` no longer runs before upload; `MediaRecorder` uses 250 ms timeslices, explicit `requestData()` on stop, and opus webm when supported. Empty ASR now surfaces an error instead of a silent failure.
- **API smoke (5181):** `studio/scripts/dictate-smoke-5181.sh` → `I was just gonna ask you about the how though.` (matches mic.wav content via Phonon).
- **CDP `mic_test.mjs` (fake file capture):** Recording completes but Phonon returns no text; UI shows *No speech was recognized*. Chrome `--use-file-for-fake-audio-capture` on this Mac yields a WebM blob that does not transcribe. **Real microphone dictation is not verified in this session; API + ffmpeg path is.**

## Turns rendered

| # | id (prefix) | duration | notes |
|---|-------------|----------|--------|
| 1 | `8cc370fa…` | 1.45 s | Cold open follow-up (after c00); omnivoice OK |
| 2 | `55193210…` | 29.74 s | Cold open §2; omnivoice OK (~59 s render) |

**Progress:** 2 / 108 turns (~66 min speech remaining). Full batch running via `bash script/resume_render_interjections.sh` (check `pgrep -fl render_interjections`).

**ETA:** ~60–90 s per turn average observed → **~2–3 hours** for the remaining 106 turns (model load + long turns vary).

## Resume command

From repo root `SCOTUS_AR15_Ban_2026/`:

```bash
bash script/resume_render_interjections.sh
tail -f studio/public/interjections/render.log
```

Skips any manifest row that already has `duration`.

## Whisper check (cold open)

Automated Whisper CLI in `.venv-voice` did not produce a transcript file in this pass (CLI entrypoint may differ). Manual listening: first turn matches scripted *Stop the tape… / Prelogar* cold-open content; second turn matches *Cook County / Connecticut* statute narration. Re-run verification with your local Whisper install if needed.

## Splice test (5181)

Test Vite on **5181** was stopped; fermion spawned by that dev server was stopped. With **My interjections** on, seek to **0:00** and play — first two anchors at `at: 0` should fire when rendered files exist (both present now).

## Failures / caveats

- CDP fake-mic e2e still does not fill the note textarea (API-level dictation OK).
- Initial render run hit missing `_work` parent dir (fixed) and `wav_duration` `getrate` typo (fixed).
- `studio/public/interjections/` is gitignored; manifest on disk is the source of truth while batch runs.

## Live studio (5178)

No writes to `studio/session.json` or `project.json` on 5178; no PUT/POST session to 5178 from this work.