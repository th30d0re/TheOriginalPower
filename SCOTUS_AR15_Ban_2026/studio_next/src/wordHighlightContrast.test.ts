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
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe('active word highlight contrast', () => {
  const fg = '#0d1b2a';
  const amber = '#f0b64e';

  it('navy text on amber word highlight meets 4.5:1', () => {
    expect(contrast(fg, amber)).toBeGreaterThanOrEqual(4.5);
  });

  it('navy on parchment host bubble meets 4.5:1', () => {
    expect(contrast(fg, '#e8c99b')).toBeGreaterThanOrEqual(4.5);
  });
});