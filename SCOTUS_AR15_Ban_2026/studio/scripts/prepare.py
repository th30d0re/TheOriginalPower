"""Prepare local transcript, streaming waveform peaks, word timings, and audio link."""
import array
import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

studio = Path(__file__).resolve().parents[1]
root = studio.parent
out = studio / 'public/data'
out.mkdir(parents=True, exist_ok=True)

align_path = root / 'transcript/align_official.py'
spec = importlib.util.spec_from_file_location('align_official', align_path)
align = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(align)

raw = json.loads((root / 'transcript/official_aligned.json').read_text())
turns = raw if isinstance(raw, list) else raw['turns']
(out / 'turns.json').write_text(json.dumps(turns, ensure_ascii=False))

whisper_path = root / 'transcript/official_whisper.json'


def build_words(turns_list: list[dict], whisper: Path) -> list[list[list[float]]]:
    official_tokens: list[str] = []
    ranges: list[tuple[int, int]] = []
    for turn in turns_list:
        start = len(official_tokens)
        official_tokens.extend(align.tokenize(turn['text']))
        ranges.append((start, len(official_tokens)))

    whisper_tokens, whisper_times = align.load_whisper_words(whisper)
    matcher = __import__('difflib').SequenceMatcher(None, official_tokens, whisper_tokens, autojunk=False)
    matched: dict[int, int] = {}
    for block in matcher.get_matching_blocks():
        for offset in range(block.size):
            matched[block.a + offset] = block.b + offset
    token_times = align._interpolate_times(len(official_tokens), matched, whisper_times)

    all_words: list[list[list[float]]] = []
    for turn, (first, last) in zip(turns_list, ranges):
        turn_start = float(turn['start'])
        turn_end = float(turn['end'])
        slice_times = token_times[first:last]
        display = turn['text'].split()
        word_times: list[list[float]] = []
        pos = 0
        prev_end = turn_start
        for dw in display:
            pieces = align.tokenize(dw)
            if not pieces:
                word_times.append([round(prev_end, 3), round(prev_end, 3)])
                continue
            if pos + len(pieces) > len(slice_times):
                tail = slice_times[-1][1] if slice_times else prev_end
                end_v = max(prev_end, min(turn_end, tail))
                word_times.append([round(end_v, 3), round(end_v, 3)])
                prev_end = end_v
                pos += len(pieces)
                continue
            w_start = slice_times[pos][0]
            w_end = slice_times[pos + len(pieces) - 1][1]
            w_start = max(turn_start, w_start)
            w_end = max(w_start, min(turn_end, w_end))
            if word_times and w_start < word_times[-1][1]:
                w_start = word_times[-1][1]
            word_times.append([round(w_start, 3), round(max(w_start, w_end), 3)])
            prev_end = word_times[-1][1]
            pos += len(pieces)
        all_words.append(word_times)
    return all_words


if whisper_path.exists():
    words = build_words(turns, whisper_path)
    (out / 'words.json').write_text(json.dumps(words, separators=(',', ':')))
    print(f'{len(turns)} turns; words entries {len(words)}')
else:
    print('official_whisper.json missing; skipped words.json', file=sys.stderr)

source = root / 'audio/raw/25-238.mp3'
process = subprocess.Popen(
    ['ffmpeg', '-v', 'error', '-i', str(source), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
    stdout=subprocess.PIPE,
)
peaks = []
while True:
    chunk = process.stdout.read(800)
    if not chunk:
        break
    samples = array.array('h', chunk)
    if sys.byteorder != 'little':
        samples.byteswap()
    peaks.append(round(max(abs(x) for x in samples) / 32768, 3))
if process.wait():
    raise RuntimeError('ffmpeg decoding failed')
(out / 'peaks.json').write_text(json.dumps(peaks, separators=(',', ':')))

link = studio / 'public/audio/25-238.mp3'
link.parent.mkdir(parents=True, exist_ok=True)
if not link.exists():
    try:
        link.symlink_to(source)
    except OSError:
        shutil.copyfile(source, link)

project = studio / 'project.json'
if not project.exists():
    shutil.copyfile(studio / 'seed/project.seed.json', project)

print(f'{len(turns)} turns; {len(peaks)} peaks; {len(peaks) * 0.05:.2f} seconds')