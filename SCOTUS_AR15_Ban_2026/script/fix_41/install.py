"""Batch 37: voice votes (after cfa2b630) and "an AR-fifteen bullet" (before 115a9f17). Run once, from the project root.
Then run interjection_words.py, screen_text.py and bug_index.py."""
import json, shutil
D = 'studio_next/public/interjections/'; F = 'script/fix_41/ix/'
man = json.load(open(D + 'manifest.json')); it = man['items']
vote, bullet = json.load(open(F + 'manifest.json'))['items']
where = lambda p: next(k for k, x in enumerate(it) if x['id'].startswith(p))
assert not {vote['id'], bullet['id']} & {x['id'] for x in it}
for n, k in ((bullet, where('115a9f')), (vote, where('cfa2b6') + 1)):
    n['at'] = it[where('115a9f') if n is bullet else where('cfa2b6')]['at']
    it.insert(k, n); shutil.copy(F + n['file'], D + n['file'])
assert all(a['at'] <= b['at'] for a, b in zip(it, it[1:]))
json.dump(man, open(D + 'manifest.json', 'w'), ensure_ascii=False)
ADD = (("Courts have upheld that ban under Congress's power", '69:43', vote, ' <!-- SOURCE: research/hughes_amendment.md -->'),
       ("Let's test Prelogar's magazine and wounding claims", '99:15', bullet, ' <!-- SOURCE: transcript/official_aligned.json#116:4 --> <!-- SOURCE: research/platform_and_nfa.md#3.2 -->'))
for f in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
    s = open(f).read()
    for before, t, n, src in ADD:
        assert s.count(before) == 1, (f, before)
        k = s.rindex('Emmanuel Theodore (', 0, s.index(before))
        s = s[:k] + f"Emmanuel Theodore ({t})\n{n['text']}{src}\n\n" + s[k:]
    open(f, 'w').write(s)
print(len(it), 'lines', vote['id'], vote['duration'], bullet['id'], bullet['duration'])
