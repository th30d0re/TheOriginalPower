import type { JusticeTurn, LeaningLabel, Turn } from './types';

export const JUSTICES = [
  'jackson', 'kagan', 'sotomayor', 'kavanaugh', 'barrett', 'alito', 'gorsuch', 'thomas', 'roberts',
] as const;

export const JUSTICE_NAMES: Record<string, string> = {
  jackson: 'Jackson', kagan: 'Kagan', sotomayor: 'Sotomayor', kavanaugh: 'Kavanaugh',
  barrett: 'Barrett', alito: 'Alito', gorsuch: 'Gorsuch', thomas: 'Thomas', roberts: 'Roberts',
};

export const LAWYERS: Record<string, string> = {
  patterson: 'Patterson', sauer: 'Sauer (U.S.)', prelogar: 'Prelogar', rebuttal: 'Rebuttal',
};

export function lecternForIndex(index: number) {
  if (index <= 300) return 'patterson';
  if (index <= 451) return 'sauer';
  if (index <= 653) return 'prelogar';
  return 'rebuttal';
}

export function safeDuration(turn: Turn, until = Number.POSITIVE_INFINITY) {
  const end = Math.min(Number(turn.end) || 0, until);
  const start = Number(turn.start) || 0;
  return Math.max(0, end - start);
}

export function wordCount(text: string) {
  return text.trim() ? text.trim().split(/\s+/u).length : 0;
}

export type Measure = 'minutes' | 'words' | 'questions';

export function speakingStats(turns: Turn[], measure: Measure, until = Number.POSITIVE_INFINITY) {
  return JUSTICES.map((justice) => {
    const splits: Record<string, number> = { patterson: 0, sauer: 0, prelogar: 0, rebuttal: 0 };
    turns.forEach((turn, index) => {
      if (turn.speaker !== justice || turn.start >= until) return;
      const lectern = lecternForIndex(index);
      if (measure === 'minutes') splits[lectern] += safeDuration(turn, until) / 60;
      if (measure === 'words') {
        const full = safeDuration(turn);
        splits[lectern] += wordCount(turn.text) * (full > 0 ? safeDuration(turn, until) / full : 1);
      }
      if (measure === 'questions' && turn.text.includes('?')) splits[lectern] += 1;
    });
    return { justice, splits, total: Object.values(splits).reduce((sum, value) => sum + value, 0) };
  }).sort((a, b) => b.total - a.total);
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json() as Promise<T>;
}

export async function loadTurns() {
  return fetchJson<Turn[]>('/data/turns.json');
}

const HARDER_FOR = new Set(['challengers', 'respondents', 'neither']);

function isLabelList(labels: unknown, justiceTurns: JusticeTurn[]): labels is LeaningLabel[] {
  return Array.isArray(labels)
    && labels.length === justiceTurns.length
    && labels.every((label, index) => label
      && label.turn === justiceTurns[index].turn
      && HARDER_FOR.has(label.harder_for)
      && typeof label.tone === 'string'
      && typeof label.why === 'string'
      && Number.isInteger(label.strength) && label.strength >= 0 && label.strength <= 2);
}

export type LeaningsData =
  | { status: 'ready'; justiceTurns: JusticeTurn[]; labelsA: LeaningLabel[]; labelsB: LeaningLabel[] }
  | { status: 'pending' };

export type DuTrackerRow = {
  speaker: string;
  time: number;
  page_line: string;
  kind: 'AND' | 'OR' | 'ANDOR' | 'UD' | 'SELFFIX' | 'BOTH';
  match: string;
  context: string;
};

export async function loadDuTracker() {
  return fetchJson<DuTrackerRow[]>('/data/duTracker.json');
}

export async function loadLeanings(): Promise<LeaningsData> {
  try {
    const [justiceTurns, labelsA, labelsB] = await Promise.all([
      fetchJson<JusticeTurn[]>('/data/justice_turns.json'),
      fetchJson<LeaningLabel[]>('/data/labels_a.json'),
      fetchJson<LeaningLabel[]>('/data/labels_b.json'),
    ]);
    if (!Array.isArray(justiceTurns) || !isLabelList(labelsA, justiceTurns) || !isLabelList(labelsB, justiceTurns)) {
      return { status: 'pending' };
    }
    return { status: 'ready', justiceTurns, labelsA, labelsB };
  } catch {
    return { status: 'pending' };
  }
}
