"""How every "citizen" in the installed takes sounds: the phonemes heard, and S where the Z belongs."""
import json, re, sys, tempfile
from pathlib import Path
import soundfile as sf
from scriptcast.tools.stutter_check import recognize_file
D = Path('studio_next/public/interjections')
W = json.load(open(D / 'words.json'))
for i in json.load(open(D / 'manifest.json'))['items']:
    if len(sys.argv) > 1 and not any(i['id'].startswith(p) for p in sys.argv[1:]): continue
    t = i['text'].split()
    for n, w in enumerate(t):
        if 'citizen' not in w.lower(): continue
        a, b = W[i['id']][n]; x, sr = sf.read(D / i['file']); x = x if x.ndim == 1 else x.mean(1)
        f = tempfile.mktemp('.wav'); s = max(0, a - 1.2); sf.write(f, x[int(s * sr):int((b + 1.2) * sr)], sr)
        ph, at = recognize_file(Path(f)); h = ' '.join(p for p, q in zip(ph, at) if a - s - .2 < q < b - s + .15)
        k = [m for m in range(n, -1, -1) if m == 0 or re.search(r'[.?!]"?$', t[m - 1])][0]
        e = next(m for m in range(n, len(t)) if re.search(r'[.?!]"?$', t[m]))
        print('ok ' if 'z ə' in h or 'z æ' in h or 'z ɪ' in h else 'BAD', i['id'][:6], w, f'{a:.2f}-{b:.2f}', '|', h, '|', ' '.join(t[k:e + 1]))
