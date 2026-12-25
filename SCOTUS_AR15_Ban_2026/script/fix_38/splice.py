"""Three repairs (1:00:36 opening, "citizens", "exists only on paper") and seven "Next ..." endings that the supercut makes wrong.
Run once, from the project root. Ids stay the same. Then run interjection_words.py, screen_text.py and bug_index.py."""
import json, re, sys
import numpy as np, soundfile as sf
D = 'studio_next/public/interjections/'
F = 'script/fix_38/ix/'
BACK = sys.argv[1]
W, man, P = (json.load(open(D + f + '.json')) for f in ('words', 'manifest', 'peaks'))
new = {i['id'][:4]: i for i in json.load(open(F + 'manifest.json'))['items']}
full = lambda p: next(i for i in man['items'] if i['id'].startswith(p))
rms = lambda a: np.sqrt(np.mean(a[np.abs(a) > .02] ** 2))

def read(f):
    a, sr = sf.read(f)
    return (a if a.ndim == 1 else a.mean(1)), sr

def pause(a, sr, t0, t1):
    """The longest quiet run between two times: (start, end) in seconds."""
    h = sr // 100
    best = run = ()
    for k in range(max(0, int(t0 * 100)), min(len(a) // h, int(t1 * 100))):
        run = (*run, k) if np.abs(a[k * h:k * h + h]).max() < .012 else ()
        best = run if len(run) > len(best) else best
    assert len(best) >= 12, ('no pause', t0, t1, len(best))
    return best[0] / 100, (best[-1] + 1) / 100

def fade(b, sr):
    b = b.copy(); k = sr // 100
    b[:k] *= np.linspace(0, 1, k); b[-k:] *= np.linspace(1, 0, k)
    return b

def tail(b, sr):
    """Keep the soft end of the last word, drop the silence after it."""
    return b[:min(len(b), np.nonzero(np.abs(b) > .003)[0][-1] + sr // 20)]

def sentence(item, start):
    """Word numbers of the sentence that starts with these words."""
    w = item['text'].split(); q = start.split()
    i = next(k for k in range(len(w)) if w[k:k + len(q)] == q)
    j = next(k for k in range(i, len(w)) if re.search(r'[.?!]$', w[k]))
    return i, j

done = {}
def audio(p):
    i = full(p)
    if p not in done:
        a, sr = read(D + i['file']); sf.write(f"{BACK}/{i['file']}", a, sr, subtype=sf.info(D + i['file']).subtype)
        done[p] = [a, sr]
    return i, *done[p]

def swap(p, first, last, take, t0=None, t1=None):
    """Replace the sentences from `first` to `last` with take[t0:t1]."""
    i, a, sr = audio(p); w = W[i['id']]
    n0, n1 = sentence(i, first)[0], sentence(i, last)[1]
    b, s2 = read(F + new[take]['file']); assert s2 == sr
    b = tail(b[int((t0 or 0) * sr):int(t1 * sr) if t1 else None], sr)
    left = 0 if n0 == 0 else pause(a, sr, w[n0][0] - .6, w[n0][0] + .7)[1]
    right = pause(a, sr, w[n1][1] - .3, w[n1 + 1][0] + .7)[1]
    b = fade(b * min(1.4, max(.7, rms(a[int(left * sr):int(right * sr)]) / rms(b))), sr)
    print(p, f'{left:.2f}-{right:.2f}', '<-', take, f'{len(b) / sr:.2f}s')
    done[p][0] = np.concatenate([a[:int(max(0, left - .03) * sr)], b, np.zeros(int(.33 * sr)), a[int((right - .03) * sr):]])

def cut(p):
    """Drop the last sentence."""
    i, a, sr = audio(p); w = W[i['id']]; words = i['text'].split()
    n = next(k for k in range(len(words) - 1, 0, -1) if words[k - 1][-1] in '.?!"')
    assert words[n].startswith('Next'), words[n:]
    e = pause(a, sr, w[n][0] - .7, w[n][0] + .7)[1]
    print(p, 'ends at', round(e, 2), '| dropped:', ' '.join(words[n:]))
    done[p][0] = fade(a[:int((e - .03) * sr)], sr)
    i['text'] = ' '.join(words[:n])
    return ' '.join(words[n:])

dropped = [cut(p) for p in ('7a1bf6', 'f883f7', '663bb7', 'fef2a4', '843cfd', 'd80220', '3d9590')]
c, sr = read(F + new['3008']['file']); mid = pause(c, sr, 4.6, 5.8)[1]
swap('7a1bf6', 'Asking why a citizen', 'Asking why a citizen', '3008', mid - .03)
swap('7a1bf6', 'Mobs attacked', 'Mobs attacked', '3008', 0, mid - .03)
swap('c2af7c', 'That is manufactured', 'The violence exists', 'e5e7')
swap('54fe52', 'Stop the tape.', 'That exchange pairs', '5abd')
t = full('54fe52'); t['text'] = t['text'].replace('Stop the tape.', "Let's stop the tape.", 1)
for p, (a, sr) in done.items():
    i = full(p); f = D + i['file']
    sf.write(f, np.clip(a, -1, 1), sr, subtype=sf.info(f).subtype)
    print(p, i['duration'], '->', round(len(a) / sr, 3)); i['duration'] = round(len(a) / sr, 3)
    W.pop(i['id'], None); P.pop(i['id'], None)
for f, j in (('words', W), ('manifest', man), ('peaks', P)):
    json.dump(j, open(D + f + '.json', 'w'), ensure_ascii=False)
for f in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
    s = open(f).read()
    for q in dropped:
        print(f[-20:], s.count(q), q[:40]); s = s.replace(' ' + q, '', 1)
    print(f[-20:], s.count('Stop the tape. That exchange')); s = s.replace('Stop the tape. That exchange', "Let's stop the tape. That exchange", 1)
    open(f, 'w').write(s)
