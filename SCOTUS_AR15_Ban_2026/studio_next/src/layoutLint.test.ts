import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {LAYOUT_EXCEPTIONS} from './layoutExceptions';

const ROOT = join(import.meta.dirname);
const CSS_FILES = ['style.css', 'squircle.css', 'FactCheck.css', 'wm.css', 'fonts.css', 'apps/analysis-apps.css'].map(
  (f) => join(ROOT, f),
);

function parseBlocks(css: string): {selector: string; body: string}[] {
  const out: {selector: string; body: string}[] = [];
  const re = /([^{]+)\{([^}]+)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    const selector = m[1].trim().replace(/\s+/g, ' ');
    const body = m[2];
    if (selector.startsWith('@')) continue;
    for (const part of selector.split(',').map((s) => s.trim())) out.push({selector: part, body});
  }
  return out;
}

function allowed(selector: string): boolean {
  return LAYOUT_EXCEPTIONS.some((e) => e.pattern.test(selector));
}

function violations(css: string, file: string) {
  const bad: string[] = [];
  for (const {selector, body} of parseBlocks(css)) {
    if (allowed(selector)) continue;
    if (/\bposition\s*:\s*(absolute|fixed)/.test(body)) bad.push(`${file}: ${selector} uses absolute/fixed positioning`);
    if (/\bz-index\s*:/.test(body)) bad.push(`${file}: ${selector} uses z-index`);
    if (/\bmargin-(top|bottom|left|right)\s*:\s*-/.test(body)) bad.push(`${file}: ${selector} uses negative margin`);
  }
  return bad;
}

describe('dashboard panel layout CSS', () => {
  it('keeps absolute positioning and z-index only in documented exceptions', () => {
    const all = CSS_FILES.flatMap((file) => violations(readFileSync(file, 'utf8'), file));
    expect(all, all.join('\n')).toEqual([]);
  });
});