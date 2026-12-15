import {useEffect, useMemo, useState} from 'react';
import type {WordTiming} from './words';

/** One string per spoken word from scripts/screen_text.py (cardinals as digits; ordinals stay words except month days). Joined numbers leave "" so timing still maps. */
type Shown = Record<string, string[]>;
type Range = {start: number; end: number};

let shown: Shown | null = null;
let loading: Promise<Shown> | null = null;

/** His line as the screen shows it, with digits. Timing and underlines move with the words. */
export function toScreen<C extends Range>(text: string, show: string[] | undefined, words?: WordTiming[], claims: C[] = []) {
  const spoken = [...text.matchAll(/\S+/g)];
  if (!show || show.length !== spoken.length) return {text, words, claims};
  let out = '';
  const span: Range[] = [];
  const timing: WordTiming[] = [];
  spoken.forEach((_, i) => {
    if (show[i]) {
      if (out) out += ' ';
      span.push({start: out.length, end: out.length + show[i].length});
      out += show[i];
      if (words) timing.push([...words[i]]);
    } else {
      span.push(span[i - 1]);
      if (words) timing[timing.length - 1][1] = words[i][1];
    }
  });
  const moved = claims.map((c) => {
    const first = spoken.findIndex((m) => m.index! + m[0].length > c.start);
    const last = spoken.filter((m) => m.index! < c.end).length - 1;
    const a = spoken[first], b = spoken[last];
    const start = show[first] === a[0] ? span[first].start + Math.max(0, c.start - a.index!) : span[first].start;
    const end = show[last] === b[0] ? span[last].start + Math.min(b[0].length, c.end - b.index!) : span[last].end;
    return {...c, start, end};
  });
  return {text: out, words: words ? timing : words, claims: moved};
}

/** Words he selected on screen, back in the spoken form the script and fact checks use. */
export function toSpoken(text: string, show: string[] | undefined, selected: string): string {
  const spoken = text.split(/\s+/).filter(Boolean);
  const want = selected.trim().split(/\s+/);
  if (!show || show.length !== spoken.length) return selected;
  const bare = (w: string) => w.replace(/^[^\p{L}\p{N}.]+|[^\p{L}\p{N}]+$/gu, '');
  const at = show.flatMap((w, i) => (w ? [i] : []));
  const k = at.findIndex((_, j) => want.every((w, n) => at[j + n] !== undefined && bare(show[at[j + n]]) === bare(w)));
  return k < 0 ? selected : spoken.slice(at[k], at[k + want.length] ?? spoken.length).join(' ');
}

export function useShown(): Shown {
  const [map, setMap] = useState<Shown>(shown ?? {});
  useEffect(() => {
    loading ??= fetch('/interjections/display.json').then((r) => r.json()).catch(() => ({}));
    void loading.then((m) => setMap((shown = m)));
  }, []);
  return map;
}

export function useScreenLine<C extends Range>(id: string | undefined, text: string, words?: WordTiming[], claims?: C[]) {
  const show = useShown()[id ?? ''];
  return useMemo(() => toScreen(text, show, words, claims), [text, show, words, claims]);
}
