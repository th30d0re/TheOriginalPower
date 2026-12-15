import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { lecternForIndex, safeDuration, speakingStats } from './data';
import type { Turn } from './types';

const turnsPath = path.resolve(import.meta.dirname, '../../studio/public/data/turns.json');
const turns = JSON.parse(readFileSync(turnsPath, 'utf8')) as Turn[];

describe('speaking time calculations', () => {
  it('matches the verified whole-argument minute totals', () => {
    const minutes = Object.fromEntries(speakingStats(turns, 'minutes').map((item) => [item.justice, Number(item.total.toFixed(1))]));
    expect(minutes).toEqual({
      jackson: 11.3,
      kagan: 9.6,
      sotomayor: 8.4,
      kavanaugh: 7.4,
      barrett: 6.8,
      alito: 6.8,
      gorsuch: 5.4,
      thomas: 3.1,
      roberts: 2.9,
    });
  });

  it('clamps zero and negative durations to zero', () => {
    expect(safeDuration({ speaker: 'jackson', start: 10, end: 10, page_line: '1:1', text: '' })).toBe(0);
    expect(safeDuration({ speaker: 'jackson', start: 11, end: 10, page_line: '1:1', text: '' })).toBe(0);
  });

  it('clips a turn at the playhead', () => {
    expect(safeDuration({ speaker: 'jackson', start: 10, end: 30, page_line: '1:1', text: '' }, 18)).toBe(8);
  });

  it('splits the lectern at the documented turn boundaries', () => {
    expect(lecternForIndex(0)).toBe('patterson');
    expect(lecternForIndex(300)).toBe('patterson');
    expect(lecternForIndex(301)).toBe('sauer');
    expect(lecternForIndex(451)).toBe('sauer');
    expect(lecternForIndex(452)).toBe('prelogar');
    expect(lecternForIndex(653)).toBe('prelogar');
    expect(lecternForIndex(654)).toBe('rebuttal');
    expect(lecternForIndex(655)).toBe('rebuttal');
  });

  it('counts only question turns for the questions measure', () => {
    const fixture: Turn[] = [
      { speaker: 'kagan', start: 0, end: 10, page_line: '1:1', text: 'Where does that leave the test?' },
      { speaker: 'kagan', start: 10, end: 20, page_line: '1:2', text: 'A statement with no question mark.' },
      { speaker: 'kagan', start: 20, end: 30, page_line: '1:3', text: 'Another question?' },
    ];
    const kagan = speakingStats(fixture, 'questions').find((item) => item.justice === 'kagan');
    expect(kagan?.total).toBe(2);
  });

  it('excludes turns that start at or after the playhead', () => {
    const fixture: Turn[] = [
      { speaker: 'kagan', start: 0, end: 10, page_line: '1:1', text: 'First?' },
      { speaker: 'kagan', start: 100, end: 110, page_line: '2:1', text: 'Later?' },
    ];
    const kagan = speakingStats(fixture, 'questions', 100).find((item) => item.justice === 'kagan');
    expect(kagan?.total).toBe(1);
  });
});
