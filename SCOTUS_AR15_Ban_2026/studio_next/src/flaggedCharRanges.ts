import {type PhraseRange} from './flaggedPhrases';

export type CharRange = {start: number; end: number; phrase: PhraseRange};

export function phraseRangesToChar(text: string, ranges: PhraseRange[]): CharRange[] {
  if (!ranges.length) return [];
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const starts: number[] = [];
  let pos = 0;
  for (const w of words) {
    const i = text.indexOf(w, pos);
    starts.push(i);
    pos = i + w.length;
  }
  const out: CharRange[] = [];
  for (const r of ranges) {
    const ws = starts[r.wordStart];
    const we = r.wordEnd > 0 ? starts[r.wordEnd - 1] + words[r.wordEnd - 1].length : ws;
    if (ws === undefined || ws < 0) continue;
    out.push({start: ws, end: Math.min(text.length, we), phrase: r});
  }
  return out;
}