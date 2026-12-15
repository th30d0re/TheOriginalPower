export type InterjectionItem = {
  id: string;
  file: string;
  at: number;
  text: string;
  duration?: number | null;
};

export type InterjectionManifest = {
  version: number;
  items: InterjectionItem[];
};

export function parseManifest(raw: unknown): InterjectionManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.items)) return null;
  const items: InterjectionItem[] = [];
  for (const row of o.items) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    if (typeof r.id !== 'string' || typeof r.file !== 'string' || typeof r.at !== 'number' || typeof r.text !== 'string') continue;
    if (r.duration != null && typeof r.duration !== 'number') continue;
    items.push({
      id: r.id,
      file: r.file,
      at: r.at,
      text: r.text,
      duration: r.duration as number | null | undefined,
    });
  }
  return {version: typeof o.version === 'number' ? o.version : 1, items};
}

/** Forward playback only: hearing clock crossed `at` between last and now (exclusive last, inclusive now). */
export function crossedAnchor(last: number, now: number, at: number): boolean {
  if (now <= last) return false;
  // Nothing comes before 0, so the intro fires when playback leaves 0:00.
  return (last < at || (at === 0 && last === 0)) && at <= now;
}

export function itemsCrossed(
  items: InterjectionItem[],
  last: number,
  now: number,
  fired: ReadonlySet<string>,
  hasFile: (item: InterjectionItem) => boolean,
): InterjectionItem[] {
  const hits = items.filter(
    (it) => !fired.has(it.id) && hasFile(it) && crossedAnchor(last, now, it.at),
  );
  hits.sort((a, b) => (a.at !== b.at ? a.at - b.at : items.indexOf(a) - items.indexOf(b)));
  return hits;
}

export function pruneFiredOnSeek(fired: Set<string>, items: InterjectionItem[], seekTo: number): void {
  for (const it of items) {
    if (it.at > seekTo) fired.delete(it.id);
  }
}
/** Interjection time heard by hearing time `time`. While one plays, counts only the ones before it. */
export function secondsSpoken(items: InterjectionItem[], time: number, playingId?: string): number {
  const ordered = [...items].sort((a, b) => a.at - b.at);
  const current = playingId ? ordered.findIndex((it) => it.id === playingId) : -1;
  const heard = current >= 0 ? ordered.slice(0, current) : ordered.filter((it) => it.at < time);
  return heard.reduce((sum, it) => sum + (it.duration ?? 0), 0);
}
