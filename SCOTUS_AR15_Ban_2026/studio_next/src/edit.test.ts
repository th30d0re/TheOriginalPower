import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  SUPERCUT_PAD,
  buildEdit,
  editDurationStats,
  editToSource,
  hearingToEdit,
  mergeSupercutWindows,
  sourceToEdit,
  type EditSegment,
} from './edit';
import {parseManifest, type InterjectionItem} from './interjections';

const HEARING = 8198.5;
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = parseManifest(JSON.parse(readFileSync(join(root, 'public/interjections/manifest.json'), 'utf-8')))!;

describe('mergeSupercutWindows', () => {
  it('keeps only the 30 s before each line and merges overlaps', () => {
    expect(mergeSupercutWindows([10, 35], 100, SUPERCUT_PAD)).toEqual([[0, 35]]);
    expect(mergeSupercutWindows([10, 80], 100, SUPERCUT_PAD)).toEqual([[0, 10], [50, 80]]);
  });
  it('can still pad after when asked', () => {
    expect(mergeSupercutWindows([10, 35], 100, 30, 30)).toEqual([[0, 65]]);
  });
});

describe('buildEdit with manifest', () => {
  const items = manifest.items;
  it('supercut holds all of his lines', () => {
    const tl = buildEdit(items, HEARING, 'supercut');
    const stats = editDurationStats(tl);
    expect(stats.me).toBeCloseTo(items.reduce((sum, i) => sum + (i.duration ?? 0), 0), 0);
    expect(stats.hearing).toBeGreaterThan(1700);
    expect(stats.me + stats.hearing).toBeCloseTo(tl.duration, 1);
  });
  it('full adds his lines to the whole hearing', () => {
    const tl = buildEdit(items, HEARING, 'full', {includeMe: true});
    const stats = editDurationStats(tl);
    expect(stats.hearing).toBeCloseTo(HEARING, 0);
    expect(stats.me + stats.hearing).toBeCloseTo(tl.duration, 1);
  });
  it('full without me is hearing only', () => {
    const tl = buildEdit(items, HEARING, 'full', {includeMe: false});
    expect(tl.duration).toBeCloseTo(HEARING, 1);
    expect(tl.segments.every((s) => s.kind === 'hearing')).toBe(true);
  });
  it('skips missing durations', () => {
    const partial = items.map((it, i) => (i === 0 ? {...it, duration: undefined} : it));
    const tl = buildEdit(partial, HEARING, 'full');
    const ids = new Set(partial[0].id);
    expect(tl.segments.some((s) => s.kind === 'me' && ids.has(s.item.id))).toBe(false);
  });
  it('shared anchors keep manifest order', () => {
    const tl = buildEdit(items, HEARING, 'full');
    const at0 = tl.segments.filter((s) => s.kind === 'me' && s.at === 0);
    const manifest0 = items.filter((it) => it.at === 0 && it.duration);
    expect(at0.length).toBe(manifest0.length);
    expect(at0.map((s) => (s as {item: InterjectionItem}).item.id)).toEqual(manifest0.map((m) => m.id));
  });
});

describe('mapping', () => {
  const tl = buildEdit(manifest.items, HEARING, 'full');
  it('editToSource inside hearing', () => {
    const h = tl.segments[0];
    if (h.kind !== 'hearing') return;
    const mid = h.start + (h.end - h.start) / 2;
    const src = editToSource(tl.segments, mid);
    expect(src.kind).toBe('hearing');
    if (src.kind === 'hearing') expect(src.time).toBeGreaterThanOrEqual(h.in);
  });
  it('round trip hearing via hearingToEdit', () => {
    const h = 500;
    const e = hearingToEdit(tl, h);
    const back = editToSource(tl.segments, e);
    expect(back.kind).toBe('hearing');
    if (back.kind === 'hearing') expect(back.time).toBeCloseTo(h, 0);
  });
  it('sourceToEdit inside interjection', () => {
    const me = tl.segments.find((s) => s.kind === 'me');
    if (!me || me.kind !== 'me') return;
    const e = sourceToEdit(tl, me.at, {id: me.item.id, offset: 1});
    expect(e).toBeGreaterThanOrEqual(me.start);
    expect(e).toBeLessThan(me.end);
  });
});

describe('supercut nearest hearing', () => {
  const stl = buildEdit(manifest.items, HEARING, 'supercut');
  it('maps gap hearing time to kept edge', () => {
    const gap = 2000;
    const e = hearingToEdit(stl, gap);
    const src = editToSource(stl.segments, e);
    expect(src.kind).toBe('hearing');
  });
});
describe('order', () => {
  const items = [
    {id: 'welcome', file: 'a.wav', at: 8.75, text: 'Welcome.', duration: 20},
    {id: 'later', file: 'b.wav', at: 100, text: 'Later.', duration: 10},
  ];
  for (const mode of ['full', 'supercut'] as const) {
    it(`starts with the hearing at zero, then the welcome (${mode})`, () => {
      const tl = buildEdit(items, 8198, mode);
      expect(editToSource(tl.segments, 0)).toEqual({kind: 'hearing', time: 0});
      const first = tl.segments.slice(0, 3).map((s) => (s.kind === 'me' ? s.item.id : s.in));
      expect(first.slice(0, 2)).toEqual([0, 'welcome']);
      // The supercut keeps only the 30 s before each line, so court audio after the opening resumes later.
      if (mode === 'full') expect(first[2]).toBe(8.75);
      else expect(typeof first[2]).toBe('number');
    });
  }
  it('a click on court audio never lands on his interjection', () => {
    const tl = buildEdit(items, 8198, 'full');
    for (const t of [0, 8.75, 100, 6140]) {
      expect(editToSource(tl.segments, sourceToEdit(tl, t))).toEqual({kind: 'hearing', time: expect.closeTo(t, 3)});
    }
  });
});
