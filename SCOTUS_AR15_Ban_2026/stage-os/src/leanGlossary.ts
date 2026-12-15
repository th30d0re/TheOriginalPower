/**
 * Every Lean or logic symbol the video shows gets a plain-English key the first time it appears.
 * Order follows the video: the Lean decks in LEAN_DECKS order. The reason-test proof is off stage and comes last.
 */
export type Term = {key: string; test: RegExp; means: string};

export const GLOSSARY: Term[] = [
  {key: 'theorem', test: /\btheorem\b/, means: 'theorem = a claim Lean checks'},
  {key: 'def', test: /\bdef\b/, means: 'def = a definition'},
  {key: 'import', test: /\bimport\b/, means: 'import = load a checked file'},
  {key: ':', test: /\s:\s/, means: 'x : T = x is a T'},
  {key: 'Type', test: /\bType\b/, means: 'Type = a kind of thing'},
  {key: 'Prop', test: /\bProp\b/, means: 'Prop = a true-or-false statement'},
  {key: '→', test: /→/, means: 'A → B = if A, then B'},
  {key: '¬', test: /¬/, means: '¬ = not'},
  {key: '∀', test: /∀/, means: '∀ = for every'},
  {key: '∃', test: /∃/, means: '∃ = there is at least one'},
  {key: '∧', test: /∧/, means: '∧ = and'},
  {key: '∨', test: /∨/, means: '∨ = or'},
  {key: ':=', test: /:=/, means: ':= = is defined or proved by'},
  {key: 'fun', test: /\bfun\b/, means: 'fun h => … = use proof h to build …'},
  {key: 'w', test: /\bw\.|\(w :/, means: 'w = one world of facts'},
  {key: 'h', test: /(^|[\s(])h(\.|\s+a\b)/, means: 'h = Heller’s rules in world w'},
];

/** The lines of each on-screen proof, in the order the video shows them. */
export function firstUses(groups: {key: string; lines: string[]}[]): Map<string, Map<number, Term[]>> {
  const seen = new Set<string>();
  const out = new Map<string, Map<number, Term[]>>();
  for (const group of groups) {
    const rows = new Map<number, Term[]>();
    group.lines.forEach((line, i) => {
      const fresh = GLOSSARY.filter((t) => !seen.has(t.key) && t.test.test(line));
      fresh.forEach((t) => seen.add(t.key));
      if (fresh.length) rows.set(i, fresh);
    });
    out.set(group.key, rows);
  }
  return out;
}

/** The key to show once row `current` is on screen: the newest row that introduced a symbol. */
export function keyAt(rows: Map<number, Term[]> | undefined, current: number): Term[] {
  if (!rows) return [];
  let best = -1;
  for (const i of rows.keys()) if (i <= current && i > best) best = i;
  return best < 0 ? [] : rows.get(best)!;
}
