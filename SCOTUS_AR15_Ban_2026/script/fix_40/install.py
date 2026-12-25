"""Stronger "or" (note 1278a2fc), a garbled "Sentence two" (1fddb60d), "P-ninety" (85fb2cda) and quotes around high-capacity (f7bdca4b).
Run once, from the project root: install.py BACKUP_DIR. Ids stay the same. Then run interjection_words.py, screen_text.py and bug_index.py."""
import json, re, sys
import numpy as np, soundfile as sf
src = open('script/fix_38/splice.py').read()
exec(src[:src.index("def swap(p,")].replace("F = 'script/fix_38/ix/'", "F = 'script/fix_40/ix/'"))   # the same helpers
take = {int(i['at']): i['file'] for i in json.load(open(F + 'manifest.json'))['items']}

def put(p, first, b, s2):
    i, a, sr = audio(p); assert s2 == sr
    w = W[i['id']]; n0, n1 = sentence(i, first); last = n1 == len(w) - 1
    left = 0 if n0 == 0 else pause(a, sr, w[n0][0] - .7, w[n0][0] + .7)[1]
    right = len(a) / sr if last else pause(a, sr, w[n1][1] - .4, w[n1 + 1][0] + .7)[1]
    b = tail(b, sr); b = fade(b * min(1.4, max(.7, rms(a[int(left * sr):int(right * sr)]) / rms(b))), sr)
    done[p][0] = np.concatenate([a[:int(max(0, left - .03) * sr)], b, *([] if last else [np.zeros(int(.33 * sr)), a[int((right - .03) * sr):]])])
    print(p, f'{left:.2f}-{right:.2f} <- {len(b) / sr:.2f}s', first)

def mid(a, sr, t0, t1):
    s, e = pause(a, sr, t0, t1); return int((s + e) / 2 * sr)

# Last sentence first, so the word times stay right.
b, sr = read(F + take[5]); put('061c4f', "Let's test what happens if", b, sr)
x, sr = read(F + take[1]); y, _ = read(F + take[3])
x = x[:mid(x, sr, 3.2, 4.9)]; y = y[mid(y, sr, 3.2, 4.9):]
put('061c4f', 'She notes that historical', np.concatenate([fade(x, sr), fade(y * rms(x) / rms(y), sr)]), sr)
b, sr = read(F + take[7])
i = full('0293a7'); k = i['text'].split().index('two:') - 1            # "Sentence two:" starts after a full stop
put('0293a7', 'Sentence two: For seven', b, sr)
b, sr = read(F + take[10]); put('115a9f', "Yet FN's Five-Seven", b, sr)

for p, (a, sr) in done.items():
    i = full(p); f = D + i['file']; sf.write(f, np.clip(a, -1, 1), sr, subtype=sf.info(f).subtype)
    print(p, i['duration'], '->', round(len(a) / sr, 3)); i['duration'] = round(len(a) / sr, 3)
    W.pop(i['id'], None); P.pop(i['id'], None)
OLD, NEW = 'take high-capacity magazines too', 'take "high-capacity" magazines too'
i = full('115a9f'); assert OLD in i['text']; i['text'] = i['text'].replace(OLD, NEW)
for f, j in (('words', W), ('manifest', man), ('peaks', P)): json.dump(j, open(D + f + '.json', 'w'), ensure_ascii=False)
for f in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
    s = open(f).read(); assert s.count(OLD) == 1, f; open(f, 'w').write(s.replace(OLD, NEW))
