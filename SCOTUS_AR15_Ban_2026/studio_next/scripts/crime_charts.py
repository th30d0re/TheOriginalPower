"""Data for the Crime waves app: official tables saved in research/crime_tables. Redraws the crime and IPV graphs of The Original Power."""
import csv, html, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parents[1]; T = HERE.parent / 'research/crime_tables'

def table(name):
    """Rows that start with a year, as numbers, in page order."""
    out = []
    for tr in re.findall(r'(?is)<tr.*?(?=<tr|</table)', (T / name).read_text(errors='replace')):
        c = [' '.join(html.unescape(re.sub(r'<[^>]+>', '', x)).split()) for x in re.findall(r'(?is)<t[dh][^>]*>(.*?)(?=<t[dh]|</tr|$)', tr)]
        c = [x for x in c if x]
        if c and re.fullmatch(r'(19|20)\d\d', c[0]): out.append([int(c[0])] + [float(x.replace(',', '')) for x in c[1:] if re.fullmatch(r'[\d.,]+', x)])
    return out

col = lambda rows, i: [[r[0], r[i]] for r in rows]
fbi = [r for r in table('fbi_1960_2019.htm')]
fbi_rates = fbi[len(fbi) // 2:]   # the page lists counts, then rates
owid = list(csv.DictReader(open(T / 'owid_types.csv')))
later = [[int(r['year']), round(float(r['violent_crime_per_100k']), 1), round(float(r['homicide_per_100k']), 1)] for r in owid if int(r['year']) > 2019]
violent = col(fbi_rates, 3) + [[y, v] for y, v, _ in later]
murder = col(fbi_rates, 5) + [[y, h] for y, _, h in later]
vital = col(table('hmrttab.htm'), 1)
lead = [[int(r[0]), int(r[1])] for r in csv.reader(l for l in open(T / 'gasoline_lead.csv') if l[0].isdigit())]
LAG = 22
shifted = [[y + LAG, t] for y, t in lead]
of_peak = lambda s: (lambda top: [[y, round(v / top * 100, 1)] for y, v in s])(max(v for _, v in s))
race = table('intgendertab.htm'); rel = table('intreltab.htm'); gun = table('intweaptab.htm'); age = table('varstab.htm')[:30]
assert len(race) == len(rel) == len(gun) == len(age) == 30 and len(fbi_rates) == 60 and vital[0] == [1900, 1.2]

# Census counts for four years, with a straight line between them, turn killings into rates.
P = [{k: float(v) for k, v in q.items()} for q in csv.DictReader(l for l in open(T / 'population.csv') if l[0] != '#')]
def rate(series, who):
    out = []
    for y, v in series:
        a, b = next((a, b) for a, b in zip(P, P[1:]) if a['year'] <= y <= b['year'])
        out.append([y, round(v / (a[who] + (b[who] - a[who]) * (y - a['year']) / (b['year'] - a['year'])) * 1e5, 2)])
    return out

def r(a, b):
    b = dict(b); p = [(v, b[y]) for y, v in a if y in b]; n = len(p); mx = sum(x for x, _ in p) / n; my = sum(y for _, y in p) / n
    return sum((x - mx) * (y - my) for x, y in p) / (sum((x - mx) ** 2 for x, _ in p) * sum((y - my) ** 2 for _, y in p)) ** .5

BLUE, GOLD, PURPLE, RED = '#2f9fc9', '#bd8010', '#8f7ae6', '#e05566'
BJS = ['Bureau of Justice Statistics', 'https://bjs.ojp.gov/content/pub/pdf/htius.pdf']
CENSUS = ['Census', 'https://www.census.gov/data/tables/time-series/demo/popest/pre-1980-national.html']
FBI = ['FBI', 'https://www.disastercenter.com/crime/uscrime.htm']; LEAD = ['Bureau of Mines', 'https://doi.org/10.3133/ds140']
def panel(title, x, y, rows):
    a = [(p, q, n) for p, q, n in rows if p is not None and q is not None]; n = len(a)
    mx = sum(p for p, _, _ in a) / n; my = sum(q for _, q, _ in a) / n
    sxy = sum((p - mx) * (q - my) for p, q, _ in a); sxx = sum((p - mx) ** 2 for p, _, _ in a); syy = sum((q - my) ** 2 for _, q, _ in a)
    return dict(title=title, x=x, y=y, r=round(sxy / (sxx * syy) ** .5, 2), slope=sxy / sxx, start=my - sxy / sxx * mx, points=[list(q) for q in a])

area = json.loads((HERE / 'public/data/fits_chicago.json').read_text())
states = list(csv.DictReader(open(HERE.parents[1] / 'Paper/data/gun_laws_new_england/states.csv')))
f = lambda v: float(v) if v else None
homicide = lambda s: f(s['fa_homicide_rate_2020_2024_pooled']) or f(s['fa_homicide_rate_2024'])
law = lambda s: f(s['giffords_law_strength_rank'])
chi = lambda k: [(round(a[k] * 100, 1), a['rate'], a['name']) for a in area]
fits = dict(id='fits', tab='What fits best', title='What tracks gun violence best?', unit='R is 1 for a perfect fit, 0 for none', series=[], bands=[], panels=[
    panel('Chicago: child lead', '% of children with high lead', 'shootings', chi('lead')),
    panel('Chicago: poverty', '% poor', 'shootings', chi('poverty')),
    panel('Chicago: redlining', '% of people in C and D areas', 'shootings', chi('redlined')),
    panel('States: poverty', '% poor', 'gun homicides', [(f(s['poverty_rate_saipe_2020_2024_mean']), homicide(s), s['state']) for s in states]),
    panel('States: gun laws', 'stricter laws to weaker laws', 'gun homicides', [(law(s), homicide(s), s['state']) for s in states])],
    note="Lead and poverty together explain 85 percent of the difference between Chicago's neighborhoods, which all live under the same gun laws. Redlining counts areas graded C or D. Most of Chicago was graded C or D, so it separates few neighborhoods. Weaker gun laws have only a weak link to gun homicide, and it disappears once poverty is counted.",
    sources=[['Chicago', 'https://data.cityofchicago.org/d/gumc-mgzr'], ['CDC', 'https://data.cdc.gov/resource/fpsi-y8tj'], ['Giffords', 'https://giffords.org/lawcenter/resources/scorecard/'], ['Census', 'https://www.census.gov/programs-surveys/saipe.html']])
print('fits', [(q['title'], q['r'], len(q['points'])) for q in fits['panels']])

black_women = rate(col(race, 4), 'black_female')
charts = [
 dict(id='waves', tab='Two waves', title='Homicide rose twice, and fell twice', unit='percent of each peak', series=[
   dict(name='Killed per 100,000 (death records)', color=BLUE, points=[[y, round(v / 10.7 * 100, 1), str(v)] for y, v in vital]),
   dict(name='Killed per 100,000 (FBI)', color=PURPLE, points=[[y, round(v / 10.7 * 100, 1), str(v)] for y, v in murder]),
   dict(name='Gasoline lead, 22 years earlier', color=GOLD, points=[[y, p, f'{t:,} tons'] for (y, t), (_, p) in zip(shifted, of_peak(shifted))])],
   bands=[[1920, 1933, 'Prohibition'], [1984, 1993, 'Crack era'], [1994, 2004, 'Federal rifle ban']],
   note='The last big peak came in 1991, three years before the federal rifle ban began. Gasoline lead follows the second wave. Yearly records of lead paint are too patchy to draw for the first. Early death records covered only some states, so part of the rise before 1933 comes from adding states.', sources=[BJS, FBI, LEAD]),
 fits,
 dict(id='levitt', tab='Why it fell', title='What made homicide fall 43 percent?', unit='points of the 43, 1991 to 2001', series=[], bands=[],
   bars=[['Gun control laws', 0], ['Concealed carry laws', 0], ['More prison', 12], ['Legal abortion', 10], ['The end of crack', 6], ['More police', 5.5]],
   note='Economist Steven Levitt, 2004, Table 5. He also gave 1.5 points to the death penalty and 1 to better policing. He rated his gun control estimate medium certainty. He did not study lead here.', sources=[['Levitt', 'https://doi.org/10.1257/089533004773563485']]),
 dict(id='lead', tab='Lead and crime', title='Violent crime follows gasoline lead by 22 years', unit='percent of each peak', series=[
   dict(name='Lead, 22 years earlier', color=GOLD, points=of_peak(shifted)), dict(name='Violent crime rate', color=RED, points=of_peak(violent))], bands=[],
   note='Lead in gasoline peaked in 1970. Violent crime peaked in 1991. Two lines that move together do not prove a cause. A 2022 review of 24 studies credits lead with 7 to 28 percent of the fall in homicide.', sources=[LEAD, FBI]),
 dict(id='youth', tab='Young Black men', title='The second wave fell on young Black men', unit='killed per 100,000 Black males', series=[
   dict(name='Ages 18 to 24', color=RED, points=col(age, 5)), dict(name='Ages 14 to 17', color=GOLD, points=col(age, 4)), dict(name='25 and older', color=BLUE, points=col(age, 6))],
   bands=[[1984, 1993, 'Crack era']], note='These are people killed. From 1984 to 1993 the rate rose for ages 14 to 24 and barely moved for older men.', sources=[BJS]),
 dict(id='partners', tab='Partner killings', title='Killed by a partner, by race and sex', unit='per 100,000, each group', series=[
   dict(name='White women', color=BLUE, points=rate(col(race, 2), 'white_female')), dict(name='Black women', color=RED, points=black_women), dict(name='Black men', color=GOLD, points=rate(col(race, 3), 'black_male')), dict(name='White men', color=PURPLE, points=rate(col(race, 1), 'white_male'))],
   bands=[], note='The rate for Black men fell 89 percent, white men 69, Black women 68, and white women 24.', sources=[BJS, CENSUS]),
 dict(id='relationship', tab='Married or dating', title='Spouse killings fell much more than dating killings', unit='per 100,000 people', series=[
   dict(name='Spouse or ex-spouse', color=BLUE, points=rate([[q[0], q[1] + q[2]] for q in rel], 'total')), dict(name='Boyfriend or girlfriend', color=RED, points=rate(col(rel, 3), 'total'))],
   bands=[], note='The rate of killings by a spouse or ex fell by 74 percent. Killings by a boyfriend or girlfriend fell by about a fifth.', sources=[BJS]),
 dict(id='weapon', tab='Gun or no gun', title='Women killed by a partner, by weapon', unit='per 100,000 women', series=[
   dict(name='With a gun', color=RED, points=rate(col(gun, 2), 'female')), dict(name='Without a gun', color=BLUE, points=rate(col(gun, 4), 'female'))],
   bands=[[1994, 2004, 'Federal rifle ban']], note='The table counts every kind of gun together. It cannot show how many were rifles. Federal law also began barring many domestic abusers from owning any gun in 1994 and 1996.', sources=[BJS]),
 dict(id='women-lead', tab='Black women and lead', title='Black women killed by a partner, and lead', unit='percent of each peak', series=[
   dict(name='Lead, 22 years earlier', color=GOLD, points=[q for q in of_peak(shifted) if 1976 <= q[0] <= 2005]), dict(name='Black women killed by a partner', color=RED, points=of_peak(black_women))],
   bands=[], note="Lead explains this one poorly, because the killings were highest in 1976. Two things do fit: they fell only 9 percent from 1986 to 1993 while Black men's fell 42, and then both lines dropped.", sources=[BJS, LEAD]),
]
(HERE / 'public/data/crime.json').write_text(json.dumps(charts, separators=(',', ':')))
(HERE.parent / 'stage-os/src/crimeCharts.json').write_text(json.dumps([{k: ([{'title': p['title'], 'r': p['r']} for p in v] if k == 'panels' else v) for k, v in c.items() if k in ('id', 'title', 'unit', 'series', 'bands', 'panels', 'bars')} for c in charts], separators=(',', ':')))
print('lead vs violent crime r', round(r(shifted, violent), 2), '| lead vs Black women r', round(r(shifted, black_women), 2), '| vital peaks', sorted(vital, key=lambda x: -x[1])[:4], '1933', dict(vital)[1933])
print('violent peak', max(violent, key=lambda x: x[1]), 'lead shifted peak', max(shifted, key=lambda x: x[1]), '| 14-17', dict(col(age, 4))[1984], dict(col(age, 4))[1993], '| 25+', dict(col(age, 6))[1984], dict(col(age, 6))[1993])
g = {q[0]: q for q in gun}; print('women gun', g[1976][2], g[1993][2], g[2005][2], 'no gun', g[1976][4], g[2005][4]); print('spouse', rel[0], rel[-1], 'bf peak', max(col(rel, 3), key=lambda x: x[1]), '| murder', murder[31], murder[-5:], '| vital before ban', [dict(vital)[y] for y in (1919, 1920, 1991, 1993, 1994, 2004)])
