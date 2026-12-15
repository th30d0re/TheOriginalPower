import {readFileSync} from 'node:fs';
import {expect, it} from 'vitest';
import {finding, shootingRates, type CityMap} from './Maps';

it('matches the published Boston rates (Paper/data/spatial/boston/RESULTS.md)', () => {
  const map = JSON.parse(readFileSync('public/data/map_boston.json', 'utf8')) as CityMap;
  expect(map.shootings).toHaveLength(1197);
  expect(shootingRates(map, null).map((r) => r.rate.toFixed(2))).toEqual(['0.43', '3.12', '3.13']);
});

it('reports a gap only when the range stays above one', () => {
  const map = JSON.parse(readFileSync('public/data/map_chicago.json', 'utf8')) as CityMap;
  expect(finding(map)).toContain('C and D areas have 1.4 times the shootings');
  expect(finding(map)).toContain('no clear difference');
});

it('puts the lead tests 22 years before the shootings', () => {
  const {lead} = JSON.parse(readFileSync('public/data/map_chicago.json', 'utf8')) as CityMap;
  expect(lead!.years[0] - lead!.tested[0]).toBe(22);
  expect(lead!.years[4] - lead!.tested[1]).toBe(22);
  expect(lead!.areas).toHaveLength(77);
  expect(lead!.model.race[1]).toBeGreaterThan(1);
});
