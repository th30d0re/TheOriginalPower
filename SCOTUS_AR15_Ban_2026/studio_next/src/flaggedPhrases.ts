export type FlaggedPhrase = {id: string; pattern: string; label: string; why: string; ref: string};
export type FlaggedFile = {version: number; phrases: FlaggedPhrase[]};

export type PhraseRange = {
  phraseId: string;
  label: string;
  why: string;
  ref: string;
  wordStart: number;
  wordEnd: number;
};

export function parseFlagged(raw: unknown): FlaggedFile | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as FlaggedFile;
  if (!Array.isArray(o.phrases)) return null;
  return o;
}

function phraseRegex(pattern: string): RegExp {
  return new RegExp(pattern, 'gi');
}

/** Word-level ranges for one turn's display words (split on whitespace). */
export function phraseRangesForText(text: string, phrases: FlaggedPhrase[]): PhraseRange[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const joined = words.join(' ');
  const out: PhraseRange[] = [];
  for (const ph of phrases) {
    const re = phraseRegex(ph.pattern);
    let m: RegExpExecArray | null;
    while ((m = re.exec(joined))) {
      const before = joined.slice(0, m.index);
      const wordStart = before.split(/\s+/).filter(Boolean).length;
      const matchWords = m[0].split(/\s+/).filter(Boolean).length;
      out.push({
        phraseId: ph.id,
        label: ph.label,
        why: ph.why,
        ref: ph.ref,
        wordStart,
        wordEnd: wordStart + matchWords,
      });
    }
  }
  return out;
}