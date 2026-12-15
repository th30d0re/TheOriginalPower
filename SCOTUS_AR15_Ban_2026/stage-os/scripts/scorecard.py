"""Turns the 91-row table in research/analogue_table.md into tiles for the stage: python3 scripts/scorecard.py"""
import json, re
rows = []
for line in open('../research/analogue_table.md'):
    c = [x.strip() for x in line.strip().strip('|').split('|')]
    if re.match(r'^[A-Z]\d+$', c[0]):
        year = re.match(r'\d{4}', c[2])
        rows.append({'id': c[0], 'year': int(year[0]) if year else (0 if c[0] == 'C10' else 1790),
                     'possession': 'POSSESS' in c[5] or 'KEEPING' in c[5],
                     'window': c[9] in ('1791', '1868') and c[9], 'neutral': c[7].startswith('No')})
rows.sort(key=lambda r: r['year'])
count = lambda f: sum(bool(f(r)) for r in rows)
got = (len(rows), count(lambda r: r['possession']), count(lambda r: r['window']), count(lambda r: r['neutral']),
       count(lambda r: r['possession'] and r['window'] and r['neutral']))
assert got == (91, 45, 33, 85, 4), got  # the numbers spoken in the episode
json.dump(rows, open('src/scorecard.json', 'w'))
print(got)
