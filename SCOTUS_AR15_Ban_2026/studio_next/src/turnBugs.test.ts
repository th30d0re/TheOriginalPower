import {describe, expect, it} from 'vitest';
import {turnBugMap} from './turnBugs';

const turns = [
  {speaker: 'kagan', start: 0, end: 10},
  {speaker: 'patterson', start: 10, end: 20},
  {speaker: 'kagan', start: 20, end: 30},
  {speaker: 'patterson', start: 30, end: 40},
];

describe('turnBugMap', () => {
  it('marks the last turn of each named speaker before the hit', () => {
    const m = turnBugMap(turns, [{at: 35, bugs: ['BUG-01'], speakers: ['kagan', 'patterson']}]);
    expect([...m.keys()].sort()).toEqual([2, 3]);
    expect(m.get(2)).toEqual(['BUG-01']);
  });
  it('merges bugs without repeats and skips far turns', () => {
    const m = turnBugMap(turns, [
      {at: 41, bugs: ['BUG-01'], speakers: ['patterson']},
      {at: 42, bugs: ['BUG-01', 'BUG-05'], speakers: ['patterson']},
      {at: 500, bugs: ['BUG-09'], speakers: ['kagan']},
    ]);
    expect(m.get(3)).toEqual(['BUG-01', 'BUG-05']);
    expect(m.size).toBe(1);
  });
});
