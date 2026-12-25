"""Batch 36 (two new lines, one new sentence) and nine sentences where "citizen" had an s for the z. Run once, from the project root:
install.py BACKUP_DIR '{"take number": ...}'. Then run interjection_words.py, screen_text.py and bug_index.py."""
import json, re, shutil, sys
import numpy as np, soundfile as sf
src = open('script/fix_38/splice.py').read()
src = src[:src.index("def cut(p):")].replace("F = 'script/fix_38/ix/'", "F = 'script/fix_39/ix/'")
exec(src)                                    # the same helpers: audio, pause, tail, fade, rms, sentence
heard = {x['n']: {**x, 'file': f'script/fix_39/{d}/ix/' + x['file']} for d in 'cd' for x in json.load(open(f'script/fix_39/{d}/heard.json'))}
ids = [i['id'] for i in man['items']]; assert not {i['id'] for i in new.values()} & set(ids)

def put(p, text, b, s2):
    i, a, sr = audio(p); assert s2 == sr
    w, q = i['text'].split(), text.split()
    n0 = next(k for k in range(len(w)) if w[k:k + len(q)] == q); n1 = n0 + len(q) - 1; t = W[i['id']]
    left = 0 if n0 == 0 else pause(a, sr, t[n0][0] - .7, t[n0][0] + .7)[1]
    last = n1 == len(w) - 1
    right = len(a) / sr if last else pause(a, sr, t[n1][1] - .4, t[n1 + 1][0] + .7)[1]
    b = tail(b, sr); b = fade(b * min(1.4, max(.7, rms(a[int(left * sr):int(right * sr)]) / rms(b))), sr)
    rest = [] if last else [np.zeros(int(.33 * sr)), a[int((right - .03) * sr):]]
    done[p][0] = np.concatenate([a[:int(max(0, left - .03) * sr)], b, *rest])
    print(p, f'{left:.2f}-{right:.2f} <- {len(b) / sr:.2f}s', text[:50])

picks = [heard[n] for n in json.loads(sys.argv[2])]
where = lambda x: full(x['line'])['text'].index(x['text'])
for x in sorted(picks, key=lambda x: (x['line'], -where(x))):          # last sentence first, so the times stay right
    put(x['line'], x['text'], *read(x['file']))

# Passage 3: the second sentence of its take goes after "the nineteen sixties."
S3 = 'Those Black citizens would have loved an AR-fifteen with a thirty-round magazine to drive those mobs back.'
c, sr = read(F + new['9967']['file']); c = tail(c[int((pause(c, sr, 3.1, 4.2)[1] - .03) * sr):], sr)
i, a, _ = audio('7a1bf6'); w = i['text'].split(); k = w.index('sixties.'); t = W[i['id']]
at = pause(a, sr, t[k][1] - .3, t[k + 1][0] + .7)[1] - .03
ref = rms(a[int((at - 6) * sr):int(at * sr)])
done['7a1bf6'][0] = np.concatenate([a[:int(at * sr)], fade(c * min(1.4, max(.7, ref / rms(c))), sr), np.zeros(int(.33 * sr)), a[int(at * sr):]])
i['text'] = i['text'].replace('nineteen sixties. ', f'nineteen sixties. {S3} ', 1); assert S3 in i['text']

for p, (a, sr) in done.items():
    i = full(p); f = D + i['file']; sf.write(f, np.clip(a, -1, 1), sr, subtype=sf.info(f).subtype)
    print(p, i['duration'], '->', round(len(a) / sr, 3)); i['duration'] = round(len(a) / sr, 3)
    W.pop(i['id'], None); P.pop(i['id'], None)

new_md = {}
for key, before, after, visual in (('4d95', None, 'cba130', 'holding:2a_text'), ('98cb', 'c2fa45', None, 'bug:BUG-06')):
    n = new[key]; it = man['items']; near = next(k for k, x in enumerate(it) if x['id'].startswith(before or after))
    n['at'] = it[near]['at']; it.insert(near if before else near + 1, n); shutil.copy(F + n['file'], D + n['file'])
    new_md[key] = f"<!-- VISUAL: {visual} -->\n{n['text']}"
assert all(a['at'] <= b['at'] for a, b in zip(man['items'], man['items'][1:]))
for f, j in (('words', W), ('manifest', man), ('peaks', P)): json.dump(j, open(D + f + '.json', 'w'), ensure_ascii=False)

SRC = {'4d95': ' <!-- SOURCE: transcript/official_aligned.json#68:13 --> <!-- SOURCE: research/history_2a.md#4.5 --> <!-- SOURCE: research/opinions/heller_554us570.pdf#p.580 -->',
       '98cb': ' <!-- SOURCE: transcript/official_aligned.json#73:22-75:15 -->'}
for f in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
    s = open(f).read()
    def once(q): assert s.count(q) == 1, (f, q, s.count(q)); return s.index(q)
    k = once("Let's listen to Justice Kagan's phrase: super-dangerous"); k = s.index('\n\n', k) + 2
    s = s[:k] + f"Emmanuel Theodore (55:18)\n{new_md['4d95']}{SRC['4d95']}\n\n" + s[k:]
    k = once("Let's stay right on Chief Justice Roberts's question"); k = s.rindex('Emmanuel Theodore (', 0, k)
    s = s[:k] + f"Emmanuel Theodore (60:37)\n{new_md['98cb']}{SRC['98cb']}\n\n" + s[k:]
    q = 'Deacons for Defense in the nineteen sixties.'; k = once(q) + len(q); s = s[:k] + ' ' + S3 + s[k:]
    open(f, 'w').write(s)
print(len(man['items']), 'lines')
