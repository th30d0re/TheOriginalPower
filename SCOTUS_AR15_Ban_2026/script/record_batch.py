"""Record every turn of one new-thoughts batch in Emmanuel's voice: IX_OUT=<folder> record_batch.py <batch.md>"""
import json, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import render_interjections as r
text = Path(sys.argv[1]).read_text()
items = []
for m in re.finditer(r'<!-- NEW at=([\d.]+).*?-->\s*\n(Emmanuel Theodore \([^)]*\))\n(.*?)(?=\n<!-- NEW|\Z)', text, re.S):
    spoken = r.clean_spoken(m[3]); id = r.spoken_hash(spoken)
    items.append({'id': id, 'file': id + '.wav', 'at': float(m[1]), 'text': spoken, 'header': m[2], 'body': m[3].strip()})
r.OUT_DIR.mkdir(parents=True, exist_ok=True)
key = 'batch_' + r.spoken_hash(' '.join(i['id'] for i in items))
md = r.WORK_DIR / f'{key}.md'
r.write_slice_md([r.TurnSlice(n, i) for n, i in enumerate(items)], md)
out = r.run_scriptcast(md, key, max_turns=len(items))
for n, i in enumerate(items):
    dest = r.OUT_DIR / i['file']; r.join_turn(out, n, dest)
    i['duration'] = round(r.wav_duration(dest), 3)
    for k in ('header', 'body'): del i[k]
(r.OUT_DIR / 'manifest.json').write_text(json.dumps({'version': 1, 'items': items}, indent=1))
print([(i['id'], i['duration']) for i in items])
