"""Put the intro where the hearing needs it. Run once after the interjections are installed.

The script opens on a clip from 1:42:13. The studio plays the hearing from the start, so:
- the Chief Justice calls the case, then the welcome and the background play;
- the three lines that answer the Kevlar exchange play right after it.
"""
import json, pathlib, wave
D = pathlib.Path(__file__).resolve().parent.parent / 'public/interjections'
m, words, peaks = (json.loads((D / f).read_text()) for f in ('manifest.json', 'words.json', 'peaks.json'))
items = m['items']
AFTER_CALL, AFTER_KEVLAR = 8.75, 6165.19
old = next(i for i in items if i['text'].startswith('Ask yourself why a skilled advocate') and 'Justices, welcome' in i['text'])
cut_word = old['text'].split().index('Justices,')
cut = (words[old['id']][cut_word - 1][1] + words[old['id']][cut_word][0]) / 2
cut = round(cut / 0.05) * 0.05
head, tail = old['text'].split(' Justices, welcome', 1)
with wave.open(str(D / old['file'])) as w:
    p, rate = w.getparams(), w.getframerate()
    a = w.readframes(int(cut * rate)); b = w.readframes(w.getnframes())
size = p.sampwidth * p.nchannels
new = []
for suffix, text, data, start, ws in (
    ('a', head, a, 0.0, words[old['id']][:cut_word]),
    ('b', 'Justices, welcome' + tail, b, cut, words[old['id']][cut_word:]),
):
    id = old['id'] + suffix
    with wave.open(str(D / f'{id}.wav'), 'wb') as w: w.setparams(p); w.writeframes(data)
    words[id] = [[round(s - start, 3), round(e - start, 3)] for s, e in ws]
    k = int(round(cut / 0.05)); peaks[id] = peaks[old['id']][:k] if suffix == 'a' else peaks[old['id']][k:]
    assert len(text.split()) == len(words[id])
    new.append({'id': id, 'file': f'{id}.wav', 'at': 0.0, 'text': text, 'duration': round(len(data) / size / rate, 2)})
intro = [i for i in items if i['at'] == 0]
kevlar = [i for i in intro if i['text'].startswith(("Let's stop the tape right there. Did you hear what Elizabeth", "Now let's read the two laws"))] + [new[0]]
opening = [new[1]] + [i for i in intro if i is not old and i not in kevlar]
assert len(kevlar) == 3 and len(opening) == 13
for i in opening: i['at'] = AFTER_CALL
for i in kevlar: i['at'] = AFTER_KEVLAR
rest = [i for i in items if i not in intro]
n = next(k for k, i in enumerate(rest) if i['at'] >= AFTER_KEVLAR)
m['items'] = opening + rest[:n] + kevlar + rest[n:]
assert all(x['at'] <= y['at'] for x, y in zip(m['items'], m['items'][1:]))
for name, d in (('manifest.json', m), ('words.json', words), ('peaks.json', peaks)):
    (D / name).write_text(json.dumps(d, ensure_ascii=False))
print(len(m['items']), [(i['at'], i['duration'], i['text'][:40]) for i in opening[:2] + kevlar])
