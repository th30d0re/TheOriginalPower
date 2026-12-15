import {turnAt, turnIndex, type Turn} from './model';

export type SessionIx = {id: string; offset: number};

export type Session = {
  version: 1;
  t: number;
  playing: boolean;
  turn_index: number | null;
  speaker: string | null;
  page_line: string | null;
  tab_id: string;
  interacted_at: string;
  updated: string;
  mode?: 'full' | 'supercut';
  ix?: SessionIx | null;
};

export const SESSION_LOCAL_KEY = 'argument-studio-pos';

export function emptySession(updated = new Date(0).toISOString()): Session {
  return {
    version: 1,
    t: 0,
    playing: false,
    turn_index: null,
    speaker: null,
    page_line: null,
    tab_id: '',
    interacted_at: new Date(0).toISOString(),
    updated,
  };
}

export function validSession(v: unknown): v is Session {
  if (!v || typeof v !== 'object') return false;
  const s = v as Session;
  return (
    s.version === 1 &&
    typeof s.playing === 'boolean' &&
    Number.isFinite(s.t) &&
    s.t >= 0 &&
    (s.turn_index === null || (Number.isFinite(s.turn_index) && s.turn_index >= 0)) &&
    (s.speaker === null || typeof s.speaker === 'string') &&
    (s.page_line === null || typeof s.page_line === 'string') &&
    typeof s.tab_id === 'string' &&
    s.tab_id.length > 0 &&
    typeof s.interacted_at === 'string' &&
    typeof s.updated === 'string'
  );
}

export function parseSessionFile(raw: unknown): Session {
  if (!raw || typeof raw !== 'object') return emptySession();
  const o = raw as Record<string, unknown>;
  if (o.version !== 1 || typeof o.t !== 'number' || !Number.isFinite(o.t) || o.t < 0) return emptySession();
  return {
    version: 1,
    t: o.t,
    playing: Boolean(o.playing),
    turn_index:
      o.turn_index === null || o.turn_index === undefined
        ? null
        : Number.isFinite(o.turn_index)
          ? (o.turn_index as number)
          : null,
    speaker: typeof o.speaker === 'string' ? o.speaker : null,
    page_line: typeof o.page_line === 'string' ? o.page_line : null,
    tab_id: typeof o.tab_id === 'string' ? o.tab_id : '',
    interacted_at:
      typeof o.interacted_at === 'string'
        ? o.interacted_at
        : typeof o.loaded_at === 'string'
          ? o.loaded_at
          : new Date(0).toISOString(),
    updated: typeof o.updated === 'string' ? o.updated : new Date(0).toISOString(),
    mode: o.mode === 'supercut' || o.mode === 'full' ? o.mode : undefined,
    ix:
      o.ix && typeof o.ix === 'object' && typeof (o.ix as SessionIx).id === 'string'
        ? {id: (o.ix as SessionIx).id, offset: Number((o.ix as SessionIx).offset) || 0}
        : undefined,
  };
}

/** Write only after the user moved transport in this tab AND the saved place was restored.
 * Before the audio loads, currentTime is 0; saving then would erase the author's place. */
export function canPersistSession(hasUserInteracted: boolean, restored = true): boolean {
  return hasUserInteracted && restored;
}

/** Reject when a stale tab tries to overwrite a more recently interacted tab (server 409). */
export function sessionWriteAccepted(incoming: Session, existing: Session): boolean {
  if (incoming.tab_id === existing.tab_id) return true;
  const ext = Date.parse(existing.interacted_at);
  if (!Number.isFinite(ext) || !existing.tab_id) return true;
  const inc = Date.parse(incoming.interacted_at);
  if (!Number.isFinite(inc)) return false;
  return inc >= ext;
}

/** Speaker metadata for gaps and pause-tape holds (turn at t, else last turn with start ≤ t). */
export function sessionTurnFields(
  turns: Turn[],
  t: number,
): Pick<Session, 'turn_index' | 'speaker' | 'page_line'> {
  const idx = turnIndex(turns, t);
  if (idx < 0) return {turn_index: null, speaker: null, page_line: null};
  const live = turnAt(turns, t);
  const turn = live ?? turns[idx];
  return {turn_index: idx, speaker: turn.speaker, page_line: turn.page_line};
}

/** Restore playhead: URL `?t=` beats saved session, then localStorage, then 0. */
export function resolveRestoreTime(
  urlT: string | null,
  session: {ok: boolean; t?: number},
  localT?: number,
): number {
  if (urlT !== null && urlT !== '') {
    const n = Number(urlT);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  if (session.ok && session.t !== undefined && Number.isFinite(session.t) && session.t >= 0) {
    return session.t;
  }
  if (localT !== undefined && Number.isFinite(localT) && localT >= 0) return localT;
  return 0;
}