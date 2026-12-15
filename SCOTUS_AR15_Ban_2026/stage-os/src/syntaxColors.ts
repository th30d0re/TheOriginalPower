/** Lean / Python syntax on navy `#081524` — each ≥ 4.5:1 vs that background. */
export type SyntaxRole =
  | 'keyword'
  | 'theorem'
  | 'type'
  | 'hypothesis'
  | 'predicate'
  | 'constant'
  | 'logic'
  | 'bracket'
  | 'builtin'
  | 'pythonFn'
  | 'default';

export const SYNTAX_COLOR: Record<SyntaxRole, string> = {
  keyword: '#f2ba54',
  theorem: '#66d3f4',
  type: '#c9a0ff',
  hypothesis: '#6fe8b5',
  predicate: '#ff8f8f',
  constant: '#f6d384',
  logic: '#b8c4ce',
  bracket: '#e8dfd0',
  builtin: '#8ce0ff',
  pythonFn: '#66d3f4',
  default: '#f1e6d2',
};

export type ColoredSpan = {text: string; role: SyntaxRole};