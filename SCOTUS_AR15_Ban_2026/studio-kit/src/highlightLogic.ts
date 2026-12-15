import { createElement, Fragment, type ReactNode } from 'react';

export const LOGIC_GLYPHS = ['∀', '¬', '↔', '∨', '∧', '→', '⇒', '⊢', '⊥', '∴'] as const;

const GLYPH_SET = new Set<string>(LOGIC_GLYPHS);

/** Wrap logic glyphs in amber spans inside monospace text. */
export function highlightLogic(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let buf = '';
  let key = 0;

  const flush = () => {
    if (buf) {
      parts.push(buf);
      buf = '';
    }
  };

  for (const ch of text) {
    if (GLYPH_SET.has(ch)) {
      flush();
      parts.push(
        createElement('span', { key: key++, className: 'sk-logic' }, ch),
      );
    } else {
      buf += ch;
    }
  }
  flush();

  if (parts.length === 1 && typeof parts[0] === 'string') {
    return parts[0];
  }
  return createElement(Fragment, null, ...parts);
}