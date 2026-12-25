"""d80220: the first cut kept the word "Next". End in the pause before it. Run once, after splice.py."""
import json, numpy as np, soundfile as sf
D = 'studio_next/public/interjections/'
W, man, P = (json.load(open(D + f + '.json')) for f in ('words', 'manifest', 'peaks'))
i = next(x for x in man['items'] if x['id'].startswith('d80220')); f = D + i['file']
a, sr = sf.read(f); assert abs(len(a) / sr - 47.55) < .01
a = a[:int(46.78 * sr)]; k = sr // 100; r = np.linspace(1, 0, k); a[-k:] = a[-k:] * (r if a.ndim == 1 else r[:, None])
sf.write(f, a, sr, subtype=sf.info(f).subtype); i['duration'] = round(len(a) / sr, 3); W.pop(i['id'], None); P.pop(i['id'], None)
for n, j in (('words', W), ('manifest', man), ('peaks', P)): json.dump(j, open(D + n + '.json', 'w'), ensure_ascii=False)
