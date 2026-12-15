import {tokenize} from './alignBridge';
import type {Turn} from './model';

export type WordTiming = [number, number];

/** Active word index at time `t`, holding through short gaps after each word ends. */
export function wordIndexAtTime(words: WordTiming[], t: number, gapHold = 0.2): number {
  if (!words.length) return -1;
  let index = -1;
  for (let i = 0; i < words.length; i++) {
    const [start, end] = words[i];
    if (t + 1e-6 < start) break;
    index = i;
    if (t <= end + gapHold) return i;
  }
  return index;
}

/** Map display words to [start,end] using global token alignment (mirrors prepare.py). */
export function mapDisplayWordsForTurn(
  turn: Turn,
  tokenTimes: Array<[number, number]>,
  tokenStart: number,
  tokenEnd: number,
): WordTiming[] {
  const turnStart = turn.start;
  const turnEnd = turn.end;
  const slice = tokenTimes.slice(tokenStart, tokenEnd);
  const display = turn.text.split(/\s+/).filter(Boolean);
  const out: WordTiming[] = [];
  let pos = 0;
  let prevEnd = turnStart;
  for (const dw of display) {
    const pieces = tokenize(dw);
    if (!pieces.length) {
      out.push([prevEnd, prevEnd]);
      continue;
    }
    if (pos + pieces.length > slice.length) {
      const last = slice.length ? slice[slice.length - 1][1] : prevEnd;
      out.push([Math.min(turnEnd, Math.max(prevEnd, last)), turnEnd]);
      prevEnd = out[out.length - 1][1];
      pos += pieces.length;
      continue;
    }
    let wStart = slice[pos][0];
    let wEnd = slice[pos + pieces.length - 1][1];
    wStart = Math.max(turnStart, wStart);
    wEnd = Math.max(wStart, Math.min(turnEnd, wEnd));
    if (out.length && wStart < out[out.length - 1][1]) wStart = out[out.length - 1][1];
    if (wEnd < wStart) wEnd = wStart;
    out.push([wStart, wEnd]);
    prevEnd = wEnd;
    pos += pieces.length;
  }
  return out;
}

export function turnTokenRange(turns: Turn[], turnIndex: number): {start: number; end: number} {
  let offset = 0;
  for (let i = 0; i < turns.length; i++) {
    const n = tokenize(turns[i].text).length;
    if (i === turnIndex) return {start: offset, end: offset + n};
    offset += n;
  }
  return {start: 0, end: 0};
}