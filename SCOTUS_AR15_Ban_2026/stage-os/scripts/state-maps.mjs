// State maps for the Connecticut and New Hampshire line: node scripts/state-maps.mjs
// Shapes: us-atlas 3.0.1 (U.S. Census Bureau). Numbers: ../Paper/data/gun_laws_new_england/states.csv.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {homedir} from 'node:os';
import {join} from 'node:path';
const need = createRequire(join(process.env.SCRIPTCAST_ROOT ?? join(homedir(), 'Dev/Tools/scriptCast'), 'package.json'));
const {geoEqualEarth, geoPath} = need('d3-geo');
const topojson = need('topojson-client');
const us = JSON.parse(fs.readFileSync('scripts/data/counties-10m.json'));
const rows = fs.readFileSync('../../Paper/data/gun_laws_new_england/states.csv', 'utf8').trim().split('\n').map((l) => l.split(','));
const col = (name) => rows[0].indexOf(name);
const num = (v) => (v === '' ? null : Number(v));
const data = Object.fromEntries(rows.slice(1).map((r) => [r[col('state_fips')], {
  name: r[0],
  rate2024: num(r[col('fa_homicide_rate_2024')]),
  homicide: num(r[col('fa_homicide_rate_2020_2024_pooled')]) ?? num(r[col('fa_homicide_rate_2024')]),
  poverty: num(r[col('poverty_rate_saipe_2024')]),
  laws: num(r[col('giffords_law_strength_rank')]),
  grade: r[col('giffords_grade')],
}]));
const all = topojson.feature(us, us.objects.states).features.filter((f) => data[f.id]);
const draw = (features, W, H, rotate) => {
  const projection = geoEqualEarth().rotate([rotate, 0]).fitExtent([[6, 6], [W - 6, H - 6]], {type: 'FeatureCollection', features});
  const path = geoPath(projection).digits(1);
  return {width: W, height: H, states: features.map((f) => ({f, d: path(f), at: path.centroid(f).map(Math.round)}))};
};
// Fifths, lowest to highest. Laws rank 1 is the strictest, so a high rank means weak laws.
const fifth = (key) => {
  const sorted = Object.values(data).map((d) => d[key]).filter((v) => v !== null).sort((a, b) => a - b);
  return (v) => (v === null ? null : Math.min(4, Math.floor((sorted.filter((x) => x < v).length / sorted.length) * 5)));
};
const scale = {homicide: fifth('homicide'), poverty: fifth('poverty'), laws: fifth('laws')};
const ne = draw(all.filter((f) => ['09', '23', '25', '33', '44', '50'].includes(f.id)), 620, 560, 71);
const lower = draw(all.filter((f) => !['02', '15'].includes(f.id)), 520, 332, 96);
const out = {
  newEngland: {...ne, states: ne.states.map(({f, d, at}) => ({d, at, name: data[f.id].name, rate: data[f.id].rate2024, grade: data[f.id].grade}))},
  usa: {...lower, states: lower.states.map(({f, d}) => ({d, name: data[f.id].name, ...Object.fromEntries(Object.entries(scale).map(([k, s]) => [k, s(data[f.id][k])]))}))},
};
fs.writeFileSync('src/stateMaps.json', JSON.stringify(out));
console.log(out.newEngland.states.map((s) => [s.name, s.rate, s.grade, s.at].join(' ')), out.usa.states.length);
