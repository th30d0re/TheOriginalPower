import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { JusticeTurn, LeaningLabel } from './types';

const dir = path.resolve(import.meta.dirname, '../../../analysis/leanings');

function readJson<T>(name: string): T {
  return JSON.parse(readFileSync(path.join(dir, name), 'utf8')) as T;
}

describe('leanings label files', () => {
  it('both model label files exist and align with justice_turns.json', () => {
    const justiceTurns = readJson<JusticeTurn[]>('justice_turns.json');
    const labelsA = readJson<LeaningLabel[]>('labels_a.json');
    const labelsB = readJson<LeaningLabel[]>('labels_b.json');
    expect(labelsA.length).toBe(justiceTurns.length);
    expect(labelsB.length).toBe(justiceTurns.length);
    justiceTurns.forEach((justiceTurn, index) => {
      expect(labelsA[index].turn).toBe(justiceTurn.turn);
      expect(labelsB[index].turn).toBe(justiceTurn.turn);
    });
  });

  it('uses only documented label values', () => {
    const harderFor = new Set(['challengers', 'respondents', 'neither']);
    for (const name of ['labels_a.json', 'labels_b.json']) {
      for (const label of readJson<LeaningLabel[]>(name)) {
        expect(harderFor.has(label.harder_for)).toBe(true);
        expect(Number.isInteger(label.strength) && label.strength >= 0 && label.strength <= 2).toBe(true);
        expect(typeof label.tone).toBe('string');
        expect(typeof label.why).toBe('string');
      }
    }
  });
});
