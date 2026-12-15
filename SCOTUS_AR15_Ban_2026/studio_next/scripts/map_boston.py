"""Boston layers for the Maps app, from the data behind the Chapter 135 redlining card.

Run with TheOriginalPower/.venv/bin/python3. Uses the same measure, years and populations as
Paper/scripts/boston_holc_shootings_analysis.py. The other cities' gva_incidents files are synthetic: never use them.
"""
import json, sys
from pathlib import Path
from shapely.geometry import box
BOOK = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(BOOK / 'Paper/scripts'))
import boston_holc_shootings_analysis as a

holc, pts, tracts = a.load_holc(), a.load_shootings(), a.load_tracts()
pts = pts[pts['primary'] & pts['year'].isin(a.MAIN_YEARS)]
pop = a.population_by_grade(tracts, holc)['population']
bos = tracts[tracts['is_boston']]
x0, y0, x1, y1 = holc.total_bounds
x0, y0, x1, y1 = x0 - 900, y0 - 900, x1 + 900, y1 + 900
W = 1000; k = W / (x1 - x0); H = round((y1 - y0) * k)

def path(geom, tol=12):
    g = geom.intersection(box(x0, y0, x1, y1)).simplify(tol)
    polys = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
    return ''.join('M' + 'L'.join(f'{(x-x0)*k:.1f} {(y1-y)*k:.1f}' for x, y in r.coords[:-1]) + 'Z'
                   for p in polys for r in [p.exterior, *p.interiors])

grades = a.assign_grades(pts, holc)
out = {
    'city': 'Boston', 'width': W, 'height': H, 'surveyYear': 1938, 'years': a.MAIN_YEARS,
    'areas': [{'grade': r.grade, 'label': r.label, 'd': path(r.geometry)} for r in holc.itertuples()],
    'tracts': [{'d': d, 'poverty': None if r.poverty_rate != r.poverty_rate else round(r.poverty_rate, 3),
                'black': None if r.pct_black != r.pct_black else round(r.pct_black, 3)}
               for r in bos.itertuples() if (d := path(r.geometry))],
    'shootings': [[round((p.x-x0)*k, 1), round((y1-p.y)*k, 1), int(y), g] for p, y, g in zip(pts.geometry, pts['year'], grades)],
    'population': {g: round(v) for g, v in pop.items()},
}
dest = Path(__file__).resolve().parent.parent / 'public/data/map_boston.json'
dest.write_text(json.dumps(out, separators=(',', ':')))
n = {g: int((grades == g).sum()) for g in pop}
print(dest.stat().st_size, W, H, len(out['shootings']), n)
