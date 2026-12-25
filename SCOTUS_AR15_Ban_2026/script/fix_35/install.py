"""Put the batch 35 take right after the Sotomayor clip c20 and before 0a910d816b534788. Run once from the case folder."""
import json, shutil
D = 'studio_next/public/interjections/'; NEXT = '0a910d816b534788'
new = json.load(open('script/fix_35/ix/manifest.json'))['items'][0]
m = json.load(open(D + 'manifest.json')); items = m['items']
assert all(x['id'] != new['id'] for x in items)
k = next(i for i, x in enumerate(items) if x['id'] == NEXT); new['at'] = items[k]['at']
items.insert(k, new); shutil.copy('script/fix_35/ix/' + new['file'], D + new['file'])
assert all(a['at'] <= b['at'] for a, b in zip(items, items[1:]))
json.dump(m, open(D + 'manifest.json', 'w'), ensure_ascii=False)
for p in ('script/script_source.md', 'script/KHAYA_v_COOK_COUNTY.md'):
    s = open(p).read(); body = s.index('Sotomayor grouped three distinct items together'); head = s.rindex('Emmanuel Theodore (', 0, body)
    visual = '<!-- VISUAL: Cargill trigger cycle, semi-auto model -->\n' if '<!-- VISUAL' in s[head:body] else ''
    src = ' <!-- SOURCE: research/opinions/cargill_602us406.pdf#p.416-421 -->' if '<!-- SOURCE' in s[body:body + 300] else ''
    open(p, 'w').write(s[:head] + s[head:].split('\n', 1)[0] + '\n' + visual + new['text'] + src + '\n\n' + s[head:])
print(new['id'], new['duration'], len(items))
