import React from 'react';
import bench from './bench.json';
import {sourceById} from './config';
import {DuScoreboard} from './duScoreboard';
import {DU_ROWS, type DuKind} from './duScore';
import {Cell, Column, Desktop, Row, Window, WindowStack} from './primitives';
import {ease} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
const longest = Math.max(...bench.map((j) => j.minutes));
const most = Math.max(...bench.flatMap((j) => [j.owners, j.states]));
const COLS = '180px 170px 330px 64px 64px 120px';

/** How often a justice used each phrasing of Heller's test by `hearing` seconds. */
function phrasing(id: string, hearing: number) {
  const n = (kinds: DuKind[]) => DU_ROWS.filter((r) => r.speaker === id && kinds.includes(r.kind) && r.time <= hearing).length;
  return {and: n(['AND']), or: n(['OR', 'ANDOR']), ud: n(['UD']), fix: n(['SELFFIX'])};
}

/** How long each justice spoke, and which side got the harder questions. The justice he names lights up. */
export function BenchScene({interjection, ms, words, tokens}: Props) {
  const said = tokens.flatMap((t, i) => {
    const j = bench.find((x) => t.startsWith(x.name));
    return j && words[i] && words[i][0] * 1000 <= ms ? [j.id] : [];
  }).at(-1);
  const grow = ease(ms / 1600);
  const hearing = interjection.at ?? 0;
  return (
    <Desktop workspace="tests" status="leanings + speaking time" source={sourceById('argument_audio')}
      footerMeta={{eyebrow: 'TWO AI READERS AGREED', title: 'A read of the questions', detail: 'A hard question is not a vote.'}}>
      <WindowStack ms={ms}>
        <Window slot="left-main" title="bench.chart" enterAt={0} enterMode="scan" active>
          <Column gap={4} grow>
            <Cell id="bench-head">
              <Row columns={COLS} gap={12} align="end">
                <span className="bench-text" />
                <span className="bench-text gold">Minutes</span>
                <div className="lean-head">
                  <span className="bench-text lean-owners">tough on gun owners</span>
                  <span className="bench-text lean-states">tough on the States</span>
                </div>
                <span className="bench-text phrase-head">and</span>
                <span className="bench-text phrase-head">or</span>
                <span className="bench-text phrase-head">unusually dangerous</span>
              </Row>
            </Cell>
            {bench.map((j) => {
              const p = phrasing(j.id, hearing);
              return (
                <Cell id={'bench-' + j.id} key={j.id}>
                  <div className={'bench-row' + (j.id === said ? ' on' : '')} data-bench-justice={j.id} data-du-and={p.and} data-du-or={p.or} data-du-ud={p.ud} data-du-fix={p.fix}>
                    <Row columns={COLS} gap={12} align="center">
                      <span className="bench-text">{j.name}</span>
                      <Bar size={(j.minutes / longest) * grow} color="#f0a93c" label={j.minutes.toFixed(1)} />
                      <Lean owners={j.owners} states={j.states} grow={grow} />
                      <Count n={p.and} />
                      <Count n={p.or} fix={p.fix > 0} />
                      <Count n={p.ud} />
                    </Row>
                  </div>
                </Cell>
              );
            })}
            {hearing >= DU_ROWS.filter((r) => r.kind === 'SELFFIX').reduce((m, r) => Math.max(m, r.time), 0) && (
              <Cell id="bench-read">
                <p className="bench-read"><b className="fix-mark">●</b> corrected themselves toward "or": both are tough on gun owners. "Unusually dangerous" came from both sides, in questions about Cook County's test.</p>
              </Cell>
            )}
          </Column>
        </Window>
        <Window slot="right-dock" title="dangerous and unusual" enterAt={0} enterMode="snap">
          <DuScoreboard hearing={hearing} />
        </Window>
      </WindowStack>
    </Desktop>
  );
}

/** One lean bar: hard questions for the gun owners grow left of center, for the States right of it. */
function Lean({owners, states, grow}: {owners: number; states: number; grow: number}) {
  const half = 110;
  return (
    <Row columns="44px 220px 44px" gap={6} align="center">
      <span className="bench-text lean-n">{owners || ''}</span>
      <svg viewBox={`0 0 ${half * 2} 24`} width={half * 2} height={24} aria-hidden="true">
        <rect x={half - (owners / most) * half * grow} width={(owners / most) * half * grow} height={24} rx={4} fill="#e05566" />
        <rect x={half} width={(states / most) * half * grow} height={24} rx={4} fill="#2f9fc9" />
        <line x1={half} x2={half} y1={-4} y2={28} stroke="#cfc3ae" strokeOpacity={0.5} strokeWidth={2} />
      </svg>
      <span className="bench-text">{states || ''}</span>
    </Row>
  );
}

function Count({n, fix = false}: {n: number; fix?: boolean}) {
  return <span className={'bench-text phrase-n' + (n ? '' : ' zero')}>{n || '·'}{fix && <b className="fix-mark"> ●</b>}</span>;
}

function Bar({size, color, label}: {size: number; color: string; label: string}) {
  return (
    <Row columns="1fr 70px" gap={12} align="center">
      <svg viewBox="0 0 400 24" width="100%" height={24} preserveAspectRatio="none" aria-hidden="true"><rect width={size * 400} height={24} rx={4} fill={color} /></svg>
      <span className="bench-text">{label}</span>
    </Row>
  );
}
