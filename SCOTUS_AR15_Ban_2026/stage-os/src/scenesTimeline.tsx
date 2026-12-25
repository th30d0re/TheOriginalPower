import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import laws from './scorecard.json';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
type Law = (typeof laws)[number];
type Tag = {id: string; text: string; dy?: number};
type Step = {say: string; heading: string; count: string; lit: (l: Law) => boolean; tags?: Tag[]};

const only = (...ids: string[]) => (l: Law) => ids.includes(l.id);
const four: Tag[] = [{id: 'B7', text: 'Georgia 1837'}, {id: 'W9', text: 'Nebraska 1858', dy: -88}, {id: 'W6', text: 'New York and Vermont 1849', dy: -44}];

export const TIMELINE_SETS: {match: string; steps: Step[]}[] = [
  {match: "Let's run the three filters", steps: [
    {say: 'Run the', heading: 'All the laws and cases, by date', count: '91', lit: () => true},
    {say: 'regulates possession', heading: 'Filter 1: regulates possession', count: '45', lit: (l) => l.possession},
    {say: 'like sixteen seventy', heading: 'Trap-gun rules: owning the gun stayed legal', count: '2', lit: only('C1', 'C6'), tags: [{id: 'C1', text: 'New Plymouth 1670'}, {id: 'C6', text: 'New Jersey 1771', dy: -44}]},
    {say: 'inside the seventeen', heading: 'Filter 2: inside either window', count: '33', lit: (l) => Boolean(l.window)},
    {say: 'All twenty-nine state', heading: '29 state machine-gun laws, D.C., and the NFA', count: '31', lit: (l) => l.id.startsWith('M'), tags: [{id: 'M31', text: '1925–1934: outside both'}]},
    {say: 'race-neutral in', heading: 'Filter 3: race-neutral in the opened text', count: '85', lit: (l) => l.neutral},
    {say: 'That removes', heading: 'Removed: racial statutes and 2 vague references', count: '6', lit: (l) => !l.neutral},
  ]},
  {match: 'Intersect all three filters', steps: [
    {say: 'Intersect all', heading: 'What passes all three filters', count: '4', lit: only('B7', 'W5', 'W6', 'W9'), tags: four},
    {say: 'leaving three', heading: 'Georgia drops out: struck down in Nunn', count: '3', lit: only('W5', 'W6', 'W9'), tags: four.slice(1)},
    {say: 'leaving two', heading: 'Nebraska drops out: only with intent to assault', count: '2', lit: only('W5', 'W6'), tags: four.slice(2)},
    {say: 'Neither reached', heading: 'Both are about slungshots. Neither reached a firearm.', count: '2', lit: only('W5', 'W6'), tags: four.slice(2)},
  ]},
];

export const TIMELINE_W = 1580;
const H = 430, BASE = 372, R = 10, STEP = 22;
// Empty centuries are cut out. Inside each piece the years are to scale.
export const PIECES = [
  {from: 0, to: 0, x: 45, w: 30, ends: ['no date']},
  {from: 1328, to: 1616, x: 165, w: 265, ends: ['1328', '1616']},
  {from: 1670, to: 1801, x: 500, w: 230, ends: ['1670', '1801']},
  {from: 1813, to: 1871, x: 800, w: 330, ends: ['1813', '1871']},
  {from: 1877, to: 1895, x: 1190, w: 100, ends: ['1877', '1895']},
  {from: 1925, to: 1934, x: 1350, w: 205, ends: ['1925', '1934']},
];
const WINDOWS = [{name: '1791 window', key: '1791', piece: 2}, {name: '1868 window', key: '1868', piece: 3}];

/** Dots sit on their year and stack up when they would touch. */
export const DOTS = laws.reduce<{law: Law; x: number; y: number}[]>((done, law) => {
  const year = ['C10', 'C11'].includes(law.id) ? 0 : law.year; // two references in a brief name no dated law
  const p = PIECES.find((q) => year >= q.from && year <= q.to)!;
  const x = p.x + (p.to > p.from ? ((year - p.from) / (p.to - p.from)) * p.w : p.w / 2);
  let y = BASE - R - 4;
  while (done.some((d) => Math.hypot(d.x - x, d.y - y) < STEP - 0.5)) y -= 2;
  return [...done, {law, x, y}];
}, []);

/** The 91 laws and cases on a timeline. Each filter lights its dots when it is spoken. */
export function TimelineScene({interjection, ms, words, tokens}: Props) {
  const steps = (TIMELINE_SETS.find((s) => interjection.text.startsWith(s.match)) ?? TIMELINE_SETS[0]).steps
    .map((s, i) => ({...s, at: i ? phraseAt(tokens, words, s.say) : 0}));
  const now = [...steps].reverse().find((s) => ms >= s.at) ?? steps[0];
  const before = steps[steps.indexOf(now) - 1];
  const t = ease((ms - now.at) / 420);
  const intro = now === steps[0];
  return (
    <Desktop workspace="tests" status={`${now.count} of 91`} source={sourceById('docket')}
      footerMeta={{eyebrow: 'ONE DOT FOR EACH LAW OR CASE', title: 'By the year of the law or case', detail: 'Different date cutoffs shift a few dots.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="timeline.test" enterAt={0} enterMode="scan" active>
          <Column gap={14} grow>
            <Row columns="1fr 250px" gap={30} align="center">
              <Cell id="timeline-heading">
                <FitText scene="timeline" text={now.heading} maxWidth={1290} maxHeight={60} size={44} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              <Cell id="timeline-count"><span className="map-label gold">{now.count} of 91</span></Cell>
            </Row>
            <Cell id="timeline-dots">
              <svg viewBox={`0 0 ${TIMELINE_W} ${H}`} width={TIMELINE_W} height={H} role="img" aria-label={`Timeline: ${now.heading}, ${now.count} of 91`}>
                {WINDOWS.map((w) => {
                  const p = PIECES[w.piece];
                  return (
                    <g key={w.key}>
                      <rect x={p.x - 22} y={44} width={p.w + 44} height={BASE - 44} rx={8} fill="#4fc3e8" fillOpacity={0.1} stroke="#4fc3e8" strokeOpacity={0.55} strokeWidth={2} />
                      <text x={p.x + p.w / 2} y={30} textAnchor="middle" fontSize={28} fontFamily="IBM Plex Sans" fontWeight={600} fill="#8fd9ef">{w.name}</text>
                    </g>
                  );
                })}
                {PIECES.map((p, i) => (
                  <g key={p.x}>
                    <line x1={p.x - 22} x2={p.x + p.w + 22} y1={BASE} y2={BASE} stroke="#a8bccd" strokeWidth={3} />
                    {i > 0 && <path d={`M${p.x - 34} ${BASE + 9}l8 -18M${p.x - 44} ${BASE + 9}l8 -18`} stroke="#a8bccd" strokeWidth={2} fill="none" />}
                    {p.ends.length === 1 || p.w < 150
                      ? <text x={p.x + p.w / 2} y={BASE + 42} textAnchor="middle" fontSize={28} fontFamily="IBM Plex Mono" fill="#a8bccd">{p.ends.length === 1 ? p.ends[0] : `${p.ends[0]}–${p.ends[1].slice(2)}`}</text>
                      : p.ends.map((e, k) => <text key={e} x={p.x + k * p.w} y={BASE + 42} textAnchor={k ? 'end' : 'start'} fontSize={28} fontFamily="IBM Plex Mono" fill="#a8bccd">{e}</text>)}
                  </g>
                ))}
                {DOTS.map(({law, x, y}, i) => {
                  const on = now.lit(law) ? 1 : 0;
                  const was = before ? (before.lit(law) ? 1 : 0) : on;
                  const lit = was + (on - was) * t;
                  const enter = intro ? ease((ms - i * 12) / 300) : 1;
                  return (
                    <g key={law.id} data-law={law.id} data-lit={on} opacity={enter}>
                      <circle cx={x} cy={y - (1 - enter) * 40} r={R} fill="#33404d" />
                      <circle cx={x} cy={y - (1 - enter) * 40} r={R} fill="#f0a93c" opacity={lit} />
                    </g>
                  );
                })}
                {(now.tags ?? []).map((tag) => {
                  const d = DOTS.find((q) => q.law.id === tag.id)!;
                  const stack = Math.min(...DOTS.filter((q) => Math.abs(q.x - d.x) < 150).map((q) => q.y));
                  const y = Math.max(74, stack - 34 + (tag.dy ?? 0));
                  const width = tag.text.length * 15.5 + 20;
                  const left = Math.min(TIMELINE_W - width - 4, Math.max(4, d.x - width / 2));
                  return (
                    <g key={tag.id} opacity={t}>
                      <line x1={d.x} x2={d.x} y1={y + 10} y2={d.y - R} stroke="#f1e6d2" strokeWidth={2} />
                      <circle cx={d.x} cy={d.y} r={R + 4} fill="none" stroke="#f1e6d2" strokeWidth={3} />
                      <rect x={left} y={y - 28} width={width} height={40} rx={6} fill="#0f1a24" stroke="#f0a93c" strokeWidth={2} />
                      <text x={left + width / 2} y={y + 2} textAnchor="middle" fontSize={28} fontFamily="IBM Plex Sans" fontWeight={600} fill="#f1e6d2">{tag.text}</text>
                    </g>
                  );
                })}
              </svg>
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
