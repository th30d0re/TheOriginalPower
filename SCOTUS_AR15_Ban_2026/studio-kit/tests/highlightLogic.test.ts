import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { LOGIC_GLYPHS, highlightLogic } from '../src/highlightLogic';

describe('highlightLogic', () => {
  it('wraps each logic glyph in sk-logic', () => {
    for (const glyph of LOGIC_GLYPHS) {
      const html = renderToStaticMarkup(createElement('span', null, highlightLogic(`x${glyph}y`)));
      expect(html).toContain('sk-logic');
      expect(html).toContain(glyph);
    }
  });
});