import {describe, expect, it} from 'vitest';
import {matchFactMarks} from './useFactMarks';

describe('useFactMarks memo inputs', () => {
  const claims = [{id: 1, text: 'four words make a claim', verdict: 'supported'}] as const;

  it('matchFactMarks is stable for same items and claims', () => {
    const items = [{id: 'a', text: 'four words make a claim here'}];
    const a = matchFactMarks(items, claims as any);
    const b = matchFactMarks(items, claims as any);
    expect(a.get('a')).toEqual(b.get('a'));
  });

  it('recomputes when item text changes', () => {
    const items1 = [{id: 'a', text: 'four words make a claim here'}];
    const items2 = [{id: 'a', text: 'nothing to mark'}];
    expect(matchFactMarks(items1, claims as any).get('a')?.length).toBe(1);
    expect(matchFactMarks(items2, claims as any).get('a')?.length ?? 0).toBe(0);
  });
});