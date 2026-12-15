"""Install a recorded batch that replaces existing lines: install_rewrite.py <ix folder> <batch.md> [--dry]
Each turn says action=replace:<first words>, action=after:<first words> (insert right after that line), or action=add (placed after the last line at or before its time)."""
import json, re, shutil, sys
ix, batch, dry = sys.argv[1].rstrip('/') + '/', open(sys.argv[2]).read(), '--dry' in sys.argv
D = 'studio_next/public/interjections/'; m = json.load(open(D + 'manifest.json')); items = m['items']
turns = re.findall(r'<!-- NEW at=([\d.]+)[^>]*?action=(.*?) -->\n(Emmanuel Theodore \([^)]*\)\n.*?)(?=\n<!-- NEW|\Z)', batch, re.S)
new = [None] * len(turns) if dry else json.load(open(ix + 'manifest.json'))['items']
assert len(new) == len(turns), (len(new), len(turns))
plain = lambda t: re.sub(r'[^a-z0-9]', '', re.sub(r'<!--.*?-->|\[[^\]]*\]', '', t, flags=re.S).lower())
books = {p: open(p).read().split('\n') for p in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md')}
last = None; swaps = []
for (at, act, block), n in zip(turns, new):
    body = block.strip().split('\n')[-1]
    if act.startswith('replace:'):
        key = plain(act[8:]); hit = [k for k, x in enumerate(items) if plain(x['text']).startswith(key)]
        assert len(hit) == 1 and abs(items[hit[0]]['at'] - float(at)) < .5, (act, [items[h]['at'] for h in hit], at)
        for p, L in books.items():
            rows = [j for j, l in enumerate(L) if plain(l).startswith(key)]
            if len(rows) == 1: L[rows[0]] = body
            else: print('  check by hand in', p, len(rows), act)
        old = items[hit[0]]['id']
        if n: items[hit[0]] = n; swaps.append((old, n['id']))
        last = (hit[0], key if dry else plain(body)[:60])
    else:
        if act.startswith('after:'):
            key = plain(act[6:]); hit = [j for j, x in enumerate(items) if plain(x['text']).startswith(key)]
            assert len(hit) == 1, (act, len(hit)); k = hit[0]
        else:
            k = max(j for j, x in enumerate(items) if x['at'] <= float(at) + .01)
        prev = items[k]['text']
        if n: items.insert(k + 1, n)
        for p, L in books.items():
            rows = [j for j, l in enumerate(L) if plain(l)[:60] == plain(prev)[:60]]
            if len(rows) == 1: L[rows[0] + 1:rows[0] + 1] = [''] + block.strip().split('\n')
            else: print('  check by hand in', p, 'add', len(rows))
    prev = body
    if n: shutil.copy(ix + n['file'], D + n['file'])
print(len(turns), 'turns matched')
if not dry:
    assert all(a['at'] <= b['at'] for a, b in zip(items, items[1:]))
    json.dump(m, open(D + 'manifest.json', 'w'), ensure_ascii=False)
    for p, L in books.items(): open(p, 'w').write('\n'.join(L))
    print(len(items), 'lines in the studio')
