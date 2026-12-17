import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, Source, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
type Kind = 'di' | 'short' | 'long';

export const PISTON_LINE = 'Justices, the rifle guarding your building is an F N SCAR';

// Facts: FN short-stroke piston (research/armory_review.md); Brownells BRN-180 page; PSA JAKL product page
// (opened 2026-12-05). Feature list: Cook County Code 54-211, as in armoryRules.json.
const SYSTEMS: {say: string; name: string; kind: Kind; system: string; note: string}[] = [
  {say: 'is an F N SCAR', name: 'FN SCAR', kind: 'short', system: 'short-stroke piston', note: 'the Court police rifle'},
  {say: 'direct impingement', name: 'AR-15', kind: 'di', system: 'direct impingement', note: 'gas goes into the bolt carrier'},
  {say: 'Brownells sells', name: 'Brownells BRN-180', kind: 'short', system: 'short-stroke piston', note: 'AR-180 design · any mil-spec lower'},
  {say: 'Palmetto State Armory', name: 'PSA JAKL', kind: 'long', system: 'long-stroke piston', note: 'mil-spec lower + JAKL buffer kit'},
];

const LISTED: {say: string; label: string}[] = [
  {say: 'counts the stock', label: 'stock'},
  {say: 'the barrel shroud', label: 'barrel shroud'},
  {say: 'the muzzle brake', label: 'muzzle brake'},
  {say: 'the forward grip', label: 'forward grip'},
  {say: 'the magazine capacity', label: 'magazine capacity'},
];

const GOLD = '#f0a93a';
const PART = '#8fa3b5';
const STEEL = '#5d6f80';

/** Side view: muzzle left, receiver right. Every shown rifle keeps cycling; the lit one is gold.
 *  Fast kick back (first 30% of the cycle), slow return to battery (the rest), so the parts never rest. */
function GasDiagram({kind, ms, lit}: {kind: Kind; ms: number; lit: boolean}) {
  const period = lit ? 1600 : 2600;
  const t = (((ms % period) + period) % period) / period;
  const kick = t < 0.3 ? Math.sin((t / 0.3) * (Math.PI / 2)) : 1 - (t - 0.3) / 0.7;
  const gas = t < 0.3 ? t / 0.3 : 1;
  const carrierX = 360 + kick * (kind === 'di' ? 18 : 22);
  return (
    <svg viewBox="0 0 500 140" width={410} height={115} role="img" aria-label={kind}>
      <rect x={20} y={30} width={330} height={14} rx={3} fill={STEEL} />
      <rect x={340} y={22} width={140} height={110} rx={6} fill="none" stroke={STEEL} strokeWidth={3} />
      <rect x={130} y={24} width={26} height={26} rx={3} fill={STEEL} />
      <rect x={carrierX} y={66} width={100} height={46} rx={5} fill={PART} />
      <text x={carrierX + 50} y={95} textAnchor="middle" fontSize={16} fill="#0f1b26" fontFamily="IBM Plex Mono, monospace">carrier</text>
      {kind === 'di' && (
        <>
          <path d="M143 50 V58 H368" fill="none" stroke={lit ? GOLD : STEEL} strokeWidth={5} />
          {lit && gas < 1 && <circle cx={143 + gas * 225} cy={58} r={7} fill={GOLD} />}
          <text x={250} y={82} textAnchor="middle" fontSize={16} fill={lit ? GOLD : PART} fontFamily="IBM Plex Mono, monospace">gas tube</text>
        </>
      )}
      {kind === 'short' && (
        <>
          <rect x={160 + kick * 14} y={52} width={44} height={14} rx={3} fill={lit ? GOLD : PART} />
          <rect x={210 + kick * 22} y={54} width={150} height={10} rx={3} fill={PART} />
          <text x={182} y={90} textAnchor="middle" fontSize={16} fill={lit ? GOLD : PART} fontFamily="IBM Plex Mono, monospace">piston</text>
          <text x={285} y={90} textAnchor="middle" fontSize={16} fill={PART} fontFamily="IBM Plex Mono, monospace">op rod</text>
        </>
      )}
      {kind === 'long' && (
        <>
          <rect x={160 + kick * 22} y={52} width={44} height={14} rx={3} fill={lit ? GOLD : PART} />
          <rect x={200 + kick * 22} y={55} width={carrierX - 200 - kick * 22 + 10} height={8} rx={3} fill={PART} />
          <text x={182} y={90} textAnchor="middle" fontSize={16} fill={lit ? GOLD : PART} fontFamily="IBM Plex Mono, monospace">piston</text>
          <text x={285} y={90} textAnchor="middle" fontSize={16} fill={PART} fontFamily="IBM Plex Mono, monospace">rod on carrier</text>
        </>
      )}
      {lit && kick > 0 && <circle cx={143} cy={37} r={6 + kick * 6} fill={GOLD} opacity={0.35 + kick * 0.4} />}
    </svg>
  );
}

export function PistonScene({ms, words, tokens}: Props) {
  const systems = SYSTEMS.map((s) => ({...s, at: phraseAt(tokens, words, s.say)}));
  const listed = LISTED.map((f) => ({...f, at: phraseAt(tokens, words, f.say)}));
  const ordinanceAt = phraseAt(tokens, words, 'ordinance treats');
  const absentAt = phraseAt(tokens, words, 'The gas system');
  const current = [...systems].filter((s) => ms >= s.at - 150).sort((a, b) => a.at - b.at).pop();
  const lawOn = ms >= ordinanceAt - 150;
  const sources = ['brn180', 'psa_jakl', 'cook_county_law'].map(sourceById).filter((s): s is Source => Boolean(s));

  return (
    <Desktop workspace="tests" status={lawOn ? 'Cook County 54-211' : 'Gas systems'} source={sources}>
      <WindowStack ms={ms}>
        <Window slot="full" title="gas_systems.txt" enterAt={0} enterMode="scan" active>
          <Row columns="1fr 500px" gap={28} grow>
            <div className="piston-grid">
              {systems.map((s) => {
                const shown = ms >= s.at - 150;
                const lit = s === current && !lawOn;
                return (
                  <Cell id={'piston-' + s.name} key={s.name} revealAt={Number.isFinite(s.at) ? s.at - 150 : 0} ms={ms} fadeDuration={400}>
                    <div className={'piston-card' + (lit ? ' on' : shown ? ' done' : '')} data-gas={s.kind}>
                      <div className="piston-name">
                        <span>{s.name}</span>
                        <small>{s.system}</small>
                      </div>
                      <GasDiagram kind={s.kind} ms={ms - s.at + systems.indexOf(s) * 433} lit={lit} />
                      <div className="piston-note">{s.note}</div>
                    </div>
                  </Cell>
                );
              })}
            </div>
            <Column gap={10} grow>
              <Cell id="piston-law" revealAt={ordinanceAt - 150} ms={ms} fadeDuration={400}>
                <FitText scene="piston" text="Cook County lists" maxWidth={480} maxHeight={56} size={40} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              {listed.map((f, i) => {
                const next = listed[i + 1]?.at ?? absentAt;
                const on = ms >= f.at - 150 && ms < next - 150;
                return (
                  <Cell id={'piston-row-' + f.label} key={f.label} revealAt={ordinanceAt - 150} ms={ms} fadeDuration={400}>
                    <div className={'feature-row' + (on ? ' on' : ms >= f.at ? ' done' : '')} data-sfx={ms >= f.at - 150 ? 'piston-row-' + f.label : undefined}>
                      <span>{f.label}</span>
                    </div>
                  </Cell>
                );
              })}
              <Cell id="piston-absent" revealAt={absentAt - 150} ms={ms} fadeDuration={400}>
                <div className="piston-absent" style={{opacity: 0.4 + 0.6 * ease((ms - absentAt + 150) / 520)}}>
                  <span>gas system</span>
                  <small>not in the list</small>
                </div>
              </Cell>
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
