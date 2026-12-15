"""City maps for the Maps app, plus the same poverty and race test for every city.

Run after map_boston.py, with TheOriginalPower/.venv/bin/python3. Real records only: Paper/data/spatial/cities/fetch_log.json.
"""
import json, warnings
from pathlib import Path
import geopandas as gpd, numpy as np, pandas as pd, statsmodels.formula.api as smf
from shapely.geometry import box
warnings.filterwarnings('ignore')
BOOK = Path(__file__).resolve().parents[3]; SP = BOOK / 'Paper/data/spatial'; D = SP / 'cities'
OUT = Path(__file__).resolve().parent.parent / 'public/data'
HOLC = gpd.read_file(SP / '_holc_national_cache.geojson')
HOLC['grade'] = HOLC['grade'].str.strip().where(lambda s: s.isin(list('ABCD')), 'ungraded')

def acs(county):
    rows = []
    for k, v in json.load(open(D / f'acs_{county}.json'))['data'].items():
        e = lambda t, c: v[t]['estimate'][t + c] or 0
        n, pov = e('B01003', '001'), e('B17001', '001')
        rows.append((k.split('US')[1], n, e('B17001', '002') / pov if pov else np.nan, e('B02001', '003') / n if n else np.nan))
    return pd.DataFrame(rows, columns=['GEOID', 'population', 'poverty', 'black'])

def points(df, lon, lat, date):
    df = df.dropna(subset=[lon, lat])
    return gpd.GeoDataFrame({'year': pd.to_datetime(df[date]).dt.year}, geometry=gpd.points_from_xy(df[lon], df[lat]), crs=4326)

def chicago_city(geoid):  # Cook County also holds the suburbs
    t = gpd.read_file(D / 'tl_2020_17_tract.zip').to_crs(26916); ca = gpd.read_file(D / 'chicago_areas.geojson').to_crs(26916)
    return geoid.isin(t[t.geometry.representative_point().within(ca.union_all())].GEOID)

phl = pd.read_csv(D / 'philadelphia.csv'); ball = json.load(open(D / 'baltimore.json'))
bal = pd.DataFrame([x['attributes'] for x in ball]); bal['when'] = pd.to_datetime(bal['CrimeDateTime'], unit='ms')
CITIES = {
    'chicago': dict(city='Chicago', state='IL', holc=['Chicago'], counties=['17031'], tiger='17', crs=26916, years=range(2019, 2026), unit='people shot',
                    pts=points(pd.read_csv(D / 'chicago.csv'), 'longitude', 'latitude', 'date'), source=['Chicago Police', 'https://data.cityofchicago.org/d/gumc-mgzr']),
    'new_york': dict(city='New York', state='NY', holc=['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'], counties=['36061', '36047', '36081', '36005', '36085'], tiger=None, crs=26918,
                     years=range(2019, 2025), unit='people shot', pts=points(pd.read_csv(D / 'new_york.csv', low_memory=False), 'longitude', 'latitude', 'occur_date'), source=['NYPD', 'https://data.cityofnewyork.us/d/833y-fsy8']),
    'philadelphia': dict(city='Philadelphia', state='PA', holc=['Philadelphia'], counties=['42101'], tiger='42', crs=26918, years=range(2019, 2026), unit='people shot',
                         pts=points(phl[phl.officer_involved != 'Y'], 'lon', 'lat', 'date_'), source=['Philadelphia Police', 'https://opendataphilly.org/datasets/shooting-victims/']),
    'baltimore': dict(city='Baltimore', state='MD', holc=['Baltimore'], counties=['24510'], tiger='24', crs=26985, years=range(2019, 2023), unit='people shot who survived',
                      pts=points(bal, 'Longitude', 'Latitude', 'when'), source=['Baltimore Police', 'https://data.baltimorecity.gov/']),
}

def model(h, pts):
    """How many times more shootings in C and D areas: alone, at equal poverty, and at equal poverty and race."""
    j = gpd.sjoin(pts, h[['GEOID', 'geometry']], predicate='within'); n = j[~j.index.duplicated()].groupby('GEOID').size()
    d = pd.DataFrame({'GEOID': h.GEOID, 'area': h.geometry.area, 'people': h.pct_tract * h.population, 'poverty': h.poverty, 'black': h.black})
    d['cd'] = d['area'] * h.grade.isin(['C', 'D'])
    g = d.groupby('GEOID'); t = g[['area', 'people', 'cd']].sum().join(g[['poverty', 'black']].first()); t['cd'] /= t['area']
    t['n'] = n; t['n'] = t['n'].fillna(0); t = t[t.people > 200].dropna()
    out = {}
    for name, f in (('alone', 'n~cd'), ('poverty', 'n~cd+poverty'), ('race', 'n~cd+poverty+black')):
        m = smf.negativebinomial(f, data=t, offset=np.log(t.people)).fit(disp=0, maxiter=300)
        assert m.mle_retvals['converged'], name
        lo, hi = np.exp(m.conf_int().loc['cd']); out[name] = [round(float(x), 2) for x in (np.exp(m.params['cd']), lo, hi)]
    return out

for id, c in CITIES.items():
    pop = pd.concat(map(acs, c['counties']))
    if id == 'chicago': pop = pop[chicago_city(pop.GEOID)]
    h = HOLC[HOLC.city.isin(c['holc']) & (HOLC.state == c['state'])].merge(pop, on='GEOID').to_crs(c['crs'])
    h['geometry'] = h.geometry.buffer(0)
    pts = c['pts'][c['pts'].year.isin(c['years'])].to_crs(c['crs']).reset_index(drop=True)
    if c['tiger']:
        t = gpd.read_file(D / f"tl_2020_{c['tiger']}_tract.zip"); t = t[t.ALAND > 0].merge(pop, on='GEOID').to_crs(c['crs'])
    else:
        t = h[['GEOID', 'poverty', 'black', 'geometry']].dissolve('GEOID').reset_index()
    x0, y0, x1, y1 = t.total_bounds; pad = (x1 - x0) * .02; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad
    W = 1000; k = W / (x1 - x0); H = round((y1 - y0) * k); tol = .6 / k
    def path(g):
        g = g.simplify(tol)
        polys = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 4 * tol * tol]
        return ''.join('M' + 'L'.join(f'{(x-x0)*k:.1f} {(y1-y)*k:.1f}' for x, y in r.coords[:-1]) + 'Z' for p in polys for r in [p.exterior, *p.interiors])
    areas = h.dissolve(['area_id']).reset_index()
    areas['geometry'] = areas.geometry.buffer(8).buffer(-8)   # close the seams left by the tract split
    j = gpd.sjoin(pts, h[['grade', 'geometry']], predicate='within', how='left'); j = j[~j.index.duplicated()]
    people = (h.pct_tract * h.population).groupby(h.grade).sum()
    num = lambda v: None if v != v else round(float(v), 3)
    out = dict(city=c['city'], width=W, height=H, survey='1935–40', years=list(c['years']), unit=c['unit'], source=c['source'],
        areas=[{'grade': r.grade, 'label': f'{r.label}', 'd': d} for r in areas.itertuples() if (d := path(r.geometry))],
        tracts=[{'d': d, 'poverty': num(r.poverty), 'black': num(r.black)} for r in t.itertuples() if (d := path(r.geometry))],
        shootings=[[round((p.x-x0)*k, 1), round((y1-p.y)*k, 1), int(y), g if g == g else 'unmapped'] for p, y, g in zip(pts.geometry, pts.year, j.grade)],
        population={g: round(v) for g, v in people.items()}, model=model(h, pts))
    if id == 'chicago':  # children's blood lead tests, 1999 to 2003, under the shootings 22 years later
        ca = gpd.read_file(D / 'chicago_areas.geojson').to_crs(c['crs']); ca['n'] = ca['area_numbe'].astype(int)
        lead = pd.read_csv(D / 'chicago_lead.csv').set_index('community_area_number'); yrs = range(1999, 2004)
        total = lambda col: sum(lead[f'{col}_{y}'] for y in yrs)
        ca['lead'] = ca['n'].map(total('elevated_blood_lead_level_in') / total('screened_for_lead_in'))
        late = pts[pts.year.between(2021, 2025)]
        jl = gpd.sjoin(late, ca[['n', 'geometry']], predicate='within'); ca['shot'] = ca['n'].map(jl.groupby('n').size()).fillna(0)
        mid = t.assign(geometry=t.geometry.representative_point(), poor=t.poverty * t.population, bl=t.black * t.population)
        g = gpd.sjoin(mid, ca[['n', 'geometry']], predicate='within').groupby('n')[['population', 'poor', 'bl']].sum()
        ca = ca.join(g, on='n'); ca['poverty'] = ca.poor / ca.population; ca['black'] = ca.bl / ca.population; ca['ten'] = ca['lead'] * 10
        ca['third'] = pd.qcut(ca['lead'], 3, labels=False)
        groups = [{'label': ['Lowest lead', 'Middle', 'Highest lead'][k], 'lead': num(q.lead.mean()), 'count': int(q.shot.sum()), 'rate': round(q.shot.sum() / q.population.sum() / 5 * 1e4, 2)} for k, q in ca.groupby('third')]
        fit = {}
        for name, f in (('alone', 'shot~ten'), ('poverty', 'shot~ten+poverty'), ('race', 'shot~ten+poverty+black')):
            m = smf.negativebinomial(f, data=ca, offset=np.log(ca.population)).fit(disp=0, maxiter=300); assert m.mle_retvals['converged']
            lo, hi = np.exp(m.conf_int().loc['ten']); fit[name] = [round(float(x), 2) for x in (np.exp(m.params['ten']), lo, hi)]
        hp = gpd.sjoin(h.assign(geometry=h.geometry.representative_point(), people=h.pct_tract * h.population), ca[['n', 'geometry']], predicate='within')
        ca['redlined'] = ca['n'].map(hp[hp.grade.isin(['C', 'D'])].groupby('n').people.sum().reindex(ca.n, fill_value=0) / hp.groupby('n').people.sum())
        (OUT / 'fits_chicago.json').write_text(json.dumps([{'name': r.community.title(), 'lead': num(r.lead), 'poverty': num(r.poverty), 'redlined': num(r.redlined), 'black': num(r.black), 'rate': round(r.shot / r.population / 5 * 1e4, 1)} for r in ca.itertuples()]))
        out['lead'] = {'tested': [1999, 2003], 'years': [2021, 2022, 2023, 2024, 2025], 'groups': groups, 'model': fit,
                       'areas': [{'name': r.community.title(), 'lead': num(r.lead), 'd': path(r.geometry)} for r in ca.itertuples()]}
        print('lead', groups, fit, 'rank r', round(ca.lead.corr(ca.shot / ca.population, method='spearman'), 2), 'people', int(ca.population.sum()))
    f = OUT / f'map_{id}.json'; f.write_text(json.dumps(out, separators=(',', ':'), allow_nan=False))
    print(id, f.stat().st_size // 1000, 'KB', W, H, 'people', int(pop.population.sum()), 'shot', len(pts), pd.Series(j.grade.fillna('unmapped')).value_counts().to_dict(), out['population'], out['model'], flush=True)

b = json.loads((OUT / 'map_boston.json').read_text())
raw = pd.read_csv(SP / 'boston/acs_2024_5yr_25025.csv', dtype={'GEOID': str})[['GEOID', 'population', 'poverty_rate', 'pct_black']].rename(columns={'poverty_rate': 'poverty', 'pct_black': 'black'})
h = HOLC[(HOLC.city == 'Boston') & (HOLC.state == 'MA')].merge(raw, on='GEOID').to_crs(26986)
import sys; sys.path.insert(0, str(BOOK / 'Paper/scripts')); import boston_holc_shootings_analysis as a
p = a.load_shootings(); p = p[p.primary & p.year.isin(a.MAIN_YEARS)]
b.update(survey='1938', unit='shootings with a victim', source=['Boston Police', 'https://data.boston.gov/dataset/crime-incident-reports-august-2015-to-date-source-new-system'], model=model(h, p)); b.pop('surveyYear', None)
(OUT / 'map_boston.json').write_text(json.dumps(b, separators=(',', ':'))); print('boston', b['model'])
