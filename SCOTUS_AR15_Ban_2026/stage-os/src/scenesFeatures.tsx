import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {Rifle3D, type PartFocus, type PartName, type RifleKit} from './rifle3d';
import {normalizeToken, textWords} from './timing';
import type {Interjection, Source, WordInterval} from './types';

type Law = 'Cook County' | 'Connecticut' | 'Both laws' | 'The features' | 'New owners, 2021–24' | 'Gun retailers, 2021' | 'One platform' | 'What it can fire' | 'The patent';

type Feature = {
  say: string;
  law: Law;
  label: string;
  part?: PartName;
  /** Parts that move together with it. */
  carry?: PartName[];
  move?: [number, number, number];
  scaleY?: number;
  /** Other parts shown with it, such as a part the wording does not fit. */
  also?: Omit<PartFocus, 'level'>[];
  note?: string;
  /** Swap the magazine for the 30-round body that a block limits to 5 rounds, cut open. */
  cut?: boolean;
  /** Keep the part up this long, also when the next feature has started. */
  hold?: number;
};

// Labels follow Cook County Code 54-211(1) and Conn. Gen. Stat. 53-202a(1)(E)(i).
// The model has a flash hider, which Connecticut lists. It also steadies the muzzle, and Cook County lists a
// "muzzle brake or muzzle compensator" (a device that uses gas to control muzzle movement). So it lights up for both.
const STOCK = {part: 'stock' as const, move: [0.55, 0, 0] as [number, number, number]};
const SHROUD = {part: 'shroud' as const, move: [0, 0, 0.75] as [number, number, number]};
const MUZZLE = {part: 'muzzle' as const, move: [-0.45, 0, 0] as [number, number, number]};
const MAGAZINE = {part: 'magazine' as const, move: [0, -0.75, 0] as [number, number, number]};
const GRIP = {part: 'grip' as const, move: [0.12, -0.35, 0] as [number, number, number]};
const FOREGRIP = {part: 'foregrip' as const, move: [0, -0.45, 0] as [number, number, number]};

export const FEATURE_SETS: Record<string, Feature[]> = {
  "Now let's read the two laws": [
    {say: 'telescoping stock', law: 'Cook County', label: 'telescoping stock', ...STOCK},
    {say: 'barrel shroud', law: 'Cook County', label: 'barrel shroud', ...SHROUD},
    {say: 'muzzle brake', law: 'Cook County', label: 'muzzle brake', ...MUZZLE, note: 'flash hider does both'},
    {say: 'detachable magazine', law: 'Connecticut', label: 'detachable magazine', ...MAGAZINE},
    {say: 'pistol grip', law: 'Connecticut', label: 'pistol grip', ...GRIP},
    {say: 'flash suppressor', law: 'Connecticut', label: 'flash suppressor', ...MUZZLE},
    // Starts four seconds early, so there is time to read the cut-open magazine.
    {say: 'Both laws ban', law: 'Both laws', label: 'AR-15 with 5 rounds', cut: true, note: 'still banned'},
  ],
  "Now let's check the two statutes": [
    {say: 'magazine over ten rounds', law: 'Cook County', label: 'takes over 10 rounds', ...MAGAZINE},
    // Red stock only. Emmanuel removed the 🚫 sign; note 5765d15e is older than that decision.
    {say: 'pistol grip with no stock', law: 'Cook County', label: 'pistol grip, no stock', ...GRIP, also: [{part: 'stock', tone: 'red'}], note: 'this rifle has a stock'},
    {say: 'protruding forward grip', law: 'Cook County', label: 'forward grip', ...FOREGRIP},
    {say: 'telescoping stock', law: 'Cook County', label: 'telescoping stock', ...STOCK},
    {say: 'barrel shroud', law: 'Cook County', label: 'barrel shroud', ...SHROUD},
    {say: 'muzzle brake', law: 'Cook County', label: 'muzzle brake', ...MUZZLE, note: 'flash hider does both'},
  ],
  'Connecticut enacted its ban': [
    {say: 'detachable magazine', law: 'Connecticut', label: 'detachable magazine', ...MAGAZINE},
    {say: 'telescoping stock', law: 'Connecticut', label: 'telescoping stock', ...STOCK},
    {say: 'forward grip', law: 'Connecticut', label: 'forward grip', ...FOREGRIP},
    {say: 'flash suppressor', law: 'Connecticut', label: 'flash suppressor', ...MUZZLE},
    {say: 'grenade launcher', law: 'Connecticut', label: 'grenade launcher', part: 'launcher', hold: 4200, note: 'added to show it'},
    {say: 'pistol grip', law: 'Connecticut', label: 'pistol grip', ...GRIP},
  ],
  'She says you can still get': [
    {say: 'still get an', law: 'The features', label: 'pistol grip', ...GRIP},
    {say: 'rifle if you', law: 'The features', label: 'flash suppressor', ...MUZZLE},
    {say: 'the features Look', law: 'The features', label: 'barrel shroud', ...SHROUD},
    {say: 'eleven point two million', law: 'New owners, 2021–24', label: '11.2 million', note: 'first-time gun owners'},
    {say: 'were women', law: 'New owners, 2021–24', label: '46% women'},
    {say: 'Hispanic or people', law: 'New owners, 2021–24', label: '46%', note: 'Hispanic or people of color'},
    {say: 'eighty-seven percent', law: 'Gun retailers, 2021', label: '87% said', note: 'more Black women buying'},
    {say: 'Connecticut lets earlier', law: 'Connecticut', label: 'earlier owners', note: 'can keep theirs'},
    {say: 'newcomers', law: 'Connecticut', label: 'newcomers', note: "can't buy one"},
    {say: 'telescoping stock', law: 'Both laws', label: 'telescoping stock', ...STOCK, note: 'fits smaller people'},
  ],
};

const UPPER = {part: 'upper' as const, carry: ['barrel', 'shroud', 'muzzle', 'foregrip'] as PartName[]};
FEATURE_SETS['The engineering reality goes deeper'] = [
  {say: 'lower receiver', law: 'One platform', label: 'lower receiver', part: 'lower', note: 'the legal firearm'},
  {say: 'swapping the upper', law: 'One platform', label: 'upper', ...UPPER, note: 'swaps out'},
  {say: 'magazine one lower', law: 'One platform', label: 'magazine', ...MAGAZINE, note: 'swaps out'},
  {say: 'twenty-two long rifle and', law: 'What it can fire', label: '.22 LR'},
  {say: 'five-five-six', law: 'What it can fire', label: '5.56'},
  {say: 'three-fifty Legend', law: 'What it can fire', label: '.350 Legend', note: 'deer round'},
  {say: 'pistol-caliber', law: 'What it can fire', label: 'pistol calibers'},
  {say: 'one backpack kit', law: 'What it can fire', label: 'my backpack kit', note: '.22 LR to 9mm'},
  {say: 'patent issued', law: 'The patent', label: '1960', note: 'Stoner patent issued'},
  {say: 'ran out', law: 'The patent', label: 'late 1970s', note: 'it ran out'},
  {say: 'many makers', law: 'The patent', label: 'many makers', note: 'compatible rifles'},
  {say: 'Colt kept', law: 'The patent', label: 'Colt', note: 'kept the AR-15 name'},
];

FEATURE_SETS["Let's hold onto Justice Kagan's word"] = [
  {say: 'telescoping stocks', law: 'Both laws', label: 'telescoping stock', ...STOCK, note: 'fits smaller people'},
  {say: 'pistol grips', law: 'Both laws', label: 'pistol grip', ...GRIP, note: 'steadier hold'},
  {say: 'protruding forward grips', law: 'Both laws', label: 'forward grip', ...FOREGRIP},
  {say: 'barrel shrouds', law: 'Both laws', label: 'barrel shroud', ...SHROUD, note: 'shields your hand'},
];
FEATURE_SETS["Let's listen to Justice Kagan's phrase"] = [
  {say: 'an adjustable stock', law: 'The features', label: 'adjustable stock', ...STOCK},
  {say: 'a pistol grip', law: 'The features', label: 'pistol grip', ...GRIP},
  {say: 'a forward grip', law: 'The features', label: 'forward grip', ...FOREGRIP},
  {say: 'a barrel shroud', law: 'The features', label: 'barrel shroud', ...SHROUD},
];

const BLOCK5_URL = import.meta.env.BASE_URL + 'assets/models/ar15_block5.glb';
const BLOCK5_PARTS = ['body', 'block', 'spring', 'follower', 'case', 'tip'].map((n) => 'block5.' + n);
/** Low enough to clear the magazine well, so the 5 rounds at the top show. */
const BLOCK5_DROP = -0.85;

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

export const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export function phraseAt(tokens: string[], words: WordInterval[], phrase: string): number {
  const want = textWords(phrase).map(normalizeToken);
  const all = tokens.map(normalizeToken);
  const i = all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
  return i < 0 ? Infinity : (words[i]?.[0] ?? 0) * 1000;
}

export function FeaturesScene({interjection, ms, words, tokens}: Props) {
  const key = Object.keys(FEATURE_SETS).find((k) => interjection.text.startsWith(k));
  const engineering = key === 'The engineering reality goes deeper';
  const timed = (key ? FEATURE_SETS[key] : []).map((f) => ({...f, at: phraseAt(tokens, words, f.say)}));
  const started = timed.filter((f) => ms >= f.at - 150);
  const current = started[started.length - 1];
  const law = (current ?? timed[0])?.law ?? 'Both laws';
  const listed = timed.filter((f) => f.law === law);
  const featureFocus: PartFocus[] = timed.flatMap((f, i) => {
    if (!f.part) return [];
    const keeps = timed[i + 1]?.carry && f.carry ? timed[i + 1].at : 0;
    const kept = timed[i - 1]?.carry && f.carry;
    const next = Math.max(keeps, f.hold ? f.at + f.hold : Math.min(f.at + 5200, timed[i + 1]?.at ?? Infinity));
    const level = Math.min(kept ? (ms >= f.at ? 1 : 0) : ease((ms - f.at + 150) / 520), keeps ? (ms < next ? 1 : 0) : 1 - ease((ms - next) / 520));
    return level > 0
      ? [...[f.part, ...(f.carry ?? [])].map((part) => ({part, level, move: f.move, scaleY: f.scaleY})), ...(f.also ?? []).map((a) => ({...a, level}))]
      : [];
  });
  const cutFeature = timed.find((f) => f.cut);
  const cut = cutFeature ? ease((ms - cutFeature.at + 150) / 700) : 0;
  const kit: RifleKit | null = cutFeature ? {partsUrl: BLOCK5_URL, nodes: cut > 0 ? BLOCK5_PARTS : [], hide: cut > 0 ? ['magazine'] : []} : null;
  const offsets = cut > 0 ? Object.fromEntries(BLOCK5_PARTS.map((n) => [n, [0, BLOCK5_DROP * cut, 0] as [number, number, number]])) : undefined;
  const lowerAt = engineering ? phraseAt(tokens, words, 'lower receiver') : Infinity;
  const swapAt = engineering ? phraseAt(tokens, words, 'swapping the upper') : Infinity;
  const persistentLower = engineering ? ease((ms - lowerAt + 150) / 520) : 0;
  const focus: PartFocus[] = [
    ...(cut > 0 ? [{part: 'magazine' as const, node: 'block5.body', level: cut}] : []),
    ...featureFocus.filter((part) => !(engineering && part.part === 'lower')),
    ...(persistentLower > 0 ? [{part: 'lower' as const, level: persistentLower}] : []),
  ];
  const upperSwap = engineering ? ease((ms - swapAt) / 1800) : 0;
  const sources = (interjection.text.startsWith('The engineering reality') ? ['cfr478'] : interjection.text.startsWith('She says you can still get') ? ['annals2026_new_owners', 'nssf_retailers2021', 'cook_county_law', 'connecticut_law'] : ['cook_county_law', 'connecticut_law']).map(sourceById).filter((s): s is Source => Boolean(s));

  return (
    <Desktop workspace="tests" status={law} source={sources}>
      <WindowStack ms={ms}>
        <Window slot="full" title="AR-15.SLDASM" enterAt={0} enterMode="scan" active>
          <Row columns="1150px 1fr" gap={28} grow>
            <Cell id="rifle-model" align="center" justify="center">
              <Rifle3D
                url={import.meta.env.BASE_URL + 'assets/models/ar15_rail.glb'}
                ms={ms}
                focus={focus}
                width={1150}
                height={520}
                upperSwap={upperSwap}
                kit={kit}
                offsets={offsets}
              />
            </Cell>
            <Column gap={12} grow>
              <Cell id="law-name">
                <FitText scene="features" text={law} maxWidth={470} maxHeight={60} size={44} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              {listed.map((f) => {
                const on = f === current && ms < f.at + 5200;
                return (
                  <Cell id={'feature-' + f.label} key={f.say}>
                    <div className={'feature-row' + (on ? ' on' : ms >= f.at ? ' done' : '')}>
                      <span>{f.label}</span>
                      {f.note && <small>{f.note}</small>}
                    </div>
                  </Cell>
                );
              })}
              {cutFeature && (
                <Cell id="magazine-cutaway" align="center">
                  {/* Always mounted, so the model is ready. It takes no room until its turn. */}
                  <div style={{width: 440, height: cut > 0 ? 352 : 0, overflow: 'hidden', opacity: cut}}>
                    <div style={{display: 'grid', gridTemplateColumns: '140px 300px', height: 304}}>
                      <div style={{display: 'grid', gridTemplateRows: '180px 1fr', paddingTop: 14}}>
                        {['5 rounds', 'block'].map((label) => (
                          <FitText key={label} scene="features" text={label} maxWidth={140} maxHeight={42} size={30} family="sans" weight={600} lineHeight={1.25} />
                        ))}
                      </div>
                      <Rifle3D url={BLOCK5_URL} ms={ms} width={300} height={304} half={1} frame="width" />
                    </div>
                    <FitText scene="features" text="30-round body, blocked at 5" maxWidth={440} maxHeight={44} size={30} family="sans" weight={600} lineHeight={1.25} className="gold" />
                  </div>
                </Cell>
              )}
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
