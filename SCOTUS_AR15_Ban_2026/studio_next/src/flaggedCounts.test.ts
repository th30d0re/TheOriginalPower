import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseFlagged, phraseRangesForText} from './flaggedPhrases';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const turns = JSON.parse(readFileSync(join(root, 'public/data/turns.json'), 'utf-8')) as {text: string}[];
const flagged = parseFlagged(JSON.parse(readFileSync(join(root, 'public/data/flagged_phrases.json'), 'utf-8')))!;

function countPhrase(patternId: string): number {
  const ph = flagged.phrases.find((p) => p.id === patternId)!;
  let n = 0;
  for (const t of turns) {
    n += phraseRangesForText(t.text, [ph]).length;
  }
  return n;
}

describe('flagged phrase counts in hearing transcript', () => {
  it('matches expected totals', () => {
    expect(countPhrase('unusually_dangerous')).toBe(23);
    expect(countPhrase('dangerous_or_unusual')).toBe(5);
    expect(countPhrase('assault_weapon')).toBe(4);
    expect(countPhrase('high_capacity')).toBe(1);
    expect(countPhrase('identical_m16')).toBe(1);
  });
});