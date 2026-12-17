import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import lead from './chicagoLead.json';
import maps from './stateMaps.json';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
// Giffords grades on one scale: A green through F red. Connecticut gets an A, New Hampshire an F.
const COLORS: Record<string, string> = {Connecticut: '#3fb950', 'New Hampshire': '#e5484d'};
/** Gun-law fifths, strongest (A) to weakest (F). */
const GRADES = ['#3fb950', '#9ccc3d', '#e3c744', '#f08c3a', '#e5484d'];
const gradeColor = (grade: string) => GRADES['ABCDF'.indexOf(grade[0])] ?? '#8aa0b4';
const FIFTHS = ['#33404d', '#6b5638', '#a3712f', '#d79435', '#ffd27a'];

/** Connecticut beside New Hampshire, then every state by gun homicide, poverty and gun laws. */
export function StatesScene({ms, words, tokens}: Props) {
  const at = (phrase: string) => phraseAt(tokens, words, phrase);
  const acrossAt = at('Across the states'), lawsAt = at('The weak link');
  const across = ms >= acrossAt;
  const gradesAt = at('gives Connecticut');
  const rateAt: Record<string, number> = {'New Hampshire': at('New Hampshire had'), Connecticut: at('Connecticut had')};
  const restAt = 600;
  const rows = [...maps.newEngland.states].sort((p, q) => p.rate! - q.rate!)
    .map((s) => ({...s, at: rateAt[s.name] ?? restAt, color: COLORS[s.name] ?? '#8aa0b4'}));
  const panels = [
    {key: 'homicide', title: 'Gun homicide', note: '2020–2024', from: acrossAt},
    {key: 'poverty', title: 'Poverty', note: 'R 0.72, homicide', from: at('follows poverty')},
    {key: 'laws', title: 'Gun-law grade', note: 'A green to F red · R 0.29', from: lawsAt},
  ] as const;
  return (
    <Desktop workspace="tests" status={across ? 'lower 48 states' : 'Connecticut'} source={sourceById('cdc_state_homicide')}
      footerMeta={{eyebrow: 'CDC · CENSUS · GIFFORDS', title: 'Gun homicide by state', detail: '2 things that move together can have another cause.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title={across ? 'states.map' : 'new_england.map'} enterAt={0} enterMode="scan" active>
          <Column gap={18} grow>
            <Cell id="states-heading">
              <FitText scene="states" text={across ? 'Brighter means higher' : 'Gun homicides per 100,000 people, 2024'} maxWidth={1600} maxHeight={56} size={42} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            {across ? (
              <Row columns="1fr 1fr 1fr 300px" gap={26} grow align="center">
                {panels.map((p) => (
                  <Cell id={`states-${p.key}`} key={p.key} revealAt={p.from} ms={ms}>
                    <Column gap={12}>
                      <span className="map-label gold">{p.title}</span>
                      <svg viewBox={`0 0 ${maps.usa.width} ${maps.usa.height}`} width="100%" role="img" aria-label={`${p.title} by state`}>
                        {maps.usa.states.map((s) => <path key={s.name} d={s.d} fill={s[p.key] === null ? 'none' : (p.key === 'laws' ? GRADES : FIFTHS)[s[p.key]!]} stroke="#101820" strokeWidth={1} />)}
                      </svg>
                      <span className="crime-legend">{p.note}</span>
                    </Column>
                  </Cell>
                ))}
                <Cell id="states-lead" revealAt={at('follows poverty')} ms={ms}>
                  <Column gap={12}>
                    <span className="map-label gold">Chicago lead</span>
                    <svg viewBox={`0 0 ${lead.width} ${lead.height}`} width={204} height={249} role="img" aria-label="Childhood lead by Chicago neighborhood">
                      {lead.areas.map((a, i) => <path key={i} d={a.d} fill={a.fifth === null ? 'none' : FIFTHS[a.fifth]} stroke="#101820" strokeWidth={3} />)}
                    </svg>
                    <span className="crime-legend">R 0.88, shootings</span>
                  </Column>
                </Cell>
              </Row>
            ) : (
              <Row columns="500px 1fr" gap={60} grow align="center">
                <Cell id="new-england" align="center" justify="center">
                  <svg viewBox={`0 0 ${maps.newEngland.width} ${maps.newEngland.height}`} width={500} height={452} role="img" aria-label="New England, with Connecticut and New Hampshire marked">
                    {rows.map((s) => (
                      <g key={s.name}>
                        <path d={s.d} fill="#33404d" stroke="#101820" strokeWidth={2} />
                        <path d={s.d} fill={s.color} opacity={ease((ms - (COLORS[s.name] ? gradesAt : s.at)) / 600)} stroke="#f1e6d2" strokeWidth={COLORS[s.name] ? 3 : 1} />
                      </g>
                    ))}
                  </svg>
                </Cell>
                <Column gap={16} grow justify="center">
                  {rows.map((s) => (
                    <Cell id={`states-${s.name}`} key={s.name} revealAt={COLORS[s.name] ? gradesAt : s.at} ms={ms}>
                      <Row columns="330px 190px 1fr 80px" gap={18} align="center">
                        <span className="map-label">{s.name}</span>
                        <span className="map-label">laws <span style={{color: gradeColor(s.grade)}}>{s.grade}</span></span>
                        <svg viewBox="0 0 900 40" width="100%" height={40} preserveAspectRatio="none" aria-hidden="true">
                          <rect width={(s.rate! / 2) * 900 * ease((ms - s.at) / 700)} height={40} rx={6} fill={s.color} />
                        </svg>
                        <span className="map-label">{ms >= s.at ? s.rate!.toFixed(1) : ''}</span>
                      </Row>
                    </Cell>
                  ))}
                </Column>
              </Row>
            )}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
