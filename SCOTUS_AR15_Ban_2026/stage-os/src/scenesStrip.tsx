import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {Rifle3D, type PartFocus, type PartName, type RifleKit} from './rifle3d';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, Source, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

/** Batch 28: the four Connecticut/Cook County features come off the CAD rifle as they are named. */
const STRIP: {say: string; part: PartName; label: string; why: string; move: [number, number, number]}[] = [
  {say: 'telescoping stock comes off', part: 'stock', label: 'telescoping stock', why: 'fits your body', move: [0.45, 0.7, 0]},
  {say: 'then the pistol grip', part: 'grip', label: 'pistol grip', why: 'steadier hold', move: [0.35, -0.6, 0]},
  {say: 'the forward grip', part: 'foregrip', label: 'forward grip', why: 'steadier hold', move: [-0.2, -0.8, 0]},
  {say: 'and the barrel shroud', part: 'shroud', label: 'barrel shroud', why: 'shields your hand', move: [0, 0.8, 0]},
];

const KIT_URL = 'assets/models/ar15_dd_parts.glb';

export function StripScene({interjection, ms, words, tokens}: Props) {
  const at = (say: string) => phraseAt(tokens, words, say);
  const steps = STRIP.map((s) => ({...s, at: at(s.say)}));
  const leftAt = at('What is left');
  const legalAt = at('legal to own');
  const whyAt = at('The parts we removed');
  const backAt = at('Put one of them back');
  const felonyAt = at('class D felony');
  const harmAt = at('Nobody was harmed');

  const back = ease((ms - backAt) / 800);
  const focus: PartFocus[] = steps.map((s) => {
    const off = ease((ms - s.at) / 750);
    const level = s.part === 'grip' ? off * (1 - back) : off;
    return {part: s.part, level, move: s.move, detach: true};
  });
  const red = ease((ms - felonyAt + 200) / 500);
  if (red > 0) focus.push({part: 'grip', level: red, tone: 'red'});
  const finOn = ms >= legalAt && ms < backAt;
  const kit: RifleKit = {partsUrl: import.meta.env.BASE_URL + KIT_URL, nodes: finOn ? ['grip.fin'] : [], hide: finOn ? ['grip'] : []};

  const phase = ms >= backAt ? 'felony' : ms >= whyAt ? 'why' : ms >= legalAt ? 'legal' : 'strip';
  const heading = {felony: 'Connecticut: felony', why: 'What they did', legal: 'Connecticut: legal', strip: 'Strip the features'}[phase];
  const sources = [sourceById('connecticut_law'), ...(ms >= felonyAt ? [sourceById('ct_53a_35a')] : [])].filter((s): s is Source => Boolean(s));

  type Line = {key: string; label: string; note?: string; on: boolean; done: boolean; tone?: 'red' | 'green'};
  const lines: Line[] =
    phase === 'felony'
      ? [
          {key: 'back', label: '1 piece of plastic', note: 'pistol grip back on', on: ms < felonyAt, done: true, tone: 'red'},
          ...(ms >= felonyAt - 150 ? [{key: 'class', label: 'class D felony', note: '§ 53-202c', on: ms < felonyAt + 6000, done: true, tone: 'red' as const}] : []),
          ...(ms >= felonyAt + 1200 ? [{key: 'year', label: '1 year minimum', note: 'judge cannot suspend', on: false, done: true}] : []),
          ...(ms >= felonyAt + 3400 ? [{key: 'max', label: 'up to 5 years', note: '§ 53a-35a', on: false, done: true}] : []),
          ...(ms >= harmAt - 150 ? [{key: 'harm', label: 'no victim', note: 'possession alone', on: true, done: true}] : []),
        ]
      : phase === 'why'
        ? steps.map((s) => ({key: s.part, label: s.label, note: s.why, on: false, done: true}))
        : phase === 'legal'
          ? [
              {key: 'off', label: '4 features off', note: 'stock, 2 grips, shroud', on: false, done: true},
              {key: 'left', label: 'same cartridge', note: 'same speed', on: false, done: true},
              {key: 'legal', label: 'legal to own', note: 'fin grip in place', on: true, done: true, tone: 'green' as const},
            ]
          : [
              ...steps.filter((s) => ms >= s.at - 150).map((s) => ({key: s.part, label: s.label, note: 'off', on: ms < s.at + 1800, done: true})),
              ...(ms >= leftAt - 150 ? [{key: 'left', label: 'same cartridge', note: 'same speed', on: true, done: true}] : []),
            ];

  return (
    <Desktop workspace="tests" status={heading} source={sources}>
      <WindowStack ms={ms}>
        <Window slot="full" title="AR-15.SLDASM" enterAt={0} enterMode="scan" active>
          <Row columns="1150px 1fr" gap={28} grow>
            <Cell id="rifle-model" align="center" justify="center">
              <Rifle3D url={import.meta.env.BASE_URL + 'assets/models/ar15_rail.glb'} ms={ms} focus={focus} width={1150} height={520} half={4.4} lockScale kit={kit} />
            </Cell>
            <Column gap={12} grow>
              <Cell id="strip-heading">
                <FitText scene="strip" text={heading} maxWidth={470} maxHeight={60} size={44} family="sans" weight={700} lineHeight={1.2} className={'ruling-heading ' + (phase === 'felony' ? 'red' : 'gold')} />
              </Cell>
              {lines.map((l) => (
                <Cell id={'strip-' + l.key} key={l.key}>
                  <div className={'feature-row' + (l.on ? ' on' : l.done ? ' done' : '') + (l.tone ? ' strip-' + l.tone : '')}>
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
