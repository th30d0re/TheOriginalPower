import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, Window, WindowStack} from './primitives';
import {Rifle3D, type PartFocus} from './rifle3d';
import {Round3D} from './round3d';
import {ease, phraseAt} from './scenesFeatures';
import {currentSentence} from './timing';
import type {Interjection, Source, WordInterval} from './types';

// When the two rifles share the stage: the first words of the interjection, then the phrases that open and close it.
const SPANS = [
  {match: "Now let's check the two statutes", from: 'That list includes', to: 'It also bans any'},
  {match: 'Connecticut enacted its ban', from: 'Connecticut also names only', to: null},
  {match: 'Here is the engineering answer', from: 'Ballistics follows the cartridge', to: 'As a first step'},
  {match: "Let's pause right there. Justice Sotomayor frames", from: "Let's compare it to another", to: 'That brings back'},
];

/** The start time of the comparison that is on stage now, or null. */
export function compareStart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): number | null {
  const span = SPANS.find((s) => interjection.text.startsWith(s.match));
  if (!span) return null;
  const from = phraseAt(tokens, words, span.from);
  const to = span.to ? phraseAt(tokens, words, span.to) : Infinity;
  return ms >= from && ms < to ? from : null;
}

// Cook County Code 54-211(7)(A)(iii) and (xvii). Conn. Gen. Stat. 53-202a(1)(B) and (E).
const RIFLES = [
  {slot: 'half-left', title: 'AR-15.SLDASM', model: 'ar15_colt', cook: 'banned by name', conn: 'banned by name', note: '', connBad: true, magazine: 'AR-15 magazine'},
  {slot: 'half-right', title: 'Mini-14.blend', model: 'mini14', cook: 'banned by name', conn: 'not on the list*', note: '* fixed stock, no listed feature', connBad: false, magazine: 'Ruger magazine'},
] as const;

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]; activeWord: number; enterAt: number};

export function CompareScene({interjection, ms, words, tokens, activeWord, enterAt}: Props) {
  // "Ballistics follows the cartridge": drop both magazines, then chamber the same round in both barrels.
  // A Mini-14 takes only Ruger's magazine, so the magazines are never swapped.
  const lawsAt = interjection.text.startsWith('Here is the engineering answer') ? phraseAt(tokens, words, "Now let's trace that Mini-fourteen") : 0;
  const showRound = ms < lawsAt;
  const closeUpAt = enterAt + (lawsAt - enterAt) * 0.36;
  const closeUp = showRound && ms >= closeUpAt;
  const drop: PartFocus[] = showRound ? [{part: 'magazine', level: ease((ms - enterAt - 500) / 900), move: [0, -0.7, 0]}] : [];

  const sentence = currentSentence(interjection.text, activeWord).words.join(' ');
  const lit = {cook: /cook county|that list|both jurisdictions/i.test(sentence), conn: /connecticut|both jurisdictions/i.test(sentence)};
  const sources = ['cook_county_law', 'connecticut_law'].map(sourceById).filter((s): s is Source => Boolean(s));
  return (
    <Desktop workspace="tests" status="same cartridge" source={sources}>
      <WindowStack ms={ms}>
        {RIFLES.map((r, i) => (
          <Window key={r.model} slot={r.slot} title={r.title} enterAt={enterAt + i * 260} enterMode="scan" active={i === 1}>
            <Column gap={8} grow>
              <Cell id={'model-' + r.model} align="center" justify="center">
                {closeUp ? <Round3D t={(ms - closeUpAt - 500) / 1900} width={780} height={320} /> : <Rifle3D focus={drop} url={import.meta.env.BASE_URL + `assets/models/${r.model}.glb`} ms={ms} width={780} height={320} half={5.5} />}
              </Cell>
              <Cell id={'law-' + r.model}>
                {showRound ? <>
                  <div className={'law-row' + (closeUp ? ' on' : '')}><span>round</span><b className="good">5.56 / .223</b></div>
                  <div className={'law-row' + (closeUp ? ' on' : '')}><span>bullet width</span><b className="good">.224 in</b></div>
                  <div className="law-note">{r.magazine}</div>
                </> : <>
                <div className={'law-row' + (lit.cook ? ' on' : '')}><span>Cook County</span><b className="bad">{r.cook}</b></div>
                <div className={'law-row' + (lit.conn ? ' on' : '')}><span>Connecticut</span><b className={r.connBad ? 'bad' : 'good'}>{r.conn}</b></div>
                <div className="law-note">{r.note || '\u00a0'}</div>
                </>}
              </Cell>
            </Column>
          </Window>
        ))}
      </WindowStack>
    </Desktop>
  );
}
