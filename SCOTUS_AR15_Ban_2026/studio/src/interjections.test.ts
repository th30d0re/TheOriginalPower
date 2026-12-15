import {describe, expect, it} from 'vitest';
import {crossedAnchor, itemsCrossed, parseManifest, pruneFiredOnSeek} from './interjections';

const sample = {
  version: 1,
  items: [
    {id: 'a', file: 'a.wav', at: 0, text: 'one', duration: 1},
    {id: 'b', file: 'b.wav', at: 145.25, text: 'two', duration: 2},
    {id: 'c', file: 'c.wav', at: 145.25, text: 'three', duration: 2},
  ],
};

describe('crossedAnchor', () => {
  it('fires when playback moves forward across anchor', () => {
    expect(crossedAnchor(10, 20, 15)).toBe(true);
    expect(crossedAnchor(15, 20, 15)).toBe(false);
    expect(crossedAnchor(16, 20, 15)).toBe(false);
  });
  it('does not fire when time moves backward', () => {
    expect(crossedAnchor(20, 10, 15)).toBe(false);
  });
});

describe('itemsCrossed', () => {
  const items = parseManifest(sample)!.items;
  const hasFile = () => true;
  it('returns items in manifest order at same anchor', () => {
    const fired = new Set<string>();
    const hit = itemsCrossed(items, 140, 150, fired, hasFile);
    expect(hit.map((x) => x.id)).toEqual(['b', 'c']);
  });
  it('skips already fired and missing files', () => {
    const fired = new Set(['a']);
    const hit = itemsCrossed(items, -1, 1, fired, (it) => it.id !== 'a');
    expect(hit).toEqual([]);
  });
});

describe('pruneFiredOnSeek', () => {
  it('clears fired state for anchors after seek target', () => {
    const items = parseManifest(sample)!.items;
    const fired = new Set(['b', 'c']);
    pruneFiredOnSeek(fired, items, 100);
    expect(fired.size).toBe(0);
    fired.add('a');
    pruneFiredOnSeek(fired, items, 0);
    expect(fired.has('a')).toBe(true);
  });
});

describe('parseManifest', () => {
  it('accepts minimal manifest', () => {
    expect(parseManifest(sample)?.items.length).toBe(3);
  });
});
it('starts the intro when playback leaves 0:00, and not later', () => {
  expect(crossedAnchor(0, 0.02, 0)).toBe(true);
  expect(crossedAnchor(5, 5.02, 0)).toBe(false);
});
