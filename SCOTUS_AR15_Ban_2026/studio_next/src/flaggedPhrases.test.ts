import {describe, expect, it} from 'vitest';
import {phraseRangesForText} from './flaggedPhrases';

const phrases = [
  {id: 'a', pattern: 'unusually dangerous', label: 'L', why: 'W', ref: 'R'},
  {id: 'b', pattern: 'high[- ]capacity', label: 'L2', why: 'W2', ref: 'R2'},
];

describe('phraseRangesForText', () => {
  it('finds multi-word spans', () => {
    const ranges = phraseRangesForText('This is unusually dangerous talk', phrases);
    expect(ranges.length).toBe(1);
    expect(ranges[0].wordStart).toBe(2);
    expect(ranges[0].wordEnd).toBe(4);
  });
  it('handles hyphen pattern', () => {
    const ranges = phraseRangesForText('a high-capacity magazine', phrases);
    expect(ranges[0].wordStart).toBe(1);
  });
});