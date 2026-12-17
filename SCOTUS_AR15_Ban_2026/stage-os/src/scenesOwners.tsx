import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

// Every figure is spoken in the line. 18M / 277M = 6.5%. 420 / 20M = 0.0021%, or 1 in 47,619.
// 420 / 10M = 0.0042%, or 1 in 23,810. "Lawful" here means: not used in a counted homicide.
const OWNERS = 18, AMERICANS = 277;
// 2 px squares on a 3 px grid, drawn at 1:1 so the grid stays even on the 1920 px stage.
const COLS = 393, STEP = 3;
const ONE_IN = {full: 47619, half: 23810};
const W = COLS * STEP;

/** Timed cuts on the denominator line: the share she used, then the pool the ruling asks about. */
export function ownersPart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): 'share' | 'pool' | null {
  if (!interjection.text.startsWith('Both lawyers dropped the ball on the denominator')) return null;
  if (ms >= phraseAt(tokens, words, 'check the arithmetic')) return 'pool';
  return ms < phraseAt(tokens, words, 'Heller asks') ? 'share' : null;
}

/** One dot for each rifle. A partial last row keeps the count exact. */
function Pool({count, id}: {count: number; id: string}) {
  const rows = Math.floor(count / COLS), rest = count % COLS;
  return (
    <>
      <defs>
        <pattern id={id} width={STEP} height={STEP} patternUnits="userSpaceOnUse">
          <rect width={2} height={2} fill="#4fc3e8" shapeRendering="crispEdges" />
        </pattern>
      </defs>
      <rect width={W} height={rows * STEP} fill={`url(#${id})`} />
      <rect y={rows * STEP} width={rest * STEP} height={STEP} fill={`url(#${id})`} />
    </>
  );
}

export function OwnersScene({ms, words, tokens, part}: Props & {part: 'share' | 'pool'}) {
  const at = (phrase: string) => phraseAt(tokens, words, phrase);
  const heading = (text: string) => (
    <Cell id="owners-heading">
      <FitText scene="owners" text={text} maxWidth={1600} maxHeight={56} size={42} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
    </Cell>
  );
  if (part === 'share') {
    const divideAt = at('divided eighteen million'), byAt = at('two hundred seventy-seven million'), smallAt = at('small percentage');
    const bar = 1600;
    return (
      <Desktop workspace="tests" status="share of everyone" source={sourceById('argument_transcript')}
        footerMeta={{eyebrow: 'THE DENOMINATOR USED IN COURT', title: 'Owners ÷ all Americans', detail: 'This number measures popularity.'}}>
        <WindowStack ms={ms}>
          <Window slot="full" title="share.math" enterAt={0} enterMode="scan" active>
            <Column gap={30} grow justify="center">
              {heading('Owners as a share of everyone')}
              <Cell id="owners-bar">
                <svg viewBox={`0 0 ${bar} 110`} width={bar} height={110} role="img" aria-label="18 million owners out of 277 million Americans">
                  <rect width={bar * Math.max(0, Math.min(1, ms / (byAt + 400)))} height={110} rx={8} fill="#33404d" />
                  <rect width={bar * (OWNERS / AMERICANS) * ease((ms - divideAt) / 700)} height={110} rx={8} fill="#f0a93a" opacity={0.86 + 0.14 * Math.sin(ms / 420)} />
                </svg>
              </Cell>
              <Row columns="1fr 1fr 1fr" gap={30}>
                <Cell id="owners-18" revealAt={divideAt} ms={ms}><div className="owners-figure gold"><b>18 million</b><span>owners</span></div></Cell>
                <Cell id="owners-277" revealAt={byAt} ms={ms}><div className="owners-figure"><b>÷ 277 million</b><span>Americans</span></div></Cell>
                <Cell id="owners-share" revealAt={smallAt} ms={ms}><div className="owners-figure"><b>= 6.5%</b><span>“a small percentage”</span></div></Cell>
              </Row>
            </Column>
          </Window>
        </WindowStack>
      </Desktop>
    );
  }
  const murdersAt = at('four hundred twenty'), riflesAt = at('twenty million rifles'), resultAt = at('two thousandths');
  const subtractAt = at('Subtract that tiny'), lawfulAt = at('ninety-nine point nine nine');
  const halfAt = at('Cutting the pool'), halfLawfulAt = at('still leaves more'), askAt = at('ask the Court');
  const halved = ms >= halfAt;
  const cut = ease((ms - halfAt - 300) / 1400);
  const fullH = Math.ceil(ONE_IN.full / COLS) * STEP, halfH = Math.ceil(ONE_IN.half / COLS) * STEP;
  const shownH = fullH + (halfH - fullH) * cut;
  const startAt = at('check the arithmetic');
  // The pool fills while he sets up the division, and is full when he names its size.
  const filled = Math.max(0, Math.min(1, (ms - startAt) / Math.max(1, riflesAt + 900 - startAt)));
  const pulse = 1 + 0.12 * Math.sin(ms / 260);
  const steps = halved
    ? [
        {id: 'h1', at: halfAt, big: '420 ÷ 10,000,000', small: 'if owners hold 2 rifles each'},
        {id: 'h2', at: halfAt + 1500, big: '= 0.0042%', small: '1 owner in 23,810'},
        {id: 'h3', at: halfLawfulAt, big: '99.9958%', small: 'not used in a homicide'},
        {id: 'h4', at: askAt, big: 'lawful vs unlawful', small: 'measured inside the pool'},
      ]
    : [
        {id: 'f1', at: murdersAt, big: '420', small: 'murders a year, any rifle'},
        {id: 'f2', at: riflesAt, big: '÷ 20,000,000', small: 'AR-15s, low estimate'},
        {id: 'f3', at: resultAt, big: '= 0.0021%', small: '1 rifle in 47,619'},
        {id: 'f4', at: Math.max(subtractAt, lawfulAt), big: '99.9979%', small: 'not used in a homicide'},
      ];
  const current = [...steps].reverse().find((s) => ms >= s.at);
  return (
    <Desktop workspace="tests" status={halved ? '10 million owners' : '20 million rifles'} source={[sourceById('argument_transcript')!, sourceById('heller627')!]}>
      <WindowStack ms={ms}>
        <Window slot="full" title="pool.math" enterAt={at('check the arithmetic')} enterMode="scan" active>
          <Row columns="1fr 440px" gap={34} grow align="center">
            <Column gap={16}>
              {heading(halved ? (ms >= halfAt + 1500 ? '1 red dot in 23,810' : '10 million owners') : ms >= resultAt ? '1 red dot in 47,619' : '20 million rifles')}
              <Cell id="owners-pool" revealAt={at('check the arithmetic')} ms={ms}>
                <svg viewBox={`0 0 ${W} ${fullH}`} width={W} height={fullH} role="img" aria-label="One dot for each rifle, with one red dot for a rifle used in a homicide">
                  <defs><clipPath id="owners-cut"><rect width={W * filled} height={shownH} /></clipPath></defs>
                  <g clipPath="url(#owners-cut)"><Pool id="owners-dots" count={cut >= 1 ? ONE_IN.half : ONE_IN.full} /></g>
                  {/* The scan looks for the one rifle, and stops when he names the result. */}
                  {ms < resultAt && <rect x={W * filled * ((ms % 4200) / 4200)} width={3} height={fullH} fill="#f0a93a" opacity={0.7} />}
                  {ms >= resultAt && (
                    <g>
                      <circle cx={W * 0.62} cy={halfH * 0.5} r={26 * pulse} fill="#0b1622" stroke="#e5484d" strokeWidth={4} />
                      <circle cx={W * 0.62} cy={halfH * 0.5} r={4} fill="#ff5a5f" />
                    </g>
                  )}
                </svg>
              </Cell>
            </Column>
            <Column gap={20} grow justify="center">
              {steps.map((s) => (
                <Cell id={'owners-' + s.id} key={s.id} revealAt={s.at} ms={ms}>
                  <div className={'feature-row' + (s === current ? ' on' : ' done')}><span>{s.big}</span><small>{s.small}</small></div>
                </Cell>
              ))}
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
