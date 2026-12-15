import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { renderPayload } from '../src/renderPayload';
import type { Payload } from '../src/schema';
import {
  sampleBlame,
  sampleChecks,
  sampleDiff,
  sampleLean,
  sampleLint,
  sampleReview,
  sampleTerminal,
} from '../gallery/samples';

const allPayloads: { name: string; payload: Payload }[] = [
  { name: 'terminal', payload: sampleTerminal },
  { name: 'diff', payload: sampleDiff },
  { name: 'review', payload: sampleReview },
  { name: 'checks', payload: sampleChecks },
  { name: 'lint', payload: sampleLint },
  { name: 'blame', payload: sampleBlame },
  { name: 'lean', payload: sampleLean },
];

function flattenText(payload: Payload): string {
  switch (payload.kind) {
    case 'terminal':
      return payload.lines.map((l) => l.text).join('');
    case 'diff':
      return payload.hunks.flatMap((h) => h.lines.map((l) => l.text)).join('');
    case 'review':
      return payload.body + (payload.code ?? '');
    case 'checks':
      return payload.checks.map((c) => c.name + (c.detail ?? '')).join('');
  }
  return '';
}

describe('renderPayload', () => {
  it.each(allPayloads)('renders $name without throw and non-empty at progress=1', ({ payload }) => {
    expect(() => renderToString(createElement('div', null, renderPayload(payload, 1)))).not.toThrow();
    const html = renderToStaticMarkup(renderPayload(payload, 1));
    expect(html.length).toBeGreaterThan(20);
  });

  it('hides revealable terminal text at progress=0', () => {
    const html0 = renderToStaticMarkup(renderPayload(sampleTerminal, 0));
    const html1 = renderToStaticMarkup(renderPayload(sampleTerminal, 1));
    expect(html0).not.toContain('lake build');
    expect(html1).toContain('lake build');
    expect(html1).toContain('Build completed successfully');
  });

  it('hides diff lines at progress=0 and shows all at progress=1', () => {
    const html0 = renderToStaticMarkup(renderPayload(sampleDiff, 0));
    const html1 = renderToStaticMarkup(renderPayload(sampleDiff, 1));
    const full = flattenText(sampleDiff);
    expect(html0).not.toContain('Prot(a)');
    expect(html1).toContain('Prot(a)');
    expect(full).toContain('∨');
  });

  it('hides checks at progress=0 and shows all at progress=1', () => {
    const html0 = renderToStaticMarkup(renderPayload(sampleChecks, 0));
    const html1 = renderToStaticMarkup(renderPayload(sampleChecks, 1));
    expect(html0).not.toContain('SecondAmendment');
    expect(html1).toContain('SecondAmendment');
    expect(html1).toContain('failing');
  });
});