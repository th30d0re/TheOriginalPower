"""Stage pictures for the Chicago line (stage-os/src/scenesMap.tsx). Run after map_cities.py, then `npm run embed` in stage-os."""
import json
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; D = HERE / 'public/data'; ST = HERE.parent / 'stage-os'
load = lambda i: json.loads((D / f'map_{i}.json').read_text())
m = load('chicago'); W, H = m['width'], m['height']
C = {'A': '#76a865', 'B': '#7cb5bd', 'C': '#f2d34f', 'D': '#e0545c'}
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
out = ST / 'public/assets/maps'; out.mkdir(parents=True, exist_ok=True)
(out / 'chicago_grades.svg').write_text(svg + ''.join(f'<path d="{t["d"]}" fill="#1b3347"/>' for t in m['tracts']) + ''.join(f'<path d="{a["d"]}" fill="{C.get(a["grade"], "#8b98a3")}" fill-opacity=".85"/>' for a in m['areas']) + '</svg>')
g = [''] * 40
for i, (x, y, *_) in enumerate(m['shootings']): g[i % 40] += f'M{x} {y}h0'
(out / 'chicago_shootings.svg').write_text(svg + f'<path d="{"".join(g)}" stroke="#07131f" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>' + ''.join(f'<path d="{d}" stroke="#fff" stroke-opacity=".45" stroke-width="3.8" stroke-linecap="round"/>' for d in g) + '</svg>')
p = m['population']; rate = lambda gs: round(sum(s[3] in gs for s in m['shootings']) / sum(p[x] for x in gs) / len(m['years']) * 1e4, 1)
names = {'boston': 'Boston', 'baltimore': 'Baltimore', 'philadelphia': 'Philadelphia', 'chicago': 'Chicago', 'new_york': 'New York'}
(ST / 'src/mapStats.json').write_text(json.dumps({'width': W, 'height': H, 'rates': [['A + B', rate('AB'), C['A']], ['C', rate('C'), C['C']], ['D', rate('D'), C['D']]],
    'cities': [{'name': n, 'poverty': load(i)['model']['poverty'][0], 'segregation': load(i)['model']['race'][0] if load(i)['model']['race'][1] > 1 else 0} for i, n in names.items()]}))
