import {describe, expect, it} from 'vitest';

function lum(hex: string): number {
  const h = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(fg: string, bg: string): number {
  const a = lum(fg);
  const b = lum(bg);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}

describe('button text contrast', () => {
  it('primary transport text on parchment meets 4.5:1', () => {
    expect(contrast('#0d1b2a', '#e8c99b')).toBeGreaterThanOrEqual(4.5);
  });
  it('default os button text on glass panel meets 4.5:1', () => {
    expect(contrast('#f1e6d2', '#0a1827')).toBeGreaterThanOrEqual(4.5);
  });
  it('active mode pill text on amber meets 4.5:1', () => {
    expect(contrast('#0d1b2a', '#e0a33c')).toBeGreaterThanOrEqual(4.5);
  });
});