import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, Source, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
type Group = 'handgun' | 'expanding' | 'fmj';

export const WALLS_LINE = 'Justices, Ms. Prelogar says these rifles blast through walls';

// The table from the Gunsite "Call-Out Bag" test by U.S. Customs staff (2003 ar15.com repost).
// Every load reached the fourth wall (exterior wall #2); "exited" means it went out through it.
// Use the table, not the repost's summary, which contradicts it (research/overpenetration_sources.md).
const LOADS: {label: string; group: Group; exited: boolean}[] = [
  {label: '.22 LR 40 gr', group: 'handgun', exited: false},
  {label: '9mm 147 gr JHP · 948 fps', group: 'handgun', exited: false},
  {label: '9mm 147 gr JHP · 1004 fps', group: 'handgun', exited: true},
  {label: '.40 S&W 180 gr FMJ', group: 'handgun', exited: true},
  {label: '.40 S&W 180 gr JHP', group: 'handgun', exited: true},
  {label: '.45 ACP 230 gr FMJ', group: 'handgun', exited: false},
  {label: '.45 ACP 230 gr JHP', group: 'handgun', exited: true},
  {label: '.223 55 gr soft point', group: 'expanding', exited: false},
  {label: '.223 55 gr hollow point', group: 'expanding', exited: false},
  {label: '.223 55 gr FMJ', group: 'fmj', exited: true},
];

const CUES: Record<Group, string> = {handgun: 'Four of the seven', expanding: 'Neither expanding', fmj: 'Full-metal-jacket'};
const STATS: {group: Group; label: string; value: string}[] = [
  {group: 'handgun', label: 'handgun loads', value: '4 of 7 exited'},
  {group: 'expanding', label: 'expanding .223', value: '0 of 2 exited'},
  {group: 'fmj', label: 'FMJ .223', value: '1 of 1 exited'},
];

const RED = '#e0545c';
const PART = '#8fa3b5';
const WALL = '#4a5a68';
const LABEL_W = 350;
// Walls stood 8, 16, 24 and 39 feet from the shooter (test write-up, items A-D).
const WALL_FT = [8, 16, 24, 39];
const WALL_X = WALL_FT.map((ft) => 380 + ft * 15.5);
const EXIT_X = 1080;
const ROW_H = 40;

function WallChart({ms, cue, wallsAt}: {ms: number; cue: Record<Group, number>; wallsAt: number}) {
  const top = 46;
  // The ten loads come in one by one while he sets up the test, then the walls go up.
  const introEnd = Number.isFinite(wallsAt) ? Math.max(1500, wallsAt - 300) : 6000;
  const labelAt = (i: number) => 400 + (i * (introEnd - 400)) / LOADS.length;
  const h = top + LOADS.length * ROW_H + 44;
  const wallsOn = ease((ms - wallsAt + 150) / 520);
  return (
    <svg viewBox={`0 0 1100 ${h}`} width={1100} height={h} role="img" aria-label="Four-wall penetration test">
      {wallsOn > 0 && <g data-sfx="walls-in" />}
      {WALL_X.map((x, i) => (
        <g key={x} opacity={0.25 + 0.75 * wallsOn}>
          <rect x={x - 9} y={top - 6} width={18} height={LOADS.length * ROW_H + 8} rx={3} fill={WALL} />
          <text x={x} y={top - 16} textAnchor="middle" fontSize={20} fill="#cfc3ae" fontFamily="IBM Plex Mono, monospace">
            {i < 2 ? `int ${i + 1}` : `ext ${i - 1}`}
          </text>
        </g>
      ))}
      {[
        {x: (WALL_X[0] + WALL_X[2]) / 2, label: 'house 1'},
        {x: WALL_X[3], label: 'house 2'},
      ].map((house) => (
        <text key={house.label} x={house.x} y={h - 8} textAnchor="middle" fontSize={20} fill="#a8bccd" opacity={0.25 + 0.75 * wallsOn} fontFamily="IBM Plex Mono, monospace">
          {house.label}
        </text>
      ))}
      <text x={EXIT_X - 4} y={top - 16} textAnchor="end" fontSize={20} fill={RED} opacity={0.25 + 0.75 * wallsOn} fontFamily="IBM Plex Mono, monospace">
        out
      </text>
      {LOADS.map((load, i) => {
        const y = top + i * ROW_H + ROW_H / 2;
        const p = ease((ms - cue[load.group]) / 1100);
        const end = load.exited ? EXIT_X - 14 : WALL_X[3];
        const x2 = LABEL_W + 20 + (end - LABEL_W - 20) * p;
        const color = load.exited ? RED : PART;
        const sep = i === 7;
        return (
          <g key={load.label}>
            {sep && <line x1={0} x2={1100} y1={y - ROW_H / 2} y2={y - ROW_H / 2} stroke="#6b7a88" strokeDasharray="6 6" />}
            <text x={LABEL_W} y={y + 7} textAnchor="end" fontSize={20} fill={p > 0 ? '#f1e6d2' : '#8b98a3'} opacity={ease((ms - labelAt(i)) / 360)} fontFamily="IBM Plex Mono, monospace">
              {load.label}
            </text>
            {p > 0 && (
              <>
                <line x1={LABEL_W + 20} x2={x2} y1={y} y2={y} stroke={color} strokeWidth={5} strokeLinecap="round" />
                {p >= 1 && !load.exited && <circle cx={WALL_X[3]} cy={y} r={9} fill={PART} stroke="#0f1b26" strokeWidth={2} />}
                {p >= 1 && load.exited && <path d={`M${EXIT_X - 14} ${y - 10} L${EXIT_X + 4} ${y} L${EXIT_X - 14} ${y + 10} Z`} fill={RED} />}
                {p >= 1 && (() => {
                  // Tracer: a round keeps crossing the walls on its row, out through the last wall when it exited.
                  const loop = 2400;
                  const u = (((ms - cue[load.group] - 1100 + i * 170) % loop) + loop) % loop / loop;
                  const tx = LABEL_W + 20 + (end - LABEL_W - 20) * u;
                  return <circle cx={tx} cy={y} r={5} fill={load.exited ? '#ffd1d4' : '#d9e3ec'} opacity={0.9 - 0.5 * u} />;
                })()}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function WallsScene({ms, words, tokens}: Props) {
  const cue = Object.fromEntries((Object.keys(CUES) as Group[]).map((g) => [g, phraseAt(tokens, words, CUES[g])])) as Record<Group, number>;
  const wallsAt = phraseAt(tokens, words, 'two interior walls');
  const barrelAt = phraseAt(tokens, words, 'did not report barrel length');
  const bulletAt = phraseAt(tokens, words, 'The bullet decides');
  const sources = ['wall_test_gunsite', 'rifleman_2014'].map(sourceById).filter((s): s is Source => Boolean(s));
  const late = ms >= barrelAt - 150;
  const current = STATS.filter((s) => ms >= cue[s.group] - 150).pop();

  return (
    <Desktop workspace="tests" status={late ? 'Barrel length: not reported' : 'Four-wall test'} source={sources}>
      <WindowStack ms={ms}>
        <Window slot="full" title="wall_test.csv" enterAt={0} enterMode="scan" active>
          <Row columns="1100px 1fr" gap={28} grow>
            <Cell id="walls-chart" align="center" justify="center" revealAt={0} ms={ms} fadeDuration={400}>
              <WallChart ms={ms} cue={cue} wallsAt={wallsAt} />
            </Cell>
            <Column gap={12} grow>
              <Cell id="walls-title">
                <FitText scene="walls" text="Exited the 4th wall" maxWidth={520} maxHeight={56} size={38} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              {STATS.map((s) => (
                <Cell id={'walls-stat-' + s.group} key={s.group} revealAt={cue[s.group] - 150} ms={ms} fadeDuration={400}>
                  <div className={'feature-row' + (s === current && !late ? ' on' : ' done')}>
                    <span>{s.value}</span>
                    <small>{s.label}</small>
                  </div>
                </Cell>
              ))}
              <Cell id="walls-barrel" revealAt={barrelAt - 150} ms={ms} fadeDuration={400}>
                <div className="piston-absent">
                  <span>barrel length</span>
                  <small>not reported · no short-barrel test found</small>
                </div>
              </Cell>
              <Cell id="walls-bullet" revealAt={bulletAt - 150} ms={ms} fadeDuration={400}>
                <div className="feature-row on">
                  <span>the bullet decides</span>
                </div>
              </Cell>
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
