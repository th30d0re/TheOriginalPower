import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {Rifle3D, type PartFocus, type RifleKit} from './rifle3d';
import {DefaultScene} from './scenes';
import {ease, phraseAt} from './scenesFeatures';

type Slot = 'Stock' | 'Grip' | 'Magazine' | 'Muzzle' | 'Barrel' | 'Front grip' | 'Sights';
type Option = {slot: Slot; label: string; node?: string; also?: string[]; hide?: string[]};
type Build = Partial<Record<Slot, Option>>;

const SLOTS: Record<Slot, {part: string; start: string; from: 1 | -1}> = {
  Stock: {part: 'stock', start: 'Telescoping', from: 1},
  Grip: {part: 'grip', start: 'Pistol grip', from: -1},
  Magazine: {part: 'magazine', start: '30 rounds', from: -1},
  Muzzle: {part: 'muzzle', start: 'Flash hider', from: 1},
  Barrel: {part: 'barrel', start: '14.5 inch', from: 1},
  'Front grip': {part: 'foregrip', start: 'Vertical', from: -1},
  Sights: {part: 'rearSight', start: 'Flip-up', from: 1},
};
const O = {
  fixed: {slot: 'Stock', label: 'Fixed', node: 'stock.fixedA2', hide: ['tube']},
  sopmod: {slot: 'Stock', label: 'SOPMOD', node: 'stock.sopmod'},
  minimal: {slot: 'Stock', label: 'Minimalist', node: 'stock.minimal'},
  fin: {slot: 'Grip', label: 'Fin grip', node: 'grip.fin'},
  ten: {slot: 'Magazine', label: '10 rounds', node: 'magazine.10'},
  twenty: {slot: 'Magazine', label: '20 rounds', node: 'magazine.waffle20'},
  forty: {slot: 'Magazine', label: '40 rounds', node: 'magazine.waffle40'},
  drum: {slot: 'Magazine', label: '75-round drum', node: 'magazine.drum'},
  brake: {slot: 'Muzzle', label: 'Muzzle brake', node: 'muzzle.brake'},
  phantom: {slot: 'Muzzle', label: 'Pronged', node: 'muzzle.phantom'},
  cap: {slot: 'Muzzle', label: 'Thread cap', node: 'muzzle.threadProtector'},
  quiet: {slot: 'Muzzle', label: 'Suppressor', node: 'muzzle.suppressorMini'},
  sixteen: {slot: 'Barrel', label: '16 inch', node: 'barrel.16'},
  rifle: {slot: 'Barrel', label: '20 inch', node: 'barrel.20', also: ['shroud.rifle'], hide: ['shroud']},
  angled: {slot: 'Front grip', label: 'Angled', node: 'foregrip.angled'},
  handle: {slot: 'Sights', label: 'Carry handle', node: 'carryHandle.a2'},
} satisfies Record<string, Option>;

/** Hard cuts, one change each. */
export const FLASH: Option[] = [O.fixed, O.ten, O.brake, O.rifle, O.handle, O.fin, O.twenty, O.phantom, O.sopmod, O.angled, O.forty, O.sixteen, O.minimal, O.quiet];
/** Parts that swing by, lock on and flash. */
export const CAROUSEL: Option[] = [O.fixed, O.twenty, O.brake, O.fin, O.angled, O.handle, O.drum];
export const FLASH_MS = 334; // three cuts a second or fewer, for viewers with photosensitive epilepsy
const MUZZLE_AT: Record<string, [number, number, number]> = {'barrel.16': [-5.8093, 0, 0], 'barrel.20': [-6.8253, 0, 0]};

function kitFor(builds: (Option | undefined)[]): RifleKit {
  const list = builds.filter((o): o is Option => Boolean(o));
  const barrel = list.find((o) => o.slot === 'Barrel')?.node ?? '';
  return {
    partsUrl: import.meta.env.BASE_URL + 'assets/models/ar15_options.glb',
    nodes: list.flatMap((o) => [o.node!, ...(o.also ?? [])]),
    hide: list.flatMap((o) => [SLOTS[o.slot].part, ...(o.hide ?? [])]),
    muzzleAt: MUZZLE_AT[barrel],
  };
}

/** A wheel in front of the rifle: 1 is away, 0 is on the rifle. */
const swing = (away: number, from: 1 | -1): [number, number, number] =>
  [0, 4.2 * from * Math.sin(away * 1.5), 2.6 * (1 - Math.cos(away * 1.5))];

export function flashAt(ms: number) {
  const n = Math.min(FLASH.length, Math.max(0, Math.floor(ms / FLASH_MS)));
  const build: Build = {};
  for (const o of FLASH.slice(0, n)) build[o.slot] = o;
  return {build, current: n ? FLASH[n - 1] : undefined};
}

export function carouselAt(ms: number, length: number) {
  const each = length / CAROUSEL.length;
  const n = Math.min(CAROUSEL.length - 1, Math.max(0, Math.floor(ms / each)));
  const t = Math.min(1, Math.max(0, ms / each - n));
  const current = CAROUSEL[n];
  const old: Build = {};
  for (const o of CAROUSEL.slice(0, n)) old[o.slot] = o;
  const leaving = old[current.slot];
  const arrive = 1 - ease(t / 0.5);
  const leave = ease(t / 0.34);
  const {from, part} = SLOTS[current.slot];
  return {
    current, old, leaving, locked: t >= 0.5,
    flash: t < 0.5 ? 0 : 1 - ease((t - 0.62) / 0.38),
    offsets: {[leaving?.node ?? part]: swing(leave, from), [current.node!]: swing(arrive, from)} as Record<string, [number, number, number]>,
    leaveDone: leave >= 1, part,
  };
}

type Props = React.ComponentProps<typeof DefaultScene> & {only?: 'flash' | 'carousel'};

/** "All kinds of varieties": hard cuts on a turning rifle, then parts that swing in and lock on. */
export function OptionsScene(props: Props) {
  const {ms, words, tokens} = props;
  const cut = Math.min(phraseAt(tokens, words, 'They come in all kinds'), 1e6);
  const ring = phraseAt(tokens, words, 'She meant handguns');
  const end = phraseAt(tokens, words, "Let's compare a semiautomatic");
  if (ms >= end) return <DefaultScene {...props} />;

  const carousel = ms >= ring;
  const c = carousel ? carouselAt(ms - ring, end - ring - 200) : null;
  const f = c ? null : flashAt(ms - cut);
  const build: Build = c ? {...c.old, ...(c.locked ? {[c.current.slot]: c.current} : {})} : f!.build;
  const current = c ? (c.locked ? c.current : undefined) : ms >= cut ? f!.current : undefined;
  let kit = kitFor(Object.values(build));
  if (c) {
    // The part that leaves stays visible until it is out of the picture.
    kit = kitFor([...Object.values({...c.old, [c.current.slot]: c.current}), c.leaveDone ? undefined : c.leaving]);
    if (!c.leaving && !c.leaveDone) kit = {...kit, hide: kit.hide.filter((h) => h !== c.part)};
  }
  const focus: PartFocus[] = c && c.flash > 0 ? [{part: 'lower', node: c.current.node, level: c.flash}] : [];
  const heading = c ? 'The AR-15 platform' : ms >= phraseAt(tokens, words, 'They have all kinds') ? '“All kinds of different features”' : ms >= cut ? '“All kinds of varieties”' : 'Two sentences';
  const yaw = c ? -0.12 : -0.35 + (ms / 7000) * Math.PI * 2;
  return (
    <Desktop workspace="tests" status={c ? 'Swap and lock' : 'Swap'} source={sourceById('cfr478')}>
      <WindowStack ms={ms}>
        <Window slot="full" title="AR-15.SLDASM" enterAt={0} enterMode="scan" active>
          <Row columns="1150px 1fr" gap={28} grow>
            <Cell id="options-model" align="center" justify="center">
              <div data-options={c ? 'carousel' : 'flash'} data-parts={kit.nodes.join(' ')}>
                <Rifle3D url={import.meta.env.BASE_URL + 'assets/models/ar15_rail.glb'} ms={ms} width={1150} height={520} half={5.7} lockScale
                  kit={kit} focus={focus} offsets={c?.offsets} yaw={yaw} silhouette={Boolean(c)} />
              </div>
            </Cell>
            <Column gap={6} grow>
              <Cell id="options-heading">
                <FitText scene="options" text={heading} maxWidth={430} maxHeight={100} size={36} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              {(Object.keys(SLOTS) as Slot[]).map((slot) => (
                <Cell id={'options-' + slot} key={slot}>
                  <div className={'feature-row' + (current?.slot === slot ? ' on' : build[slot] ? ' done' : '')} style={{minHeight: 0, padding: '5px 14px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12}}>
                    <small>{slot}</small>
                    <span style={{fontSize: 28, whiteSpace: 'nowrap'}}>{build[slot]?.label ?? SLOTS[slot].start}</span>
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
