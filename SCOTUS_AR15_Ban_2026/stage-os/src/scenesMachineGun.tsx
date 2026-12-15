import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

const W = 1100, H = 130, LOOP = 5000;
// When the trigger is down and when a shot leaves, as fractions of one loop. Counts are for show, not a measured rate.
const LANES = [
  {name: 'AR-15', rule: 'one pull, one shot', color: '#2f9fc9', pulls: [[.06, .14], [.3, .38], [.54, .62], [.78, .86]], shots: [.06, .3, .54, .78]},
  {name: 'AR-15 + forced reset', rule: 'one reset, one shot', color: '#f0a93c', pulls: Array.from({length: 9}, (_, i) => [.06 + i * .09, .12 + i * .09] as [number, number]), shots: Array.from({length: 9}, (_, i) => .06 + i * .09)},
  {name: 'M-16 on automatic', rule: 'one pull, many shots', color: '#e05566', pulls: [[.06, .86]], shots: Array.from({length: 17}, (_, i) => .06 + i * .05)},
];
// FRT: the device pushes the trigger forward after every shot, so each shot follows its own trigger movement
// (Cargill dissent, 602 U.S. at 443-444). ATF called FRTs machine guns; DOJ settled with Rare Breed on 16 May 2025.
// research/platform_and_nfa.md section 7. Conceptual only.

/** The line Staples drew: what one pull of the trigger does. */
export function TriggerScene({ms}: Props) {
  const now = (ms % LOOP) / LOOP;
  return (
    <Desktop workspace="tests" status="one difference" source={sourceById('staples603')}
      footerMeta={{eyebrow: 'STAPLES V. UNITED STATES, 1994', title: 'One pull of the trigger', detail: 'Federal law draws the machine-gun line here.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="trigger.test" enterAt={0} enterMode="scan" active>
          <Column gap={22} grow justify="center">
            {LANES.map((lane) => (
              <Cell id={'trigger-' + lane.name} key={lane.name}>
                <Row columns="480px 1fr" gap={40} align="center">
                  <Column gap={10}>
                    <span className="map-label">{lane.name}</span>
                    <span className="map-label gold">{lane.rule}</span>
                  </Column>
                  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${lane.name}: ${lane.rule}`}>
                    {lane.pulls.map(([a, b]) => (
                      <g key={a}>
                        <rect x={a * W} y={84} width={(b - a) * W} height={30} rx={8} fill="#33404d" />
                        <rect x={a * W} y={84} width={Math.max(0, Math.min(b, now) - a) * W} height={30} rx={8} fill="#f0a93c" />
                      </g>
                    ))}
                    {lane.shots.map((s) => now >= s && (
                      <circle key={s} cx={s * W + 12} cy={40} r={14 + 14 * Math.max(0, 1 - (now - s) * 16)} fill={lane.color} />
                    ))}
                  </svg>
                </Row>
              </Cell>
            ))}
            <Cell id="trigger-key">
              <div className="crime-legend"><span><i style={{background: '#f0a93c'}} />trigger held down</span><span><i style={{background: '#e8eef4'}} />each dot is one shot</span><span>forced reset: the trigger is pushed forward after every shot</span></div>
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

const COUNTS = [
  {label: 'Civilians can buy', say: 'one hundred seventy-six thousand', n: 176, color: '#f0a93c'},
  {label: 'Police, government, dealers', say: 'roughly three hundred thousand', n: 300, color: '#2f9fc9'},
  {label: 'New for civilians since 1986', say: 'Congress froze', n: 0, color: '#e05566'},
];

/** Registered machine guns, from press reports of a 2016 ATF records response. */
export function RegistryScene({ms, words, tokens}: Props) {
  return (
    <Desktop workspace="tests" status="about 2016" source={sourceById('sar_registry')}
      footerMeta={{eyebrow: 'ATF RECORDS RESPONSE, 2016', title: 'As reported in the press', detail: 'Congress froze the civilian pool in May 1986.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="registry.chart" enterAt={0} enterMode="scan" active>
          <Column gap={40} grow>
            <Cell id="registry-title">
              <FitText scene="registry" text="Registered machine guns" maxWidth={1600} maxHeight={56} size={42} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            {COUNTS.map((c) => {
              const at = phraseAt(tokens, words, c.say);
              return (
                <Cell id={'registry-' + c.n} key={c.n} revealAt={at} ms={ms}>
                  <Row columns="680px 1fr 190px" gap={20} align="center">
                    <span className="map-label">{c.label}</span>
                    <svg viewBox="0 0 900 60" width="100%" height={60} preserveAspectRatio="none" aria-hidden="true">
                      <rect width={Math.max(6, (c.n / 320) * 900) * ease((ms - at) / 900)} height={60} rx={6} fill={c.color} />
                    </svg>
                    <span className="map-label">{c.n ? `${c.n},000` : '0'}</span>
                  </Row>
                </Cell>
              );
            })}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
