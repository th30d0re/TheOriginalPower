"""1:42:45 opens with "Let's stop the tape right there." (note 2b14c748). Run once, from the project root: install.py BACKUP_DIR.
The id stays the same. Then run interjection_words.py, screen_text.py and bug_index.py."""
import json, sys
import numpy as np, soundfile as sf
src = open('script/fix_38/splice.py').read()
exec(src[:src.index("def swap(p,")].replace("F = 'script/fix_38/ix/'", "F = 'script/fix_42/ix/'"))   # the same helpers
take = {int(i['at']): i['file'] for i in json.load(open(F + 'manifest.json'))['items']}
p = '1478fc'
i, a, sr = audio(p)
b, s2 = read(F + take[1]); assert s2 == sr
old_end, resume = pause(a, sr, 1.1, 2.1)
new_end = pause(b, sr, 1.0, 3.2)[0]
b = b[:int((new_end + .04) * sr)]
b = fade(b * min(1.4, max(.7, rms(a[:int(old_end * sr)]) / rms(b))), sr)
a = np.concatenate([b, np.zeros(int((resume - old_end - .06) * sr)), a[int((resume - .02) * sr):]])
f = D + i['file']; sf.write(f, np.clip(a, -1, 1), sr, subtype=sf.info(f).subtype)
print(i['duration'], '->', round(len(a) / sr, 3), 'opening', round(new_end, 2), 'was', old_end); i['duration'] = round(len(a) / sr, 3)
W.pop(i['id'], None); P.pop(i['id'], None)
OLD, NEW = 'Stop the tape right there. ', "Let's stop the tape right there. "
assert i['text'].startswith(OLD); i['text'] = NEW + i['text'][len(OLD):]
for n, j in (('words', W), ('manifest', man), ('peaks', P)): json.dump(j, open(D + n + '.json', 'w'), ensure_ascii=False)
for f in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
    s = open(f).read(); assert s.count(OLD) == 1, f; open(f, 'w').write(s.replace(OLD, NEW))
