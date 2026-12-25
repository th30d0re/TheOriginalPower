import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import laws from './scorecard.json';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
type Law = (typeof laws)[number];
type Step = {say: string; label: string; count: string; heading: string; lit: (l: Law) => boolean};

const all = () => true;

// Each step lights its tiles when its words are spoken, and adds a row beside the grid.
const SETS: {match: string; steps: Step[]}[] = [
  {match: 'Put the ninety-one-row', steps: [
    {say: 'Put the', label: 'Laws and cases', count: '91', heading: 'All 91 laws and cases', lit: all},
    {say: 'The seventeen ninety-one window', label: '1791 window, to 1801', count: '8', heading: 'Inside the 1791 window', lit: (l) => l.window === '1791'},
    {say: 'and the eighteen sixty-eight window', label: '1868 window, 1813–1871', count: '25', heading: 'Inside the 1868 window', lit: (l) => l.window === '1868'},
  ]},
];

/** The 91 laws and cases as tiles, oldest to newest. */
export function ScorecardScene({interjection, ms, words, tokens}: Props) {
  const steps = (SETS.find((s) => interjection.text.startsWith(s.match)) ?? SETS[0]).steps
    .map((s) => ({...s, at: phraseAt(tokens, words, s.say)}));
  const now = [...steps].reverse().find((s) => ms >= s.at) ?? steps[0];
  const W = 936, cell = 72, rowH = 60;
  return (
    <Desktop workspace="tests" status={`${laws.filter(now.lit).length} of 91`} source={sourceById('docket')}
      footerMeta={{eyebrow: 'OLDEST TO NEWEST', title: 'One tile for each law or case', detail: 'Different date cutoffs shift a few tiles.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="scorecard.test" enterAt={0} enterMode="scan" active>
          <Column gap={16} grow>
            <Cell id="scorecard-heading">
              <FitText scene="scorecard" text={now.heading} maxWidth={1600} maxHeight={56} size={42} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            <Row columns="900px 1fr" gap={50} grow align="center">
              <Cell id="scorecard-tiles">
                <svg viewBox={`0 0 ${W} ${rowH * 7}`} width={900} height={404} role="img" aria-label={`${now.count} of 91 laws and cases: ${now.heading}`}>
                  {laws.map((l, i) => {
                    const on = now.lit(l);
                    const enter = now === steps[0] ? ease((ms - now.at - i * 12) / 300) : 1;
                    return <rect key={l.id} x={(i % 13) * cell + 4} y={Math.floor(i / 13) * rowH + 4} width={cell - 8} height={rowH - 8} rx={6}
                      fill={on ? '#f0a93c' : '#33404d'} opacity={enter} />;
                  })}
                </svg>
              </Cell>
              <Column gap={26} grow justify="center">
                {steps.map((s, i) => (
                  <Cell id={`scorecard-${i}`} key={s.label} revealAt={s.at} ms={ms}>
                    <Row columns="1fr 70px" gap={16} align="center">
                      <span className={'map-label' + (s === now ? ' gold' : ' faded')}>{s.label}</span>
                      <span className={'map-label' + (s === now ? ' gold' : ' faded')}>{s.count}</span>
                    </Row>
                  </Cell>
                ))}
              </Column>
            </Row>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
