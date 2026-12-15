import type {WordTiming} from './words';

/** Which analysis app fills the stage during a narrated line. */
export type StageAppId = 'bugs' | 'crime' | 'leanings' | 'speaking-time';

/** Bugs views that presentation mode can lock to. */
export type BugsStageView = 'timeline' | 'map' | 'assigned';

export type StageAppRule = {
  /** Opening words of the interjection (matched case-insensitively via startsWith). */
  match: string;
  app: StageAppId;
  /** Bugs: which pane. Crime: chart id. Speaking-time unused. Leanings unused. */
  view?: string;
  /**
   * Optional spoken cue. When set, the takeover begins at the first word of this
   * phrase (via word timings). When omitted, the whole line is a takeover.
   */
  cue?: string;
  /** Leanings: justice ids to highlight for this line. */
  highlightJustices?: string[];
};

/**
 * Stage takeovers keyed by opening words (same style as stage-os/scenes.json /
 * lineSources). First matching rule wins.
 */
export const STAGE_APP_RULES: StageAppRule[] = [
  {
    match: 'In June twenty twenty-six, the Court consolidated',
    app: 'bugs',
    view: 'timeline',
  },
  {
    match: 'So what tracks gun violence best?',
    app: 'crime',
    view: 'fits',
  },
  {
    match: 'So where is the Court headed?',
    app: 'speaking-time',
  },
  {
    match: 'Right now this looks like five to four',
    app: 'leanings',
    highlightJustices: ['thomas', 'alito', 'gorsuch', 'kavanaugh'],
  },
  {
    match: 'On the other side, three justices',
    app: 'leanings',
    highlightJustices: ['sotomayor', 'jackson', 'kagan'],
  },
  {
    match: 'That puts Justice Barrett and Chief Justice Roberts',
    app: 'leanings',
    highlightJustices: ['barrett', 'roberts'],
  },
  {
    match: 'Justices, let me close directly to the nine of you',
    app: 'bugs',
    view: 'assigned',
  },
  {
    match: "Now let's put the full bug tracker on the table",
    app: 'bugs',
    view: 'timeline',
  },
];

function displayWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

function normalizeWord(word: string): string {
  return word.toLocaleLowerCase().replace(/[^a-z0-9']+/g, '');
}

/** Seconds into the line where `phrase` begins; 0 if missing timings or no match. */
export function phraseOffsetSeconds(
  text: string,
  words: WordTiming[] | undefined,
  phrase: string,
): number {
  const want = displayWords(phrase).map(normalizeWord).filter(Boolean);
  if (!want.length) return 0;
  const all = displayWords(text).map(normalizeWord);
  const index = all.findIndex((_, start) => want.every((w, j) => all[start + j] === w));
  if (index < 0) return 0;
  return words?.[index]?.[0] ?? 0;
}

export function matchStageAppRule(text: string): StageAppRule | null {
  const lower = text.toLocaleLowerCase();
  return STAGE_APP_RULES.find((rule) => lower.startsWith(rule.match.toLocaleLowerCase())) ?? null;
}

/** Whether a matched rule is active at meOffset (honors optional cue). */
export function stageTakeoverActive(
  rule: StageAppRule,
  text: string,
  meOffset: number,
  words?: WordTiming[] | null,
): boolean {
  if (!rule.cue) return true;
  const at = phraseOffsetSeconds(text, words ?? undefined, rule.cue);
  return meOffset + 1e-6 >= at;
}

/**
 * Active stage takeover for the current narrated line, or null.
 * Deterministic: depends only on the line text, meOffset, and word timings.
 */
export function resolveStageTakeover(
  text: string | null | undefined,
  meOffset: number,
  words?: WordTiming[] | null,
): StageAppRule | null {
  if (!text) return null;
  const rule = matchStageAppRule(text);
  if (!rule) return null;
  return stageTakeoverActive(rule, text, meOffset, words) ? rule : null;
}
