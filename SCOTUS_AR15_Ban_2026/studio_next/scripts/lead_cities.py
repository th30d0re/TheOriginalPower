"""Chart data for the lead-in-more-cities lines: lead_cities.py -> stage-os/src/leadCities.json.
Reads ../Paper/data/lead_gun_cities/units.csv (official downloads; see its DATA_LOG.md)."""
import csv, json, math, statistics as st
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]
SRC = HERE.parents[1] / 'Paper/data/lead_gun_cities/units.csv'
rows = {}
for x in csv.DictReader(open(SRC)):
    try: rows.setdefault(x['place'], []).append((float(x['lead']), float(x['poverty']), float(x['violence_rate'])))
    except ValueError: pass
def r(a, b):
    ma, mb = st.mean(a), st.mean(b)
    return sum((p - ma) * (q - mb) for p, q in zip(a, b)) / math.sqrt(sum((p - ma) ** 2 for p in a) * sum((q - mb) ** 2 for q in b))
# label on screen, place key in units.csv, lead years, violence years
PLACES = [('Chicago', 'Chicago', (1999, 2003), (2021, 2025)), ('Milwaukee', 'Milwaukee', (2018, 2021), (2018, 2021)),
          ('Philadelphia', 'Philadelphia', (2013, 2015), (2019, 2025)), ('Minneapolis', 'Minneapolis', (2020, 2024), (2020, 2024)),
          ('New York City', 'New York City', (2011, 2015), (2019, 2025)), ('Detroit', 'Detroit', (2017, 2017), (2014, 2016)),
          ('US states', 'United States, states', (2019, 2021), (2019, 2021)), ('US counties', 'United States, counties', (2019, 2020), (2019, 2020))]
out = []
for label, key, ly, vy in PLACES:
    v = rows[key]; L, P, V = zip(*v)
    rl, rp, rlp = r(L, V), r(P, V), r(L, P)
    both = (rl ** 2 + rp ** 2 - 2 * rl * rp * rlp) / (1 - rlp ** 2)
    out.append(dict(place=label, n=len(v), rLead=round(rl, 2), rPoverty=round(rp, 2), leadAlone=round(rl ** 2, 2),
                    povertyAlone=round(rp ** 2, 2), both=round(both, 2), leadYears=ly, violenceYears=vy))
(HERE.parent / 'stage-os/src/leadCities.json').write_text(json.dumps(out, indent=1))
for o in out: print(o)
