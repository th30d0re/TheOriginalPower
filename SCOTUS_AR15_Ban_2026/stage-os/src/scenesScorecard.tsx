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
const passes = (l: Law) => l.possession && Boolean(l.window) && l.neutral;
const left = (...ids: string[]) => (l: Law) => ids.includes(l.id);

// Each step lights its tiles when its words are spoken, and adds a row beside the grid.
const SETS: {match: string; steps: Step[]}[] = [
  {match: 'Put the ninety-one-row', steps: [
    {say: 'Put the', label: 'Laws and cases', count: '91', heading: 'All 91 laws and cases', lit: all},
    {say: 'The seventeen ninety-one window', label: '1791 window, to 1801', count: '8', heading: 'Inside the 1791 window', lit: (l) => l.window === '1791'},
    {say: 'and the eighteen sixty-eight window', label: '1868 window, 1813–1871', count: '25', heading: 'Inside the 1868 window', lit: (l) => l.window === '1868'},
  ]},
  {match: "Let's run the three filters", steps: [
    {say: 'Run the', label: 'Laws and cases', count: '91', heading: 'All 91 laws and cases', lit: all},
    {say: 'regulates possession', label: 'Regulates possession', count: '45', heading: 'Filter 1: possession', lit: (l) => l.possession},
    {say: 'inside the seventeen', label: 'Inside either window', count: '33', heading: 'Filter 2: the right dates', lit: (l) => Boolean(l.window)},
    {say: 'race-neutral in', label: 'Race-neutral text', count: '85', heading: 'Filter 3: race-neutral', lit: (l) => l.neutral},
  ]},
  {match: 'Intersect all three filters', steps: [
    {say: 'Intersect all', label: 'Pass all three filters', count: '4', heading: 'What passes all three', lit: passes},
    {say: 'leaving three', label: 'Georgia 1837: struck down', count: '3', heading: 'Georgia drops out', lit: left('W5', 'W6', 'W9')},
    {say: 'leaving two', label: 'Nebraska 1858: intent only', count: '2', heading: 'Nebraska drops out', lit: left('W5', 'W6')},
    {say: 'Neither reached', label: 'Laws about a firearm', count: '0', heading: 'New York and Vermont, 1849: slungshots', lit: left('W5', 'W6')},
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
                    const final = now.lit === steps[steps.length - 1].lit && steps[0].count === '4';
                    return <rect key={l.id} x={(i % 13) * cell + 4} y={Math.floor(i / 13) * rowH + 4} width={cell - 8} height={rowH - 8} rx={6}
                      fill={on ? '#f0a93c' : '#33404d'} opacity={enter} stroke={on && final ? '#f1e6d2' : 'none'} strokeWidth={3} />;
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
