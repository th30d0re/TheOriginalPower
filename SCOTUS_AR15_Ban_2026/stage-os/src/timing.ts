import type {Interjection, WordInterval} from './types';

const tokenPattern = /\S+/g;

export function textWords(text: string): string[] {
  return text.match(tokenPattern) ?? [];
}

export function normalizedWords(interjection: Interjection, supplied?: WordInterval[]): WordInterval[] {
  const count = textWords(interjection.text).length;
  if (count === 0) return [];
  if (supplied?.length === count) {
    return supplied.map(([start, end]) => [Math.max(0, start), Math.max(start, end)]);
  }
  const durationSeconds = Math.max(0.001, interjection.duration);
  return Array.from({length: count}, (_, index) => [
    durationSeconds * index / count,
    durationSeconds * (index + 1) / count,
  ]);
}

export function activeWordIndex(interjection: Interjection, ms: number, supplied?: WordInterval[]): number {
  const intervals = normalizedWords(interjection, supplied);
  if (!intervals.length) return -1;
  const seconds = Math.max(0, ms) / 1000;
  const exact = intervals.findIndex(([start, end]) => seconds >= start && seconds <= end);
  if (exact >= 0) return exact;
  let preceding = -1;
  for (let index = 0; index < intervals.length; index += 1) {
    if (intervals[index][0] <= seconds) preceding = index;
  }
  return Math.max(0, Math.min(intervals.length - 1, preceding));
}

export function phraseMs(interjection: Interjection, phrase: string, supplied?: WordInterval[]): number {
  const words = textWords(interjection.text);
  const wanted = textWords(phrase).map(normalizeToken);
  const normalized = words.map(normalizeToken);
  const index = normalized.findIndex((_, candidate) => wanted.every((word, offset) => normalized[candidate + offset] === word));
  const intervals = normalizedWords(interjection, supplied);
  return index >= 0 && intervals[index] ? intervals[index][0] * 1000 : 0;
}

export function spokenProgress(interjection: Interjection, ms: number, supplied?: WordInterval[]): number {
  const intervals = normalizedWords(interjection, supplied);
  if (!intervals.length) return 0;
  const last = intervals[intervals.length - 1][1] * 1000;
  return Math.max(0, Math.min(1, ms / Math.max(1, last)));
}

export function currentSentence(text: string, activeIndex: number): {words: string[]; offset: number} {
  const words = textWords(text);
  if (!words.length) return {words: [], offset: 0};
  let start = Math.max(0, Math.min(activeIndex, words.length - 1));
  let end = start;
  while (start > 0 && !/[.!?][\"']?$/.test(words[start - 1])) start -= 1;
  while (end < words.length - 1 && !/[.!?][\"']?$/.test(words[end])) end += 1;
  return {words: words.slice(start, end + 1), offset: start};
}

export function normalizeToken(word: string): string {
  return word.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '');
}
