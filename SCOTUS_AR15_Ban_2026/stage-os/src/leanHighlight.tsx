import React from 'react';
import {type ColoredSpan, SYNTAX_COLOR, type SyntaxRole} from './syntaxColors';

const LEAN_KEYWORDS = new Set(['theorem', 'fun']);
const LEAN_TYPES = new Set(['Type', 'Prop', 'Arm']);
const LEAN_PREDICATES = new Set(['Banned', 'HighCap']);
const LEAN_HYPS = new Set(['hBanned', 'hLow', 'h']);
const LEAN_LOGIC = new Set(['∀', '¬', '→', ':', '=']);
const LEAN_THEOREM = 'reason_does_not_cover_ban';
const LEAN_CONST = 'ar15_5rd';

const BRACKETS = new Set(['{', '}', '(', ')', '[', ']']);

function roleForLeanToken(tok: string, prevTheorem?: boolean): SyntaxRole {
  if (tok === LEAN_THEOREM) return 'theorem';
  if (tok === LEAN_CONST) return 'constant';
  if (LEAN_KEYWORDS.has(tok)) return 'keyword';
  if (LEAN_TYPES.has(tok)) return 'type';
  if (LEAN_PREDICATES.has(tok)) return 'predicate';
  if (LEAN_HYPS.has(tok)) return 'hypothesis';
  if (LEAN_LOGIC.has(tok) || tok === ':=') return 'logic';
  if (BRACKETS.has(tok)) return 'bracket';
  if (prevTheorem && tok === LEAN_THEOREM) return 'theorem';
  return 'default';
}

/** Small lexer for one Lean source line (or fragment). */
export function tokenizeLeanLine(line: string): ColoredSpan[] {
  const spans: ColoredSpan[] = [];
  const re =
    /::=|∀|¬|→|theorem|reason_does_not_cover_ban|fun|Type|Prop|Arm|Banned|HighCap|ar15_5rd|hBanned|hLow|\bh\b|\{|\}|\(|\)|\[|\]|:|=/gu;
  let cursor = 0;
  let match: RegExpExecArray | null;
  let seenTheoremKeyword = false;
  while ((match = re.exec(line)) !== null) {
    if (match.index > cursor) {
      spans.push({text: line.slice(cursor, match.index), role: 'default'});
    }
    const tok = match[0];
    let role = roleForLeanToken(tok);
    if (tok === 'theorem') seenTheoremKeyword = true;
    if (seenTheoremKeyword && tok === LEAN_THEOREM) role = 'theorem';
    spans.push({text: tok, role});
    cursor = match.index + tok.length;
  }
  if (cursor < line.length) spans.push({text: line.slice(cursor), role: 'default'});
  return spans.filter((s) => s.text.length > 0);
}

const SPEC_NAMES = new Set(['MilitiaNecessary', 'ThePeople', 'Arms', 'Infringes', 'Valid', 'Bans', 'Bannable', 'Convertible', 'SecondAmendment', 'ShallNotBeInfringed']);

/** Colors any Lean line: keywords, the name being defined, the amendment's own words, and logic signs. */
export function leanSpans(line: string): ColoredSpan[] {
  let naming = false;
  return (line.match(/[\p{L}_][\p{L}\p{N}_]*|\s+|./gu) ?? []).map((text) => {
    let role: SyntaxRole = 'default';
    if (/^(theorem|def|import)$/.test(text)) role = 'keyword';
    else if (naming && /\p{L}/u.test(text)) role = 'theorem';
    else if (SPEC_NAMES.has(text)) role = 'predicate';
    else if (/^(Prop|Type|World|Law|Person|Act|Thing)$/.test(text)) role = 'type';
    else if (/^[∀∃¬→∧∨↔]$/u.test(text)) role = 'keyword';
    if (text.trim()) naming = role === 'keyword' && /^(theorem|def)$/.test(text);
    return {text, role};
  });
}

export function tokenizeLeanSource(source: string): ColoredSpan[] {
  return source
    .split('\n')
    .flatMap((line, index, lines) => {
      const row = tokenizeLeanLine(line);
      if (index < lines.length - 1) return [...row, {text: '\n', role: 'default'}];
      return row;
    });
}

const PYTHON_KW = new Set(['if', 'expect']);
const PYTHON_FUN = new Set(['pierces_vest', 'banned', 'high_capacity']);

export function tokenizePython(source: string): ColoredSpan[] {
  const spans: ColoredSpan[] = [];
  const re = /\b(if|expect|pierces_vest|banned|high_capacity|gun)\b|:/gu;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source)) !== null) {
    if (match.index > cursor) spans.push({text: source.slice(cursor, match.index), role: 'default'});
    const tok = match[0];
    const role: SyntaxRole =
      tok === ':'
        ? 'bracket'
        : PYTHON_KW.has(tok)
          ? 'keyword'
          : PYTHON_FUN.has(tok)
            ? 'pythonFn'
            : tok === 'gun'
              ? 'constant'
              : 'default';
    spans.push({text: tok, role});
    cursor = match.index + tok.length;
  }
  if (cursor < source.length) spans.push({text: source.slice(cursor), role: 'default'});
  return spans.filter((s) => s.text.length > 0);
}

/** Plain-English spans aligned with Lean token colours (per proof row). */
export const ENGLISH_NOTE_SPANS: ColoredSpan[][] = [
  [{text: 'Name of the proof.', role: 'default'}],
  [
    {text: '2 ', role: 'default'},
    {text: 'predicates', role: 'predicate'},
    {text: ' and 1 ', role: 'default'},
    {text: 'rifle', role: 'constant'},
    {text: '.', role: 'default'},
  ],
  [
    {text: 'Given: this ', role: 'default'},
    {text: 'rifle', role: 'constant'},
    {text: ' is ', role: 'default'},
    {text: 'banned', role: 'predicate'},
    {text: '.', role: 'default'},
  ],
  [
    {text: 'Given: its magazine is ', role: 'default'},
    {text: 'small', role: 'type'},
    {text: '.', role: 'default'},
  ],
  [
    {text: 'The proposed rule is ', role: 'default'},
    {text: 'false', role: 'logic'},
    {text: '.', role: 'default'},
  ],
  [
    {text: 'This ', role: 'default'},
    {text: 'rifle', role: 'constant'},
    {text: ' is the counterexample.', role: 'default'},
  ],
];

export function ColoredSpansView({
  spans,
  className = '',
  style,
}: {
  spans: ColoredSpan[];
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span className={className} style={style}>
      {spans.map((span, index) => (
        <span key={`${index}-${span.text}`} style={{color: SYNTAX_COLOR[span.role]}}>
          {span.text}
        </span>
      ))}
    </span>
  );
}