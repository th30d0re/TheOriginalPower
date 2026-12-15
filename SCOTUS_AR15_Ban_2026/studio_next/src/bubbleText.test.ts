import {describe, expect, it} from 'vitest';
import {phraseRangesToChar} from './flaggedCharRanges';
import {phraseRangesForText, type FlaggedPhrase} from './flaggedPhrases';

describe('flagged cheap path', () => {
  const phrases: FlaggedPhrase[] = [
    {id: 'x', pattern: 'unusually dangerous', label: 'L', why: 'W', ref: 'R'},
  ];
  it('maps phrase to char span', () => {
    const text = 'They are unusually dangerous weapons.';
    const ranges = phraseRangesForText(text, phrases);
    const chars = phraseRangesToChar(text, ranges);
    expect(chars[0].start).toBeGreaterThanOrEqual(0);
    expect(text.slice(chars[0].start, chars[0].end).toLowerCase()).toContain('unusually dangerous');
  });
});