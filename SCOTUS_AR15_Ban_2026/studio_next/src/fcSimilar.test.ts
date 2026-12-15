import {describe, expect, it} from 'vitest';
import {filterSimilarClaims} from './fcSimilar';

describe('filterSimilarClaims', () => {
  it('drops matches on bare numbers or stop words', () => {
    const pool = [{text: 'Pew poll shows 38 percent support', id: 1}];
    expect(filterSimilarClaims('38, Khaya vers', pool)).toEqual([]);
  });

  it('keeps claims with enough shared content words', () => {
    const pool = [{text: 'Khaya Cook County semiautomatic rifles common', id: 1}];
    expect(filterSimilarClaims('Khaya Cook County rifles ban', pool)).toHaveLength(1);
  });
});