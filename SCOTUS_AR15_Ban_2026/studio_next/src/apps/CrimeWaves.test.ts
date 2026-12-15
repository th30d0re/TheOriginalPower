import {readFileSync} from 'node:fs';
import {expect, it} from 'vitest';
import {ticks, type CrimeChart} from './CrimeWaves';

const charts = JSON.parse(readFileSync('public/data/crime.json', 'utf8')) as CrimeChart[];
const value = (id: string, name: string, year: number) =>
  charts.find((c) => c.id === id)!.series.find((s) => s.name === name)!.points.find((p) => p[0] === year)![1];

it('keeps the official figures', () => {
  expect(charts.find((c) => c.id === 'waves')!.series[0].points.find((p) => p[0] === 1933)![2]).toBe('9.7');
  // The state fits match Paper/data/gun_laws_new_england/RESULTS.md.
  expect(charts.find((c) => c.id === 'fits')!.panels!.slice(3, 5).map((p) => p.r)).toEqual([0.72, 0.29]);
  expect(value('partners', 'Black women', 1993)).toBe(3.11);
  expect(value('relationship', 'Boyfriend or girlfriend', 1993)).toBe(0.35);
  expect(value('weapon', 'With a gun', 1976)).toBe(0.99);
});

it('shifts the 1970 lead peak area to the early 1990s', () => {
  expect(value('lead', 'Lead, 22 years earlier', 1992)).toBe(100);
  expect(value('lead', 'Violent crime rate', 1991)).toBe(100);
});

it('uses round ticks that cover the data', () => {
  expect(ticks(10.7)).toEqual([0, 2.5, 5, 7.5, 10, 12.5]);
});
