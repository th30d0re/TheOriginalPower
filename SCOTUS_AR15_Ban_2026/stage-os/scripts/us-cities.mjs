// The city picker in the studio's Maps app: node scripts/us-cities.mjs (same shapes and projection as us-map.mjs)
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {homedir} from 'node:os';
import {join} from 'node:path';
const need = createRequire(join(process.env.SCRIPTCAST_ROOT ?? join(homedir(), 'Dev/Tools/scriptCast'), 'package.json'));
const {geoEqualEarth, geoPath} = need('d3-geo');
const topojson = need('topojson-client');
const us = JSON.parse(fs.readFileSync('scripts/data/counties-10m.json'));
const W = 1000, H = 636;
const nation = topojson.feature(us, us.objects.nation).features[0];
const lower48 = {...nation, geometry: {type: 'MultiPolygon', coordinates: nation.geometry.coordinates.filter(([ring]) =>
  ring.every(([x, y]) => x > -126 && x < -66 && y > 24 && y < 50))}};
const projection = geoEqualEarth().rotate([96, 0]).fitExtent([[6, 6], [W - 6, H - 6]], lower48);
const path = geoPath(projection).digits(1);
const CITIES = {
  chicago: [[-87.82, 41.84], ['17031']], boston: [[-71.06, 42.34], ['25025']], new_york: [[-73.94, 40.7], ['36005', '36047', '36061', '36081', '36085']],
  philadelphia: [[-75.13, 40.0], ['42101']], baltimore: [[-76.61, 39.3], ['24510']],
};
const inFrame = us.objects.states.geometries.filter((g) => !['02', '15', '60', '66', '69', '72', '78'].includes(g.id));
const out = {width: W, height: H, land: path(lower48), states: path(topojson.mesh(us, {type: 'GeometryCollection', geometries: inFrame}, (a, b) => a !== b)), cities: {}};
for (const [id, [at, counties]] of Object.entries(CITIES)) {
  const [x, y] = projection(at).map((v) => +v.toFixed(1));
  out.cities[id] = {x, y, d: path(topojson.merge(us, us.objects.counties.geometries.filter((g) => counties.includes(g.id))))};
}
fs.writeFileSync('../studio_next/src/apps/usCities.json', JSON.stringify(out));
console.log(Object.entries(out.cities).map(([k, v]) => [k, v.x, v.y, v.d.length]));
