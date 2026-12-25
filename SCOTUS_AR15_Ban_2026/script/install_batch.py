"""Check a recorded batch against its text, then put it in the new studio: install_batch.py <ix folder> <batch.md>
Run with TheOriginalPower/.venv-voice/bin/python from the case folder."""
import difflib, json, re, shutil, sys
import mlx_whisper
ix, batch = sys.argv[1].rstrip('/') + '/', open(sys.argv[2]).read()
D = 'studio_next/public/interjections/'
NUM = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand point percent eighties nineties s'.split())
# Numbers are written as words in the script and as digits by the transcriber, so they are left out of the match. Read them in the printout.
norm = lambda t: [w for w in re.findall('[a-z]+', t.lower()) if w not in NUM]
new = json.load(open(ix + 'manifest.json'))['items']
check_only = '--check' in sys.argv
# --checked: the takes already passed a check in short pieces (script/fix_31/check.py). One full pass can skip or loop on long takes.
for i in [] if '--checked' in sys.argv else new:
    heard = mlx_whisper.transcribe(ix + i['file'], path_or_hf_repo='mlx-community/whisper-large-v3-turbo')['text']
    match = difflib.SequenceMatcher(None, norm(i['text']), norm(heard), autojunk=False).ratio()
    print(round(match, 3), i['duration'], i['text'][:50])
    print('   HEARD:', heard)
    assert match > .9, heard
if check_only: sys.exit()
m = json.load(open(D + 'manifest.json')); items = m['items']
for n in new:
    if any(x['id'] == n['id'] for x in items): continue
    k = max(j for j, x in enumerate(items) if x['at'] <= n['at'])
    before = items[k]['text'][:60]; items.insert(k + 1, n); shutil.copy(ix + n['file'], D + n['file'])
    turn = next(t for t in re.split(r'<!-- NEW [^>]*-->\n', batch) if n['text'][:40] in t).strip()
    for p in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
        L = open(p).read().split('\n'); at = [j for j, l in enumerate(L) if l.startswith(before[:45])]
        if at: L[at[0] + 1:at[0] + 1] = [''] + turn.split('\n'); open(p, 'w').write('\n'.join(L))
        else: print('not placed in', p, before)
assert all(a['at'] <= b['at'] for a, b in zip(items, items[1:]))
json.dump(m, open(D + 'manifest.json', 'w'), ensure_ascii=False); print(len(items), 'lines installed')
