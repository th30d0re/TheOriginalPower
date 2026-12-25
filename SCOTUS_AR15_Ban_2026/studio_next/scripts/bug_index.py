"""Where each bug comes up: public/data/bugs.json, from the script's own bug tags. Run after the script or recordings change."""
import json, re
from pathlib import Path
from itertools import combinations
from collections import Counter
HERE = Path(__file__).resolve().parents[1]; CASE = HERE.parent
src = (CASE / 'script/script_source.md').read_text()
items = json.loads((HERE / 'public/interjections/manifest.json').read_text())['items']
turns = json.loads((CASE / 'transcript/official_aligned.json').read_text()); turns = turns if isinstance(turns, list) else next(v for v in turns.values() if isinstance(v, list))
plain = lambda t: re.sub(r'[^a-z]', '', re.sub(r'<!--.*?-->|\[[^\]]*\]', '', t, flags=re.S).lower())
blocks = [(plain(b), b) for b in re.split(r'\n(?=Emmanuel Theodore \()', src)]
WHERE = {m[1].upper(): m for m in re.finditer(r'^## (BUG-\d\d) · (P\d) · (.+)$', (CASE / 'analysis/precedent_bugs.md').read_text(), re.M)}
SHORT = {'BUG-01': 'Military use', 'BUG-02': 'Dangerous and unusual', 'BUG-03': 'Common use', 'BUG-04': '1791 or 1868', 'BUG-05': 'Loose analogies',
         'BUG-06': 'Racist laws as tradition', 'BUG-07': 'Untested exceptions', 'BUG-08': '10 years open', 'BUG-09': 'Caetano left unfinished', 'BUG-10': '1 rifle, 2 descriptions'}
seen, hits, missed = Counter(), [], []
for x in items:
    raw = next((b for n, b in blocks if plain(x['text'])[:60] in n), None)
    if raw is None: missed.append(x['text'][:50]); continue
    bugs = sorted({b.upper() for b in re.findall(r'bug-\d\d', raw.lower())})
    if not bugs: continue
    # The justices and lawyers who spoke in the 90 seconds before he answers.
    near = [t for t in turns if x['at'] - 90 <= t['start'] < x['at'] + .5 and t['end'] - t['start'] > 2]
    spoke = {s: sum(t['end'] - t['start'] for t in near if t['speaker'] == s) for s in {t['speaker'] for t in near}}
    # Under eight seconds is the Chief Justice calling names, or an interruption.
    speakers = [s for s, sec in sorted(spoke.items(), key=lambda q: (-q[1], q[0]))[:3] if sec >= 8]
    for b in bugs: seen[b] += 1
    hits.append({'id': x['id'], 'at': x['at'], 'text': x['text'], 'bugs': bugs, 'visit': {b: seen[b] for b in bugs}, 'speakers': speakers})
links = Counter(p for h in hits for p in combinations(h['bugs'], 2))
who = Counter((s, b) for h in hits for s in h['speakers'] for b in h['bugs'])
SECTION = dict(re.findall(r'^## (BUG-\d\d) (.*?)(?=^## |\Z)', (CASE / 'analysis/precedent_bugs.md').read_text(), re.M | re.S))
field = lambda b, k: ' '.join(re.sub(r'[*`]', '', (re.search(r'\*\*' + k + r':\*\*(.*?)(?=\n- \*\*|\Z)', SECTION[b], re.S) or [0, ''])[1]).split())
out = {'bugs': [{'id': b, 'bug': field(b, 'Bug'), 'patch': field(b, 'Patch'), 'level': WHERE[b][2], 'title': WHERE[b][3].replace('`', ''), 'short': SHORT[b], 'count': seen[b]} for b in sorted(WHERE)],
       'hits': hits, 'links': [{'a': a, 'b': b, 'n': n} for (a, b), n in links.most_common()], 'speakers': [{'speaker': s, 'bug': b, 'n': n} for (s, b), n in who.most_common()]}
# Icons, level names and the justice each bug is assigned to. The stage reads the same cards.
own = json.loads((CASE / 'analysis/bug_owners.json').read_text())
for b in out['bugs']: b.update(own['bugs'][b['id']])
out['levels'] = own['levels']
(CASE / 'stage-os/src/lineBugs.json').write_text(json.dumps({h['id']: h['bugs'] for h in hits}, indent=1))
(CASE / 'stage-os/src/bugCards.json').write_text(json.dumps({'levels': own['levels'], 'bugs': [{k: b[k] for k in ('id', 'level', 'short', 'icon', 'owner', 'why')} for b in out['bugs']]}, ensure_ascii=False, indent=1))
(HERE / 'public/data/bugs.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print('lines with bugs', len(hits), '| not in script', missed); print({b: seen[b] for b in sorted(seen)}); print(links.most_common(8)); print(who.most_common(8))
