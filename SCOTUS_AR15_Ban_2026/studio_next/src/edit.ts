import {type InterjectionItem} from './interjections';

/** Court audio kept before each of my lines in the supercut. */
export const SUPERCUT_PAD = 30;
/** Court audio kept after each line. 0: the line reacts to what came before, and the next window picks up from there. */
export const SUPERCUT_AFTER = 0;

export type EditMode = 'full' | 'supercut';

export type HearingSegment = {
  kind: 'hearing';
  in: number;
  out: number;
  start: number;
  end: number;
};

export type MeSegment = {
  kind: 'me';
  item: InterjectionItem;
  at: number;
  start: number;
  end: number;
};

export type EditSegment = HearingSegment | MeSegment;

export type EditTimeline = {
  mode: EditMode;
  segments: EditSegment[];
  duration: number;
  hearingDuration: number;
};

export type SourceAtEdit = {kind: 'hearing'; time: number} | {kind: 'me'; id: string; offset: number; at: number};

function rendered(items: InterjectionItem[]): InterjectionItem[] {
  return items.filter((it) => typeof it.duration === 'number' && it.duration > 0);
}

function groupByAt(items: InterjectionItem[]): Map<number, InterjectionItem[]> {
  const m = new Map<number, InterjectionItem[]>();
  for (const it of items) {
    const list = m.get(it.at) ?? [];
    list.push(it);
    m.set(it.at, list);
  }
  return m;
}

export function mergeSupercutWindows(anchors: number[], hearingDuration: number, pad = SUPERCUT_PAD, after = SUPERCUT_AFTER): [number, number][] {
  if (!anchors.length) return [];
  const raw = anchors
    .map((a) => [Math.max(0, a - pad), Math.min(hearingDuration, a + after)] as [number, number])
    .sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const [s, e] of raw) {
    const last = out[out.length - 1];
    if (last && s <= last[1] + 1e-6) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}

type RawPiece = {kind: 'hearing'; in: number; out: number; order: number} | {kind: 'me'; item: InterjectionItem; at: number; order: number};

function assignEditTimes(pieces: RawPiece[]): EditSegment[] {
  let t = 0;
  const segs: EditSegment[] = [];
  for (const p of pieces) {
    if (p.kind === 'hearing') {
      const len = Math.max(0, p.out - p.in);
      if (len > 1e-9) {
        segs.push({kind: 'hearing', in: p.in, out: p.out, start: t, end: t + len});
        t += len;
      }
    } else {
      const len = p.item.duration ?? 0;
      if (len > 1e-9) {
        segs.push({kind: 'me', item: p.item, at: p.at, start: t, end: t + len});
        t += len;
      }
    }
  }
  return segs;
}

function buildFullPieces(
  hearingDuration: number,
  items: InterjectionItem[],
  includeMe: boolean,
): RawPiece[] {
  const me = includeMe ? rendered(items) : [];
  const groups = groupByAt(me);
  const anchors = [...groups.keys()].sort((a, b) => a - b);
  const pieces: RawPiece[] = [];
  let order = 0;
  let h = 0;
  for (const at of anchors) {
    if (h < at - 1e-9) pieces.push({kind: 'hearing', in: h, out: at, order: order++});
    for (const it of groups.get(at) ?? []) pieces.push({kind: 'me', item: it, at, order: order++});
    h = at;
  }
  if (!anchors.length) return [{kind: 'hearing', in: 0, out: hearingDuration, order: 0}];
  if (h < hearingDuration - 1e-9) pieces.push({kind: 'hearing', in: h, out: hearingDuration, order: order++});
  return pieces;
}

function buildSupercutPieces(hearingDuration: number, items: InterjectionItem[]): RawPiece[] {
  const me = rendered(items);
  if (!me.length) return [];
  const groups = groupByAt(me);
  const anchors = [...groups.keys()].sort((a, b) => a - b);
  const windows = mergeSupercutWindows(anchors, hearingDuration);
  const pieces: RawPiece[] = [];
  let order = 0;
  for (const [ws, we] of windows) {
    const localAnchors = anchors.filter((a) => a >= ws - 1e-9 && a <= we + 1e-9);
    let h = ws;
    for (const at of localAnchors) {
      if (h < at - 1e-9) pieces.push({kind: 'hearing', in: h, out: at, order: order++});
      for (const it of groups.get(at) ?? []) pieces.push({kind: 'me', item: it, at, order: order++});
      h = at;
    }
    if (h < we - 1e-9) pieces.push({kind: 'hearing', in: h, out: we, order: order++});
  }
  return pieces;
}

export function buildEdit(
  items: InterjectionItem[],
  hearingDuration: number,
  mode: EditMode,
  options?: {includeMe?: boolean},
): EditTimeline {
  const includeMe = mode === 'supercut' ? true : options?.includeMe !== false;
  const pieces =
    mode === 'full'
      ? buildFullPieces(hearingDuration, items, includeMe)
      : buildSupercutPieces(hearingDuration, items);
  const segments = assignEditTimes(pieces);
  const duration = segments.length ? segments[segments.length - 1].end : 0;
  return {mode, segments, duration, hearingDuration};
}

export function segmentAtEdit(segments: EditSegment[], editT: number): {index: number; offset: number} {
  const t = Math.max(0, editT);
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (t >= s.start - 1e-9 && t < s.end - 1e-9) return {index: i, offset: t - s.start};
    if (Math.abs(t - s.end) < 1e-6 && i + 1 < segments.length) return {index: i + 1, offset: 0};
  }
  if (segments.length) return {index: segments.length - 1, offset: segments[segments.length - 1].end - segments[segments.length - 1].start};
  return {index: 0, offset: 0};
}

export function editToSource(segments: EditSegment[], editT: number): SourceAtEdit {
  const {index, offset} = segmentAtEdit(segments, editT);
  const s = segments[index];
  if (!s) return {kind: 'hearing', time: 0};
  if (s.kind === 'me') return {kind: 'me', id: s.item.id, offset, at: s.at};
  return {kind: 'hearing', time: Math.min(s.out, s.in + offset)};
}

export function nearestHearingInSupercut(segments: EditSegment[], h: number): number {
  const hearing: number[] = [];
  for (const s of segments) if (s.kind === 'hearing') hearing.push(s.in, s.out);
  if (!hearing.length) return 0;
  let best = hearing[0];
  let dist = Math.abs(h - best);
  for (const x of hearing) {
    const d = Math.abs(h - x);
    if (d < dist) {
      dist = d;
      best = x;
    }
  }
  return best;
}

/** Map hearing time + optional interjection position to edit time (for mode switch). */
export function sourceToEdit(
  timeline: EditTimeline,
  hearingT: number,
  ix?: {id: string; offset: number},
): number {
  const {segments, mode} = timeline;
  if (ix) {
    const seg = segments.find((s) => s.kind === 'me' && s.item.id === ix.id);
    if (seg && seg.kind === 'me') return seg.start + Math.min(Math.max(0, ix.offset), seg.end - seg.start);
  }
  let h = hearingT;
  if (mode === 'supercut') h = nearestHearingInSupercut(segments, h);
  // A moment on a boundary belongs to the court audio that starts there, after his interjection.
  const at = segments.find((s) => s.kind === 'hearing' && h >= s.in - 1e-9 && h < s.out - 1e-6);
  if (at?.kind === 'hearing') return at.start + Math.max(0, h - at.in);
  for (const s of segments) {
    if (s.kind === 'hearing' && h >= s.in - 1e-9 && h <= s.out + 1e-9) return s.start + (h - s.in);
    if (s.kind === 'me' && Math.abs(s.at - h) < 1e-3) return s.start;
  }
  for (const s of segments) {
    if (s.kind === 'hearing') {
      if (h < s.in) return s.start;
      if (h > s.out) continue;
    }
  }
  return segments.length ? segments[segments.length - 1].start : 0;
}

export function hearingToEdit(timeline: EditTimeline, hearingT: number): number {
  return sourceToEdit(timeline, hearingT);
}

export function editDurationStats(timeline: EditTimeline): {me: number; hearing: number} {
  let me = 0;
  let hearing = 0;
  for (const s of timeline.segments) {
    if (s.kind === 'me') me += s.end - s.start;
    else hearing += s.end - s.start;
  }
  return {me, hearing};
}

export function supercutCutLines(segments: EditSegment[]): number[] {
  const lines: number[] = [];
  for (let i = 1; i < segments.length; i++) {
    const prev = segments[i - 1];
    const cur = segments[i];
    if (prev.kind === 'hearing' && cur.kind === 'hearing' && Math.abs(prev.out - cur.in) > 1e-3) {
      lines.push(cur.start);
    }
  }
  return lines;
}