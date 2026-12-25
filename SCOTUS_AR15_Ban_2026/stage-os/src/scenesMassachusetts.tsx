import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {Rifle3D, type PartFocus, type RifleKit} from './rifle3d';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, Source, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
type Line = {key: string; label: string; note?: string; at: number; tone?: 'red' | 'green'};

const PARTS_URL = 'assets/models/ar15_ma_parts.glb';
const SWAP = 900;

/** Batch 34: the Massachusetts version, built as it is spoken. The screen never calls this rifle legal. */
export function MassachusettsScene({interjection, ms, words, tokens}: Props) {
  const at = (say: string) => phraseAt(tokens, words, say);
  const gripAt = at('the pistol grip');
  const stockAt = at('the sliding stock');
  const threadAt = at('the threaded barrel');
  const shroudAt = at('the barrel shroud all');
  const heatAt = at('The statute itself');
  const bareAt = at('Take it off');
  const banAt = at('The same law bans');
  const copyAt = at('plus copies');
  const buildAt = at('So people build');
  const lockAt = at('they lock the magazine');
  const neverAt = at('That rifle never had');
  const openAt = at('The magazine comes out only');
  const evenAt = at('Even then');
  const promiseAt = at('so nobody can promise');
  const jamAt = at('And if a round jams');
  const reopenAt = at('I have to open the rifle');
  const changesAt = at('Every');
  const harderAt = at('and harder to make safe');
  const sharesAt = at('Everyone standing next');

  const swapped = (start: number) => ms >= start + SWAP;
  const off = (start: number) => ease((ms - start) / SWAP);
  const pulse = (start: number, hold: number) => Math.min(ease((ms - start) / 400), 1 - ease((ms - start - hold) / 500));
  const open = Math.max(0, ease((ms - openAt - 700) / 1100) - ease((ms - evenAt) / 900)) + Math.max(0, ease((ms - reopenAt) / 1100) - ease((ms - changesAt) / 900));

  const focus: PartFocus[] = [
    {part: 'grip', level: pulse(gripAt, 1600)},
    {part: 'stock', level: swapped(stockAt) ? 0 : off(stockAt), move: [0.8, 0, 0], detach: true},
    {part: 'muzzle', level: swapped(threadAt) ? 0 : off(threadAt), move: [-0.6, 0, 0], detach: true},
    {part: 'shroud', level: off(shroudAt), move: [0, 0.8, 0], detach: true},
    {part: 'barrel', level: pulse(bareAt, 3200), tone: 'red'},
    {part: 'magazine', node: 'magLock.open', level: pulse(lockAt, 5200)},
    {part: 'magazine', node: 'magazine.10', level: pulse(lockAt, 5200)},
  ];
  const kit: RifleKit = {
    partsUrl: import.meta.env.BASE_URL + PARTS_URL,
    nodes: [
      ...(swapped(stockAt) ? ['stock.featureless'] : []),
      ...(swapped(threadAt) ? ['barrel.16', 'muzzle.brakePinned', 'gasTube', 'sling.side'] : []),
      ...(ms >= lockAt ? ['magLock.open', 'magazine.10'] : []),
    ],
    hide: [
      'foregrip',
      ...(swapped(stockAt) ? ['stock'] : []),
      ...(swapped(threadAt) ? ['barrel', 'muzzle'] : []),
      ...(swapped(shroudAt) ? ['shroud'] : []),
      ...(ms >= lockAt ? ['magazine'] : []),
    ],
    muzzleAt: swapped(threadAt) ? [-5.8093, 0, 0] : undefined,
    open,
  };

  const phases: {from: number; heading: string; red?: boolean; lines: Line[]}[] = [
    {from: 0, heading: 'Massachusetts: 1 feature', lines: [
      {key: 'grip', label: 'pistol grip', note: 'kept', at: gripAt, tone: 'green'},
      {key: 'stock', label: 'sliding stock', note: 'off', at: stockAt},
      {key: 'threads', label: 'threaded barrel', note: 'off', at: threadAt},
      {key: 'shroud', label: 'barrel shroud', note: 'off', at: shroudAt},
    ]},
    {from: heatAt, heading: 'The heat shield is gone', lines: [
      {key: 'heat', label: 'barrel shroud', note: 'shields the hand from heat', at: heatAt},
      {key: 'bare', label: 'bare barrel', note: 'next to my hand', at: bareAt, tone: 'red'},
    ]},
    {from: banAt, heading: 'Banned by name', red: true, lines: [
      {key: 'name', label: 'the AR-15', note: 'on the list', at: banAt, tone: 'red'},
      {key: 'copy', label: 'copies', note: 'if they accept a detachable magazine', at: copyAt, tone: 'red'},
    ]},
    {from: buildAt, heading: 'Built from parts', lines: [
      {key: 'lock', label: 'magazine locked in', note: 'during the build', at: lockAt},
      {key: 'never', label: 'never detachable', note: 'on any day of its life', at: neverAt},
      {key: 'open', label: 'open the rifle', note: 'only then it comes out', at: openAt},
    ]},
    {from: evenAt, heading: 'Is it legal?', lines: [
      {key: 'define', label: '“detachable”', note: 'never defined', at: evenAt},
      {key: 'promise', label: 'no promise', note: 'from anybody', at: promiseAt, tone: 'red'},
    ]},
    {from: jamAt, heading: 'What the law changed', lines: [
      {key: 'jam', label: 'a round jams', note: 'open the rifle first', at: jamAt},
      {key: 'hot', label: 'hotter to hold', at: changesAt, tone: 'red'},
      {key: 'safe', label: 'harder to make safe', at: harderAt, tone: 'red'},
      {key: 'risk', label: 'shared risk', note: 'everyone next to me', at: sharesAt},
    ]},
  ];
  const phase = [...phases].reverse().find((p) => ms >= p.from) ?? phases[0]!;
  const shown = phase.lines.filter((l) => ms >= l.at - 150);
  const sources = [sourceById('ma_140_121')].filter((s): s is Source => Boolean(s));

  return (
    <Desktop workspace="tests" status="Massachusetts" source={sources}>
      <WindowStack ms={ms}>
        <Window slot="full" title="AR-15.SLDASM" enterAt={0} enterMode="scan" active>
          <Row columns="1150px 1fr" gap={28} grow>
            <Cell id="rifle-model" align="center" justify="center">
              <Rifle3D url={import.meta.env.BASE_URL + 'assets/models/ar15_rail.glb'} ms={ms} focus={focus} width={1150} height={520} half={4.4} lockScale kit={kit} />
            </Cell>
            <Column gap={12} grow>
              <Cell id="ma-heading">
                <FitText scene="massachusetts" text={phase.heading} maxWidth={470} maxHeight={60} size={44} family="sans" weight={700} lineHeight={1.2} className={'ruling-heading ' + (phase.red ? 'red' : 'gold')} />
              </Cell>
              {shown.map((l, i) => (
                <Cell id={'ma-' + l.key} key={l.key}>
                  <div className={'feature-row' + (i === shown.length - 1 ? ' on' : ' done') + (l.tone ? ' strip-' + l.tone : '')}>
                    <span>{l.label}</span>
                    {l.note && <small>{l.note}</small>}
                  </div>
                </Cell>
              ))}
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
