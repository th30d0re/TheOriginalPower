import rows from './duTracker.json';

export type DuKind = 'AND' | 'OR' | 'ANDOR' | 'UD' | 'SELFFIX' | 'BOTH';

export type DuRow = {
  speaker: string;
  time: number;
  page_line: string;
  kind: DuKind;
  match: string;
  context: string;
};

export const DU_ROWS = rows as DuRow[];

/** Audience left to right on the current Court. */
export const SEAT = ['barrett', 'gorsuch', 'sotomayor', 'thomas', 'roberts', 'alito', 'kagan', 'kavanaugh', 'jackson'] as const;

export const ADVOCATES = ['patterson', 'sauer', 'prelogar'] as const;

export const DU_NAMES: Record<string, string> = {
  barrett: 'Barrett',
  gorsuch: 'Gorsuch',
  sotomayor: 'Sotomayor',
  thomas: 'Thomas',
  roberts: 'Roberts',
  alito: 'Alito',
  kagan: 'Kagan',
  kavanaugh: 'Kavanaugh',
  jackson: 'Jackson',
  patterson: 'Patterson',
  sauer: 'Sauer',
  prelogar: 'Prelogar',
};

export type DuCounts = {and: number; or: number; ud: number; andor: number; selffix: number; both: number};

const EMPTY: DuCounts = {and: 0, or: 0, ud: 0, andor: 0, selffix: 0, both: 0};

const KIND_KEY = {AND: 'and', OR: 'or', UD: 'ud', ANDOR: 'andor', SELFFIX: 'selffix', BOTH: 'both'} as const;

/** Counts whose turn has started. `time` is the turn start, so the hit counts at that second. */
export function duCountsAt(hearing: number): Map<string, DuCounts> {
  const map = new Map<string, DuCounts>();
  for (const row of DU_ROWS) {
    if (hearing < row.time) continue;
    const prev = map.get(row.speaker) ?? {...EMPTY};
    const key = KIND_KEY[row.kind];
    prev[key] += 1;
    map.set(row.speaker, prev);
  }
  return map;
}

export function duCountsFor(map: Map<string, DuCounts>, speaker: string): DuCounts {
  return map.get(speaker) ?? EMPTY;
}

const WORD: Record<string, string> = {AND: 'and', OR: 'or', ANDOR: 'and/or', UD: 'unusually dangerous'};

/** "AND->OR: ..." becomes "and → or". */
export function selfFixArrow(match: string): string | null {
  const found = /^([A-Z]+)->([A-Z]+)/.exec(match);
  if (!found) return null;
  return `${WORD[found[1]] ?? found[1].toLowerCase()} → ${WORD[found[2]] ?? found[2].toLowerCase()}`;
}

/** The row flashes for about two seconds after the self-correction's turn starts. */
export function flashingFix(speaker: string, hearing: number): string | null {
  for (let i = DU_ROWS.length - 1; i >= 0; i -= 1) {
    const row = DU_ROWS[i];
    if (row.speaker !== speaker || row.kind !== 'SELFFIX') continue;
    if (hearing >= row.time && hearing < row.time + 2) return selfFixArrow(row.match);
  }
  return null;
}
