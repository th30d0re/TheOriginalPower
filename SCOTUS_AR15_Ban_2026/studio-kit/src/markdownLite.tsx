import { createElement, Fragment, type ReactNode } from 'react';
import { highlightLogic } from './highlightLogic';

function parseInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      nodes.push(
        createElement(Fragment, { key: `${keyPrefix}-t${i++}` }, highlightLogic(text.slice(last, m.index))),
      );
    }
    const token = m[0];
    if (token.startsWith('**')) {
      nodes.push(
        createElement('strong', { key: `${keyPrefix}-b${i++}` }, token.slice(2, -2)),
      );
    } else if (token.startsWith('*')) {
      nodes.push(
        createElement('em', { key: `${keyPrefix}-i${i++}` }, token.slice(1, -1)),
      );
    } else if (token.startsWith('`')) {
      nodes.push(
        createElement(
          'code',
          { key: `${keyPrefix}-c${i++}`, className: 'sk-markdown-code' },
          highlightLogic(token.slice(1, -1)),
        ),
      );
    }
    last = m.index + token.length;
  }
  if (last < text.length) {
    nodes.push(
      createElement(Fragment, { key: `${keyPrefix}-tail` }, highlightLogic(text.slice(last))),
    );
  }
  return nodes.length ? nodes : [highlightLogic(text)];
}

export function markdownLite(body: string): ReactNode {
  return createElement(Fragment, null, ...parseInline(body, 'md'));
}