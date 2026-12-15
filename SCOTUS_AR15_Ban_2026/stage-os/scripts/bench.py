"""Speaking time and agreed leanings for each justice, from the same data as the studio apps: python3 scripts/bench.py"""
import json
from collections import Counter
from pathlib import Path
D = Path('../studio_next/public/data'); read = lambda n: json.loads((D / n).read_text())
turns, jt, a, b = read('turns.json'), *(json.loads((Path('../analysis/leanings') / n).read_text()) for n in ('justice_turns.json', 'labels_a.json', 'labels_b.json'))
turns = turns if isinstance(turns, list) else turns['turns']
minutes = Counter(); hard = Counter()
for t in turns: minutes[t['speaker']] += (t['end'] - t['start']) / 60
for t, x, y in zip(jt, a, b):
    if x['harder_for'] == y['harder_for'] != 'neither': hard[t['justice'].lower(), x['harder_for']] += 1
out = [{'id': s, 'name': s.title(), 'minutes': round(minutes[s], 1), 'owners': hard[s, 'challengers'], 'states': hard[s, 'respondents']}
       for s in ('sotomayor', 'kagan', 'jackson', 'roberts', 'barrett', 'kavanaugh', 'gorsuch', 'alito', 'thomas')]
json.dump(out, open('src/bench.json', 'w')); print(out)
