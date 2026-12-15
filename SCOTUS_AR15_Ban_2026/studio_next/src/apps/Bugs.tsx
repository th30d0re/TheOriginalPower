import {useEffect, useMemo, useState} from 'react';
import {JUSTICES, JUSTICE_NAMES, LAWYERS} from './data';
import {speakers} from '../speakers';
import {BugIcon, LevelChip} from './BugChip';
import {assignedBug, readAssignments, reassignBug, writeAssignments} from './bugAssignments';
import bugIndex from '../../public/data/bugs.json';
import type {StudioAppProps} from './types';
import './bugs.css';

export type Bug = {
  id: string; level: 'P0' | 'P1' | 'P2'; title: string; short: string;
  count: number; bug: string; patch: string;
  icon: string; owner: string; why: string;
};
export type Hit = {id: string; at: number; text: string; bugs: string[]; visit: Partial<Record<string, number>>; speakers: string[]};
export type BugLink = {a: string; b: string; n: number};
export type SpeakerMention = {speaker: string; bug: string; n: number};
export type BugsData = {bugs: Bug[]; hits: Hit[]; links: BugLink[]; speakers: SpeakerMention[]; levels: Record<Bug['level'], {name: string; means: string; icon: string}>};
export const bugsData = bugIndex as BugsData;

export type Box = {x0: number; y0: number; x1: number; y1: number};
export type Anchor = 'start' | 'end' | 'middle';
export type MapNode = {
  id: string; kind: 'bug' | 'speaker'; x: number; y: number; r: number;
  label: string; labelX: number; labelY: number; anchor: Anchor; box: Box; count: number;
};
export type MapEdge = {a: string; b: string; n: number; kind: 'link' | 'mention'; x1: number; y1: number; x2: number; y2: number};
export type MindMap = {width: number; height: number; nodes: MapNode[]; edges: MapEdge[]};

const LEVEL_ORDER: Bug['level'][] = ['P0', 'P1', 'P2'];

export function formatClock(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = hours ? String(minutes).padStart(2, '0') : String(minutes);
  return `${hours ? `${hours}:` : ''}${mm}:${String(secs).padStart(2, '0')}`;
}

export function ordinal(n: number) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function firstSentence(text: string) {
  const end = text.indexOf('. ');
  if (end >= 0 && end < 160) return text.slice(0, end + 1);
  return text.length <= 180 ? text : `${text.slice(0, 180).trimEnd()}…`;
}

export function displayName(speaker: string) {
  return JUSTICE_NAMES[speaker] ?? LAWYERS[speaker] ?? speaker.charAt(0).toUpperCase() + speaker.slice(1);
}

function bugName(id: string, bugs: Bug[]) {
  return bugs.find((bug) => bug.id === id)?.short ?? id;
}

/** Timeline rows: severity first, then most frequent. Deterministic. */
export function orderedBugs(bugs: Bug[]) {
  return [...bugs].sort((a, b) =>
    LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) || b.count - a.count || a.id.localeCompare(b.id));
}

export function countHits(bugId: string, hits: Hit[]) {
  return hits.filter((hit) => hit.bugs.includes(bugId));
}

/** The bug whose closest hit sits nearest the playhead. Ties go to the lower id. */
export function currentBugId(bugs: Bug[], hits: Hit[], time: number) {
  let best: string | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const bug of bugs) {
    for (const hit of hits) {
      if (!hit.bugs.includes(bug.id)) continue;
      const distance = Math.abs(hit.at - time);
      if (distance < bestDist || (distance === bestDist && best !== null && bug.id < best)) {
        best = bug.id;
        bestDist = distance;
      }
    }
  }
  return best;
}

/** Timeline geometry. The whole chart is one SVG, so no CSS positioning is needed. */
export const TL = {width: 1120, left: 410, right: 1080, axisY: 20, top: 54, rowH: 34};

export function xFor(at: number, hearingEnd: number) {
  const end = Math.max(1, hearingEnd);
  return TL.left + (Math.min(Math.max(at, 0), end) / end) * (TL.right - TL.left);
}

export function boxesOverlap(a: Box, b: Box) {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}

const MAP = {
  width: 1200, height: 700, cx: 600, cy: 350,
  bugRing: 145, speakerRing: 300, labelGap: 8, charW: 10.5, labelH: 18, nudge: 11,
};

function anchorFor(deg: number): Anchor {
  const a = ((deg % 360) + 360) % 360;
  if ((a > 70 && a < 110) || (a > 250 && a < 290)) return 'middle';
  if (a >= 110 && a <= 250) return 'end';
  return 'start';
}

function labelBox(x: number, y: number, text: string, anchor: Anchor): Box {
  const w = text.length * MAP.charW;
  const y0 = y - MAP.labelH / 2;
  const y1 = y + MAP.labelH / 2;
  if (anchor === 'start') return {x0: x, y0, x1: x + w, y1};
  if (anchor === 'end') return {x0: x - w, y0, x1: x, y1};
  return {x0: x - w / 2, y0, x1: x + w / 2, y1};
}

function ringNode(
  id: string, kind: 'bug' | 'speaker', deg: number, ring: number,
  radius: number, label: string, count: number,
): MapNode {
  const rad = (deg * Math.PI) / 180;
  const anchor = anchorFor(deg);
  const inside = kind === 'speaker' && anchor === 'middle';
  const rho = inside ? ring - radius - MAP.labelGap : ring + radius + MAP.labelGap;
  const labelX = MAP.cx + rho * Math.cos(rad);
  let labelY = MAP.cy + rho * Math.sin(rad);
  if (anchor === 'middle') {
    const dir = Math.sign(Math.sin(rad));
    labelY += (inside ? -MAP.nudge * dir : MAP.nudge * dir);
  }
  return {
    id, kind, count, label, labelX, labelY, anchor,
    x: MAP.cx + ring * Math.cos(rad), y: MAP.cy + ring * Math.sin(rad),
    r: radius,
    box: {...labelBox(labelX, labelY, label, anchor), y1: labelY + MAP.labelH / 2 + (kind === 'bug' ? 28 : 0)},
  };
}

/**
 * Deterministic mind-map layout: bugs on an inner ring ordered by count,
 * speakers on an outer ring ordered by total mentions. No animation, no
 * randomness — the same data always lands in the same places. Label boxes
 * use the OpenDyslexic width (10.5px per character) so clearance holds in
 * the default font.
 */
export function mindMapLayout(data: BugsData): MindMap {
  const nodes: MapNode[] = [];
  const edges: MapEdge[] = [];

  const bugOrder = [...data.bugs].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
  bugOrder.forEach((bug, index) => {
    nodes.push(ringNode(bug.id, 'bug', -90 + index * 36, MAP.bugRing, 5 + 3.2 * Math.sqrt(bug.count), bug.short, bug.count));
  });

  const totals = new Map<string, number>();
  data.speakers.forEach((mention) => totals.set(mention.speaker, (totals.get(mention.speaker) ?? 0) + mention.n));
  const speakerOrder = [...totals].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  speakerOrder.forEach(([speaker, total], index) => {
    nodes.push(ringNode(speaker, 'speaker', -90 + index * 30, MAP.speakerRing, 5 + 2.4 * Math.sqrt(total), displayName(speaker), total));
  });

  // Reserve the full label and chip area, then move labels vertically for clearance.
  const placed: Box[] = [];
  for (const node of nodes) {
    const original = node.box;
    for (let step = 0; step < MAP.height / 4; step++) {
      const dy = step === 0 ? 0 : Math.ceil(step / 2) * 8 * (step % 2 ? -1 : 1);
      const box = {...original, y0: original.y0 + dy, y1: original.y1 + dy};
      const padded = {x0: box.x0 - 3, x1: box.x1 + 3, y0: box.y0 - 3, y1: box.y1 + 3};
      if (box.y0 < 0 || box.y1 > MAP.height || placed.some((other) => boxesOverlap(padded, other))) continue;
      if (nodes.some((other) => boxesOverlap(padded, {x0: other.x - other.r, x1: other.x + other.r, y0: other.y - other.r, y1: other.y + other.r}))) continue;
      node.box = box;
      node.labelY += dy;
      break;
    }
    placed.push(node.box);
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const pushEdge = (a: string, b: string, n: number, kind: 'link' | 'mention') => {
    const from = byId.get(a);
    const to = byId.get(b);
    if (!from || !to) return;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    edges.push({
      a, b, n, kind,
      x1: from.x + (dx / dist) * from.r, y1: from.y + (dy / dist) * from.r,
      x2: to.x - (dx / dist) * to.r, y2: to.y - (dy / dist) * to.r,
    });
  };
  data.links.forEach((link) => pushEdge(link.a, link.b, link.n, 'link'));
  data.speakers.forEach((mention) => pushEdge(mention.bug, mention.speaker, mention.n, 'mention'));

  return {width: MAP.width, height: MAP.height, nodes, edges};
}

/** Speaker mentions with n=1 stay hidden until a node they touch is chosen. */
export function visibleMapEdges(edges: MapEdge[], selected: {kind: 'bug' | 'speaker'; id: string} | null) {
  return edges.filter((edge) => {
    if (edge.kind !== 'mention' || edge.n !== 1) return true;
    return selected !== null && (edge.a === selected.id || edge.b === selected.id);
  });
}

/** The biggest bug intersections, largest shared-turn count first. Deterministic ties. */
export function topIntersections(links: BugLink[], bugs: Bug[], count: number) {
  return [...links]
    .sort((a, b) => b.n - a.n || a.a.localeCompare(b.a) || a.b.localeCompare(b.b))
    .slice(0, count)
    .map((link) => `${bugName(link.a, bugs)} × ${bugName(link.b, bugs)} (${link.n})`);
}

function connectionsFor(node: {kind: 'bug' | 'speaker'; id: string}, data: BugsData) {
  if (node.kind === 'bug') {
    const links = data.links
      .filter((link) => link.a === node.id || link.b === node.id)
      .map((link) => ({who: bugName(link.a === node.id ? link.b : link.a, data.bugs), n: link.n}))
      .sort((a, b) => b.n - a.n || a.who.localeCompare(b.who));
    const raisedBy = data.speakers
      .filter((mention) => mention.bug === node.id)
      .map((mention) => ({who: displayName(mention.speaker), n: mention.n}))
      .sort((a, b) => b.n - a.n || a.who.localeCompare(b.who));
    return {links, raisedBy, raised: [] as {who: string; n: number}[]};
  }
  const raised = data.speakers
    .filter((mention) => mention.speaker === node.id)
    .map((mention) => ({who: bugName(mention.bug, data.bugs), n: mention.n}))
    .sort((a, b) => b.n - a.n || a.who.localeCompare(b.who));
  return {links: [] as {who: string; n: number}[], raisedBy: [] as {who: string; n: number}[], raised};
}

export type BugsView = 'timeline' | 'map' | 'assigned';

export function BugsApp({
  turns,
  currentTime,
  onSeek,
  openBug,
  presentation = false,
  initialView = 'timeline',
}: StudioAppProps & {
  openBug?: {id: string; request: number} | null;
  presentation?: boolean;
  initialView?: BugsView;
}) {
  const data = bugsData;
  const [assignments, setAssignments] = useState(() => readAssignments(data.bugs));
  const [view, setView] = useState<BugsView>(initialView);
  const [table, setTable] = useState(false);
  const [selectedBug, setSelectedBug] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<{kind: 'bug' | 'speaker'; id: string} | null>(null);

  useEffect(() => {
    if (presentation) {
      setView(initialView);
      setTable(false);
    }
  }, [presentation, initialView]);

  useEffect(() => {
    if (openBug && data.bugs.some((bug) => bug.id === openBug.id)) {
      setSelectedBug(openBug.id);
      if (!presentation) {
        setView('timeline');
        setTable(false);
      }
    }
  }, [openBug, data, presentation]);

  const hearingEnd = Math.max(1, ...turns.map((turn) => turn.end));
  const rows = useMemo(() => (data ? orderedBugs(data.bugs) : []), [data]);
  const map = useMemo(() => (data ? mindMapLayout(data) : null), [data]);
  const playheadBug = useMemo(() => (data ? currentBugId(data.bugs, data.hits, currentTime) : null), [data, currentTime]);

  const connected = useMemo(() => {
    if (!data || !selectedNode) return null;
    const set = new Set<string>([selectedNode.id]);
    if (selectedNode.kind === 'bug') {
      data.links.forEach((link) => {
        if (link.a === selectedNode.id) set.add(link.b);
        if (link.b === selectedNode.id) set.add(link.a);
      });
      data.speakers.forEach((mention) => {
        if (mention.bug === selectedNode.id) set.add(mention.speaker);
      });
    } else {
      data.speakers.forEach((mention) => {
        if (mention.speaker === selectedNode.id) set.add(mention.bug);
      });
    }
    return set;
  }, [data, selectedNode]);

  if (!data || !map) {
    return null;
  }

  const detail = assignedBug(rows.find((bug) => bug.id === (selectedBug ?? playheadBug)) ?? rows[0], assignments);
  const changeOwner = (id: string, owner: string) => {
    const next = reassignBug(data.bugs, assignments, id, owner);
    setAssignments(next);
    writeAssignments(next);
  };
  const bugLabel = (id: string) => {
    const bug = data.bugs.find((item) => item.id === id);
    return bug ? <span className="bug-label"><BugIcon icon={bug.icon}/>{bug.short}<LevelChip level={bug.level}/></span> : id;
  };
  const places = countHits(detail.id, data.hits).sort((a, b) => a.at - b.at);
  const axisStops = [0, 0.25, 0.5, 0.75, 1];
  const bottom = TL.top + rows.length * TL.rowH;

  const fade = (id: string) => (connected && !connected.has(id) ? ' faded' : '');
  const fadeEdge = (a: string, b: string) => (connected && (!connected.has(a) || !connected.has(b)) ? ' faded' : '');

  const selectNode = (kind: 'bug' | 'speaker', id: string) => {
    setSelectedNode({kind, id});
    if (kind === 'bug') setSelectedBug(id);
  };

  const nodeKey = (kind: 'bug' | 'speaker', id: string) => (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectNode(kind, id);
    }
  };

  const timelineChart = (
    <svg className="bugs-svg" viewBox={`0 0 ${TL.width} ${bottom + 8}`} role="img" aria-label="Timeline of where each bug comes up in the hearing">
      {axisStops.map((stop) => {
        const x = TL.left + stop * (TL.right - TL.left);
        return <text key={stop} className="bugs-axis" x={x} y={TL.axisY} textAnchor="middle">{formatClock(stop * hearingEnd)}</text>;
      })}
      {rows.map((bug, index) => {
        const rowY = TL.top + index * TL.rowH + TL.rowH / 2;
        const hits = countHits(bug.id, data.hits).sort((a, b) => a.at - b.at);
        const isSelected = bug.id === detail.id;
        const isCurrent = bug.id === playheadBug;
        return (
          <g className={`bugs-row${isSelected ? ' selected' : ''}`} key={bug.id}>
            {isCurrent && <rect className="current-row" x={4} y={rowY - TL.rowH / 2 + 2} width={TL.width - 8} height={TL.rowH - 4} />}
            <rect className="row-box" x={4} y={rowY - TL.rowH / 2 + 2} width={TL.left - 8} height={TL.rowH - 4} />
            <g
              role="button"
              tabIndex={0}
              aria-label={`${bug.id}, ${bug.short}, level ${bug.level}, ${bug.count} hits${isCurrent ? ', nearest the playhead' : ''}`}
              aria-current={isCurrent || undefined}
              onClick={() => setSelectedBug(bug.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedBug(bug.id);
                }
              }}
            >
              <BugIcon icon={bug.icon} x={12} y={rowY - 12} width={22} height={22}/>
              <text className="bugs-row-id" x={42} y={rowY - 2}>{bug.id}</text>
              <text className="bugs-row-short" x={42} y={rowY + 12}>{bug.short}</text>
              <g transform={`translate(${TL.left - 66},${rowY - 12})`}><LevelChip level={bug.level} svg/></g>
            </g>
            <line className="bugs-track" x1={TL.left} y1={rowY} x2={TL.right} y2={rowY} />
            {hits.map((hit, hitIndex) => (
              <circle
                key={hit.id + bug.id}
                className={`bugs-hit level-${bug.level}`}
                cx={xFor(hit.at, hearingEnd)}
                cy={rowY}
                r={5}
                role="button"
                tabIndex={0}
                aria-label={`Play ${ordinal(hit.visit[bug.id] ?? hitIndex + 1)} time ${bug.short} comes up, ${formatClock(hit.at)}`}
                onClick={() => { setSelectedBug(bug.id); onSeek(hit.at); }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedBug(bug.id);
                    onSeek(hit.at);
                  }
                }}
              >
                <title>{`${ordinal(hit.visit[bug.id] ?? hitIndex + 1)} · ${formatClock(hit.at)} · ${hit.speakers.map(displayName).join(', ')}`}</title>
              </circle>
            ))}
            <text className="bugs-count" x={TL.right + 12} y={rowY + 4} textAnchor="start">{bug.count}</text>
          </g>
        );
      })}
      <line className="bugs-playhead" x1={xFor(currentTime, hearingEnd)} y1={TL.axisY + 6} x2={xFor(currentTime, hearingEnd)} y2={bottom}>
        <title>{`Playhead ${formatClock(currentTime)}`}</title>
      </line>
    </svg>
  );

  const detailCard = (
    <section className="chart-card bug-detail" aria-labelledby="bug-detail-title">
      <div className="section-title">
        <h3 id="bug-detail-title" className="bug-label"><BugIcon icon={detail.icon}/>{detail.id} · {detail.short}</h3>
        <span><LevelChip level={detail.level}/> · {detail.count} {detail.count === 1 ? 'hit' : 'hits'}</span>
      </div>
      <p className="bug-owner">Assigned to {JUSTICE_NAMES[detail.owner]} · {detail.why}</p>
      <p className="bug-what">{detail.bug}</p>
      <p className="bug-patch"><strong>Patch.</strong> {detail.patch}</p>
      <ol className="bug-places">
        {places.map((hit, hitIndex) => {
          const nth = hit.visit[detail.id] ?? hitIndex + 1;
          return (
            <li key={hit.id}>
              <button type="button" onClick={() => onSeek(hit.at)} aria-label={`Play ${ordinal(nth)} time ${detail.short} comes up at ${formatClock(hit.at)}`}>
                <span className="ord">{ordinal(nth)}</span>
                <span className="at">{formatClock(hit.at)}</span>
                <span className="who">{hit.speakers.map(displayName).join(', ')}</span>
                <span className="quote">{firstSentence(hit.text)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );

  const mindMap = (
    <>
      <div className="map-intersections">Biggest intersections: {[...data.links].sort((a, b) => b.n - a.n || a.a.localeCompare(b.a) || a.b.localeCompare(b.b)).slice(0, 3).map((link) => <div key={`${link.a}-${link.b}`}>{bugLabel(link.a)} × {bugLabel(link.b)} ({link.n})</div>)}</div>
      <svg className="bugs-svg bugs-map" viewBox={`0 -24 ${map.width} ${map.height + 46}`} role="img" aria-label="Mind map of bugs and speakers">
        {visibleMapEdges(map.edges, selectedNode).map((edge) => (
          <line
            key={`${edge.a}-${edge.b}-${edge.kind}`}
            className={`map-edge ${edge.kind}${fadeEdge(edge.a, edge.b)}`}
            x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2}
            strokeWidth={edge.kind === 'link' ? 1.2 + 1.1 * edge.n : 1 + 0.9 * edge.n}
          />
        ))}
        {map.nodes.map((node) => {
          const level = node.kind === 'bug' ? data.bugs.find((bug) => bug.id === node.id)?.level ?? 'P2' : null;
          return (
            <g
              key={node.id}
              className={`map-node ${node.kind}${fade(node.id)}${selectedNode?.id === node.id ? ' selected' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`${node.kind === 'bug' ? 'Bug' : 'Speaker'} ${node.label}`}
              onClick={() => selectNode(node.kind, node.id)}
              onKeyDown={nodeKey(node.kind, node.id)}
            >
              <circle cx={node.x} cy={node.y} r={node.r} className={level ? `level-${level}` : 'speaker-node'} />
              {node.kind === 'bug' && node.r >= 13 && <BugIcon icon={data.bugs.find((bug) => bug.id === node.id)!.icon} x={node.x - 7} y={node.y - 13} width={14} height={14} className="map-bug-icon"/>}
              <text className="map-count" x={node.x} y={node.y + (node.kind === 'bug' && node.r >= 13 ? 12 : 4)} textAnchor="middle">{node.count}</text>
              <text className="map-label" x={node.labelX} y={node.labelY + 4} textAnchor={node.anchor}>{node.label}</text>
              {level && <g transform={`translate(${node.anchor === 'end' ? node.labelX - 56 : node.anchor === 'middle' ? node.labelX - 28 : node.labelX},${node.labelY + 10})`}><LevelChip level={level} svg/></g>}
            </g>
          );
        })}
      </svg>
      <section className="chart-card map-connections" aria-labelledby="map-connections-title">
        <div className="section-title">
          <h3 id="map-connections-title">{selectedNode ? <>{selectedNode.kind === 'bug' ? bugLabel(selectedNode.id) : displayName(selectedNode.id)} — connections</> : 'Connections'}</h3>
          <span>{selectedNode ? 'faded items are not connected' : 'choose a node'}</span>
        </div>
        {selectedNode ? (() => {
          const c = connectionsFor(selectedNode, data);
          return (
            <div className="connection-groups">
              {c.links.length > 0 && (
                <div><strong>Linked to</strong><ul>{c.links.map((link) => <li key={link.who}>{bugLabel(data.bugs.find((bug) => bug.short === link.who)!.id)} — {link.n} shared {link.n === 1 ? 'turn' : 'turns'}</li>)}</ul></div>
              )}
              {c.raisedBy.length > 0 && (
                <div><strong>Raised by</strong><ul>{c.raisedBy.map((mention) => <li key={mention.who}>{mention.who} — {mention.n} {mention.n === 1 ? 'time' : 'times'}</li>)}</ul></div>
              )}
              {c.raised.length > 0 && (
                <div><strong>Raised</strong><ul>{c.raised.map((mention) => <li key={mention.who}>{bugLabel(data.bugs.find((bug) => bug.short === mention.who)!.id)} — {mention.n} {mention.n === 1 ? 'time' : 'times'}</li>)}</ul></div>
              )}
            </div>
          );
        })() : <p className="empty-connections">Choose a bug or a speaker on the map to list its connections.</p>}
      </section>
    </>
  );

  const tableView = (
    <>
      <section className="chart-card" aria-labelledby="bugs-table-title">
        <div className="section-title"><h3 id="bugs-table-title">Bugs</h3><span>{data.bugs.length} tracked</span></div>
        <div className="table-wrap"><table>
          <thead><tr><th>ID</th><th>Level</th><th>Name</th><th>Hits</th><th>What it is</th></tr></thead>
          <tbody>{rows.map((bug) => <tr key={bug.id}><th>{bug.id}</th><td><LevelChip level={bug.level}/></td><td>{bugLabel(bug.id)}</td><td>{bug.count}</td><td className="wrap">{bug.title}</td></tr>)}</tbody>
        </table></div>
      </section>
      <section className="chart-card" aria-labelledby="links-table-title">
        <div className="section-title"><h3 id="links-table-title">Intersections</h3><span>{data.links.length} pairs</span></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Bug A</th><th>Bug B</th><th>Shared turns</th></tr></thead>
          <tbody>{[...data.links].sort((a, b) => b.n - a.n || a.a.localeCompare(b.a) || a.b.localeCompare(b.b)).map((link) => (
            <tr key={`${link.a}-${link.b}`}><th>{bugLabel(link.a)}</th><td>{bugLabel(link.b)}</td><td>{link.n}</td></tr>
          ))}</tbody>
        </table></div>
      </section>
      <section className="chart-card" aria-labelledby="mentions-table-title">
        <div className="section-title"><h3 id="mentions-table-title">Raised by</h3><span>{data.speakers.length} mentions</span></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Speaker</th><th>Bug</th><th>Times</th></tr></thead>
          <tbody>{[...data.speakers].sort((a, b) => displayName(a.speaker).localeCompare(displayName(b.speaker)) || b.n - a.n).map((mention) => (
            <tr key={`${mention.speaker}-${mention.bug}`}><th>{displayName(mention.speaker)}</th><td>{bugLabel(mention.bug)}</td><td>{mention.n}</td></tr>
          ))}</tbody>
        </table></div>
      </section>
    </>
  );

  return (
    <div className={`analysis-app-shell bugs-app${presentation ? ' presentation' : ''}`}>
      <div className="app-layout">
        <header className="app-heading">
          <div><p className="eyebrow">CODE REVIEW · {data.bugs.length} BUGS · {data.hits.length} HITS</p><h1>{view === 'assigned' ? 'Who owns each bug' : view === 'map' ? 'Bugs and who raised them' : 'Where the bugs keep surfacing'}</h1></div>
          {!presentation && (
            <button className="table-toggle" type="button" aria-pressed={table} onClick={() => {setTable(!table); if (view === 'assigned') setView('timeline');}}>
              {table ? 'Chart view' : 'Table view'}
            </button>
          )}
        </header>

        {!presentation && (
        <div className="filter-row" aria-label="Bug map controls">
          <fieldset className="segmented"><legend>View</legend>
            <button type="button" aria-pressed={view === 'timeline'} onClick={() => setView('timeline')}>Where they come up</button>
            <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}>Mind map</button>
            <button type="button" aria-pressed={view === 'assigned'} onClick={() => {setView('assigned'); setTable(false);}}>Assigned to</button>
          </fieldset>
          {Object.keys(assignments).length > 0 && <button type="button" className="table-toggle" onClick={() => {setAssignments({}); writeAssignments({});}}>Reset</button>}
        </div>
        )}

        <div className="legend" aria-label="Level legend">
          {LEVEL_ORDER.map((level) => <span key={level}><LevelChip level={level}/>{data.levels[level].name} · {data.levels[level].means}</span>)}
          {view === 'map' && <span><i className="bugs-chip speaker" />Speaker</span>}
        </div>

        {view === 'assigned' ? <>
          <div className="bug-assignments">{JUSTICES.map((justice) => {
            const owned = rows.map((bug) => assignedBug(bug, assignments)).filter((bug) => bug.owner === justice);
            return <section className="chart-card justice-bugs" key={justice} aria-label={`Bugs assigned to ${JUSTICE_NAMES[justice]}`}>
              <header><img src={speakers[justice].photo} alt="" width={48} height={48}/><h3>{JUSTICE_NAMES[justice]}</h3></header>
              {owned.length ? owned.map((bug) => <div className="assigned-bug" key={bug.id}>
                <button type="button" className="bug-name-button" onClick={() => setSelectedBug(bug.id)}>{bugLabel(bug.id)}</button>
                <p>{bug.why}</p>
                {!presentation && <label>Assign {bug.short} to<select value={bug.owner} onChange={(event) => changeOwner(bug.id, event.target.value)}>{JUSTICES.map((id) => <option key={id} value={id}>{JUSTICE_NAMES[id]}</option>)}</select></label>}
              </div>) : <p>No bugs assigned</p>}
            </section>;
          })}</div>
          {detailCard}
        </> : table ? tableView : view === 'timeline' ? (
          <>
            <section className="chart-card bugs-timeline-card" aria-labelledby="bugs-timeline-title">
              <div className="section-title"><h3 id="bugs-timeline-title">Where they come up</h3><span>Click a mark to play it</span></div>
              <div className="bugs-chart-scroll">{timelineChart}</div>
            </section>
            {detailCard}
          </>
        ) : (
          <section className="chart-card bugs-map-card" aria-labelledby="bugs-map-title">
            <div className="section-title"><h3 id="bugs-map-title">Mind map</h3><span>Click a node for its connections</span></div>
            {mindMap}
          </section>
        )}
      </div>
    </div>
  );
}
