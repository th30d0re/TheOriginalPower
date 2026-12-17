// Draws the United States in the Equal Earth projection: node scripts/us-map.mjs
// Shapes: us-atlas 3.0.1 counties-10m.json (U.S. Census Bureau boundaries).
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {homedir} from 'node:os';
import {join} from 'node:path';
const need = createRequire(join(process.env.SCRIPTCAST_ROOT ?? join(homedir(), 'Dev/Tools/scriptCast'), 'package.json'));
const {geoEqualEarth, geoPath} = need('d3-geo');
const topojson = need('topojson-client');
const read = (p) => JSON.parse(fs.readFileSync(p));
const W = 544, H = 346;
const us = read('scripts/data/counties-10m.json');
const usa = topojson.feature(us, us.objects.nation).features[0];
const lower48 = {...usa, geometry: {type: 'MultiPolygon', coordinates: usa.geometry.coordinates.filter(([ring]) =>
  ring.every(([x, y]) => x > -126 && x < -66 && y > 24 && y < 50))}};
const projection = geoEqualEarth().rotate([96, 0]).fitExtent([[6, 6], [W - 6, H - 6]], lower48);
const path = geoPath(projection).digits(2);
const places = {'Cook County': [-87.82, 41.84], Connecticut: [-72.73, 41.6], 'D.C.': [-77.02, 38.9]};
const ids = {'Cook County': ['counties', '17031'], Connecticut: ['states', '09'], 'D.C.': ['states', '11']};
const out = {width: W, height: H, land: path(lower48), states: '', places: {}};
// Alaska, Hawaii and the territories fall outside the frame.
const inFrame = (f) => !['02', '15', '60', '66', '69', '72', '78'].includes(f.id);
const states = {type: 'GeometryCollection', geometries: us.objects.states.geometries.filter(inFrame)};
out.states = path(topojson.mesh(us, states, (a, b) => a !== b));
for (const [name, at] of Object.entries(places)) {
  const [x, y] = projection(at).map((v) => +v.toFixed(1));
  const [layer, id] = ids[name];
  const shape = topojson.feature(us, us.objects[layer]).features.find((f) => f.id === id);
  out.places[name] = {x, y, shape: path(shape)};
}
// Every state, so the map can move to any one he names.
out.all = Object.fromEntries(topojson.feature(us, states).features.map((f) => {
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  return [f.properties.name, {x: +((x0 + x1) / 2).toFixed(1), y: +((y0 + y1) / 2).toFixed(1), w: +Math.max(x1 - x0, (y1 - y0) * W / H).toFixed(1), shape: geoPath(projection).digits(1)(f)}];
}));
fs.writeFileSync('src/usMap.json', JSON.stringify(out));
console.log(out.land.length, out.states.length, JSON.stringify(out.places).slice(0, 200));
