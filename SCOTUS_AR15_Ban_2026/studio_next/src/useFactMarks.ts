import {useCallback, useEffect, useMemo, useRef, useState} from 'react';

export type Mark = {start: number; end: number; claimId: number; verdict: string};
type Claim = {
  id: number;
  text: string;
  verdict: string;
  corrected_wording?: string;
  sources?: {quote_confirmed: string}[];
  occurrences?: {item_id?: string; selected_text: string}[];
};

const clean = (s: string) =>
  s.replace(/^\s*[“"]|[”"]\s*$/g, '').replace(/\s*\(Cut [^)]+\)\.?\s*$/i, '');
const words = (s: string) =>
  [...s.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({word: m[0].toLowerCase(), start: m.index!, end: m.index! + m[0].length}));

export function matchFactMarks(items: {id: string; text: string}[], claims: Claim[]) {
  const out = new Map<string, Mark[]>();
  for (const item of items) {
    const hay = words(item.text);
    const found: Mark[] = [];
    for (const c of claims) {
      if (c.verdict === 'unverifiable' && !(c.sources || []).some((s) => s.quote_confirmed === 'yes')) continue;
      const phraseSources = c.corrected_wording?.trim()
        ? [c.corrected_wording]
        : [c.text];
      // The script now uses the corrected wording, so the old verdict no longer describes it.
      const fixed = c.corrected_wording?.trim() && ['contradicted', 'partly_supported'].includes(c.verdict) ? 'corrected' : c.verdict;
      for (const [raw, verdict] of [
        ...phraseSources.map((p) => [p, fixed]),
        ...(c.occurrences || []).filter((o) => !o.item_id || o.item_id === item.id).map((o) => [o.selected_text, c.verdict]),
      ]) {
        const needle = words(clean(raw || '')).map((x) => x.word);
        if (needle.length < 4) continue;
        for (let i = 0; i <= hay.length - needle.length; i++)
          if (needle.every((w, j) => hay[i + j].word === w))
            found.push({start: hay[i].start, end: hay[i + needle.length - 1].end, claimId: c.id, verdict});
      }
    }
    found.sort((a, b) => b.end - b.start - (a.end - a.start));
    const kept: Mark[] = [];
    for (const m of found) if (!kept.some((x) => m.start < x.end && x.start < m.end)) kept.push(m);
    out.set(item.id, kept.sort((a, b) => a.start - b.start));
  }
  return out;
}

function itemsKey(items: {id: string; text: string}[]): string {
  if (!items.length) return '';
  const first = items[0].id;
  const last = items[items.length - 1].id;
  return `${items.length}:${first}:${last}`;
}

export function useFactMarks(items: {id: string; text: string}[]) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const key = useMemo(() => itemsKey(items), [items]);
  const matchRuns = useRef(0);

  const reload = useCallback(() => {
    fetch('/api/factcheck/list')
      .then((r) => r.json())
      .then((x) => setClaims(x.claims || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    const onUpdate = () => reload();
    window.addEventListener('factcheck:claims-updated', onUpdate);
    return () => window.removeEventListener('factcheck:claims-updated', onUpdate);
  }, [reload]);

  const marks = useMemo(() => {
    matchRuns.current += 1;
    document.body.dataset.fcMatchCount = String(matchRuns.current);
    return matchFactMarks(items, claims);
  }, [key, claims]);

  return {marks, claims, matchRuns: matchRuns.current};
}