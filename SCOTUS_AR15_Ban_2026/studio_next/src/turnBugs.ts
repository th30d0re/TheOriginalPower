/**
 * Links court turns to the bugs that one of my lines discusses.
 * A bug hit sits at a hearing time and names the speakers it answers.
 * For each named speaker, the last turn that speaker finished before that time gets the hit's bugs.
 */
export type TurnLike = {speaker: string; start: number; end: number};
export type HitLike = {at: number; bugs: string[]; speakers?: string[]};

export function turnBugMap(turns: TurnLike[], hits: HitLike[], maxGap = 180): Map<number, string[]> {
  const out = new Map<number, string[]>();
  for (const hit of hits) {
    for (const speaker of hit.speakers ?? []) {
      let found = -1;
      for (let i = 0; i < turns.length; i += 1) {
        const t = turns[i];
        if (t.start > hit.at) break;
        if (t.speaker === speaker && hit.at - t.end <= maxGap) found = i;
      }
      if (found < 0) continue;
      const list = out.get(found) ?? [];
      for (const bug of hit.bugs) if (!list.includes(bug)) list.push(bug);
      out.set(found, list);
    }
  }
  return out;
}
