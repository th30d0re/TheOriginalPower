import {describe, expect, it} from 'vitest';
import {computeStageScale} from './stageScale';

describe('computeStageScale', () => {
  it('fits 1279×719 viewport cell', () => {
    const s = computeStageScale(1279, 719);
    expect(s).toBeCloseTo(719 / 1080, 4);
    expect(s).toBeCloseTo(0.6657, 3);
  });

  it('is 1 when container matches canvas', () => {
    expect(computeStageScale(1920, 1080)).toBe(1);
  });
});