import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JUSTICES} from './data';
import {ASSIGNMENTS_KEY, assignedBug, readAssignments, reassignBug, writeAssignments} from './bugAssignments';
import {BugIcon, LevelChip} from './BugChip';
import {bugsForInterjection, TranscriptBugChips} from './TranscriptBugChips';
import {
  boxesOverlap, countHits, currentBugId, firstSentence, mindMapLayout,
  orderedBugs, topIntersections, xFor, TL, type BugsData,
} from './Bugs';

const data = JSON.parse(readFileSync('public/data/bugs.json', 'utf8')) as BugsData;
const hearingEnd = 8197.84;

describe('bug ownership', () => {
  const storage = (initial: string | null = null) => {
    const values = new Map(initial === null ? [] : [[ASSIGNMENTS_KEY, initial]]);
    return {getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => {values.set(key, value);}, removeItem: (key: string) => {values.delete(key);}};
  };

  it('assigns defaults across all nine justices', () => {
    expect([...new Set(data.bugs.map((bug) => bug.owner))].sort()).toEqual([...JUSTICES].sort());
    expect(data.bugs.every((bug) => bug.icon && bug.why)).toBe(true);
  });

  it('reassigns, persists, and resets to the original owner and explanation', () => {
    const saved = storage();
    const bug = data.bugs[0];
    const owner = JUSTICES.find((id) => id !== bug.owner)!;
    const changed = reassignBug(data.bugs, {}, bug.id, owner);
    writeAssignments(changed, saved);
    expect(assignedBug(bug, readAssignments(data.bugs, saved))).toEqual({...bug, owner, why: 'Assigned by you'});
    expect(reassignBug(data.bugs, changed, bug.id, bug.owner)).toEqual({});
    writeAssignments({}, saved);
    expect(saved.getItem(ASSIGNMENTS_KEY)).toBeNull();
    expect(assignedBug(bug, readAssignments(data.bugs, saved))).toEqual(bug);
  });

  it('ignores malformed saved values, unknown bugs and unknown justices', () => {
    for (const value of ['{', 'null', '[]', '42', '"alito"', '{"BUG-01":"unknown","fake":"alito","BUG-02":12}']) {
      expect(readAssignments(data.bugs, storage(value))).toEqual({});
    }
    expect(readAssignments(data.bugs, storage('{"BUG-01":"kagan","fake":"kagan","BUG-02":"unknown"}'))).toEqual({'BUG-01': 'kagan'});
    expect(reassignBug(data.bugs, {}, 'fake', 'alito')).toEqual({});
    expect(reassignBug(data.bugs, {}, 'BUG-01', 'unknown')).toEqual({});
  });

  it('survives blocked reads, writes and reset', () => {
    const blocked = {getItem: () => {throw Error('blocked');}, setItem: () => {throw Error('blocked');}, removeItem: () => {throw Error('blocked');}};
    expect(readAssignments(data.bugs, blocked)).toEqual({});
    expect(() => writeAssignments({'BUG-01': 'alito'}, blocked)).not.toThrow();
    expect(() => writeAssignments({}, blocked)).not.toThrow();
  });
});

describe('shared bug chips', () => {
  it('renders a level label and icon in HTML and SVG', () => {
    for (const level of ['P0', 'P1', 'P2'] as const) {
      for (const svg of [false, true]) {
        const html = renderToStaticMarkup(createElement(LevelChip, {level, svg}));
        expect(html).toContain(level);
        expect(html).toContain(data.levels[level].icon);
      }
    }
    const icon = renderToStaticMarkup(createElement(BugIcon, {icon: data.bugs[0].icon}));
    expect(icon).toContain('viewBox="0 0 24 24"');
    expect(icon).toContain('fill="none"');
  });

  it('matches exact interjection ids and caps chat chips at three', () => {
    for (const hit of data.hits) {
      expect(bugsForInterjection(hit.id).map((bug) => bug.id).sort()).toEqual([...new Set(hit.bugs)].sort());
    }
    expect(bugsForInterjection('unknown')).toEqual([]);
    const hit = {id: 'five-bugs', bugs: data.bugs.slice(0, 5).map((bug) => bug.id)};
    const html = renderToStaticMarkup(createElement(TranscriptBugChips, {id: hit.id, onOpen: () => {}, data: {...data, hits: [hit]}}));
    expect((html.match(/<button/g) ?? []).length).toBe(3);
    expect(html).toContain(`+${hit.bugs.length - 3}`);
  });
});

describe('bugs data', () => {
  it('matches the counts in bugs.json', () => {
    const per = new Map<string, number>();
    for (const hit of data.hits) {
      for (const id of hit.bugs) per.set(id, (per.get(id) ?? 0) + 1);
    }
    for (const bug of data.bugs) expect(per.get(bug.id) ?? 0, bug.id).toBe(bug.count);

    const ids = new Set(data.bugs.map((bug) => bug.id));
    for (const link of data.links) {
      expect(ids.has(link.a)).toBe(true);
      expect(ids.has(link.b)).toBe(true);
    }
    for (const mention of data.speakers) expect(ids.has(mention.bug)).toBe(true);
  });

  it('orders visits 1..count in time order for every bug', () => {
    for (const bug of data.bugs) {
      const places = countHits(bug.id, data.hits).sort((a, b) => a.at - b.at);
      expect(places.map((hit) => hit.visit[bug.id]), bug.id).toEqual(places.map((_, i) => i + 1));
    }
  });

  it('orders rows P0 first, then by count', () => {
    const order = orderedBugs(data.bugs).map((bug) => bug.id);
    expect(order).toEqual(['BUG-03', 'BUG-01', 'BUG-02', 'BUG-05', 'BUG-06', 'BUG-04', 'BUG-08', 'BUG-10', 'BUG-09', 'BUG-07']);
  });
});

describe('timeline mapping', () => {
  it('maps a time to the right place', () => {
    expect(xFor(0, hearingEnd)).toBe(TL.left);
    expect(xFor(hearingEnd, hearingEnd)).toBe(TL.right);
    expect(xFor(hearingEnd / 2, hearingEnd)).toBeCloseTo((TL.left + TL.right) / 2, 6);
    const sorted = [...data.hits].sort((a, b) => a.at - b.at);
    expect(xFor(sorted[0].at, hearingEnd)).toBeLessThan(xFor(sorted[sorted.length - 1].at, hearingEnd));
    for (const hit of data.hits) {
      const x = xFor(hit.at, hearingEnd);
      expect(x).toBeGreaterThanOrEqual(TL.left);
      expect(x).toBeLessThanOrEqual(TL.right);
    }
  });

  it('marks the bug nearest the playhead, ties go to the lower id', () => {
    const multi = data.hits.find((hit) => hit.bugs.length > 1)!;
    expect(currentBugId(data.bugs, data.hits, multi.at)).toBe([...multi.bugs].sort()[0]);
    const single = data.hits.find((hit) => hit.bugs.length === 1 && hit.bugs[0] === 'BUG-03')!;
    expect(currentBugId(data.bugs, data.hits, single.at)).toBe('BUG-03');
  });

  it('names the biggest intersections first', () => {
    const top = topIntersections(data.links, data.bugs, 3);
    // Counts grow as lines are added, so only the order is checked.
    const counts = top.map((text) => Number(/\((\d+)\)$/.exec(text)?.[1]));
    expect(top[0]).toContain('Military use × 1 rifle, 2 descriptions');
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    expect(counts).toHaveLength(3);
  });

  it('keeps the first sentence of a hit', () => {
    const text = 'Now load the codebase. Miller in nineteen thirty-nine tied protection.';
    expect(firstSentence(text)).toBe('Now load the codebase.');
    expect(firstSentence('short')).toBe('short');
  });
});

describe('mind map layout', () => {
  it('computes the same layout every time', () => {
    const a = mindMapLayout(data);
    const b = mindMapLayout(data);
    expect(a).toEqual(b);
    expect(a.nodes.length).toBe(data.bugs.length + new Set(data.speakers.map((s) => s.speaker)).size);
    expect(a.edges.length).toBe(data.links.length + data.speakers.length);
  });

  it('places no two labels over each other', () => {
    const map = mindMapLayout(data);
    for (let i = 0; i < map.nodes.length; i++) {
      for (let j = i + 1; j < map.nodes.length; j++) {
        const a = map.nodes[i];
        const b = map.nodes[j];
        expect(boxesOverlap(a.box, b.box), `${a.label} overlaps ${b.label}`).toBe(false);
      }
    }
  });

  it('keeps every label inside the canvas', () => {
    const map = mindMapLayout(data);
    for (const node of map.nodes) {
      expect(node.box.x0).toBeGreaterThanOrEqual(0);
      expect(node.box.y0).toBeGreaterThanOrEqual(0);
      expect(node.box.x1).toBeLessThanOrEqual(map.width);
      expect(node.box.y1).toBeLessThanOrEqual(map.height);
    }
  });

  it('keeps labels at least 12px high and clear of their own node', () => {
    const map = mindMapLayout(data);
    for (const node of map.nodes) {
      expect(node.box.y1 - node.box.y0).toBeGreaterThanOrEqual(12);
      const clear = Math.hypot(node.labelX - node.x, node.labelY - node.y);
      expect(clear, node.id).toBeGreaterThan(node.r);
    }
  });

  it('keeps labels and level chips clear of every node', () => {
    const map = mindMapLayout(data);
    for (const label of map.nodes) {
      for (const node of map.nodes) {
        expect(boxesOverlap(label.box, {x0: node.x - node.r, x1: node.x + node.r, y0: node.y - node.r, y1: node.y + node.r}), `${label.label} covers ${node.label}`).toBe(false);
      }
    }
  });
});
