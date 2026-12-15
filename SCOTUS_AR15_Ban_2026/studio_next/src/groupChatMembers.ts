import {speakers} from './speakers';
import type {Turn} from './model';
import type {InterjectionItem} from './interjections';

/** Left to right from the public view — Chief Justice in the center (fifth seat). */
export const BENCH_SEATING = [
  'barrett',
  'gorsuch',
  'sotomayor',
  'thomas',
  'roberts',
  'alito',
  'kagan',
  'kavanaugh',
  'jackson',
] as const;

const ROSTER_LABEL: Record<string, string> = {
  barrett: 'Barrett',
  gorsuch: 'Gorsuch',
  sotomayor: 'Sotomayor',
  thomas: 'Thomas',
  roberts: 'Roberts',
  alito: 'Alito',
  kagan: 'Kagan',
  kavanaugh: 'Kavanaugh',
  jackson: 'Jackson',
  patterson: 'Patterson',
  sauer: 'Sauer',
  prelogar: 'Prelogar',
  emmanuel_theodore: 'Emmanuel',
};

export function rosterShortName(id: string): string {
  return ROSTER_LABEL[id] ?? id.replace(/_/g, ' ');
}

export const COUNSEL_IDS = ['patterson', 'sauer', 'prelogar'] as const;
export const HOST_ID = 'emmanuel_theodore';
export const MEMBER_COUNT = BENCH_SEATING.length + COUNSEL_IDS.length + 1;

export type RosterRole = 'bench' | 'counsel' | 'host';

export function roleFor(id: string): RosterRole {
  if (id === HOST_ID) return 'host';
  if ((COUNSEL_IDS as readonly string[]).includes(id)) return 'counsel';
  return 'bench';
}

export function roleLabel(role: RosterRole): string {
  if (role === 'bench') return 'The Bench';
  if (role === 'counsel') return 'Counsel';
  return 'Host';
}

export function messageCounts(turns: Turn[], ixItems: InterjectionItem[], ixEnabled: boolean): Record<string, number> {
  const c: Record<string, number> = {};
  for (const t of turns) c[t.speaker] = (c[t.speaker] ?? 0) + 1;
  if (ixEnabled) {
    const n = ixItems.filter((it) => typeof it.duration === 'number' && it.duration > 0).length;
    c[HOST_ID] = n;
  }
  return c;
}

export function speakingLabel(speakerId: string | null): string {
  if (!speakerId) return 'Court in session';
  const sp = speakers[speakerId];
  return sp?.display ?? speakerId.replace(/_/g, ' ');
}

export const ROSTER_COLLAPSE_KEY = 'studio-chat-roster-collapsed';