"""Transcribe the argument audio with word timestamps (mlx_whisper, large-v3-turbo).

Usage: .venv-voice/bin/python SCOTUS_AR15_Ban_2026/transcript/transcribe.py <video_or_audio> [out.json]
Writes transcript/raw_whisper.json next to this script.
"""
import json
import pathlib
import sys

import mlx_whisper

src = sys.argv[1]
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else pathlib.Path(__file__).with_name("raw_whisper.json")
prompt = (
    "Supreme Court oral argument, Khaya v. Cook County and Grant v. Higgins. "
    "Chief Justice Roberts, Justices Thomas, Alito, Sotomayor, Kagan, Gorsuch, Kavanaugh, "
    "Barrett, Jackson. Mr. Patterson, General Sauer, Ms. Prelogar. AR-15, Heller, Bruen, "
    "Rahimi, Caetano, Miller, Staples, Second Amendment."
)
result = mlx_whisper.transcribe(
    src,
    path_or_hf_repo="mlx-community/whisper-large-v3-turbo",
    word_timestamps=True,
    initial_prompt=prompt,
    condition_on_previous_text=False,
    hallucination_silence_threshold=2.0,
)
out.write_text(json.dumps(result, indent=1))
print(f"wrote {out} ({len(result['segments'])} segments)")
