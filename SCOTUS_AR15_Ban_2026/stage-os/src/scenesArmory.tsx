import React from 'react';
import {ManualClock} from '@scriptcast-stage';
import partCatalog from './armoryCadParts.json';
import {armoryRules, citationFor, evaluate, presetById, type ArmoryPreset, type Evaluation} from './armoryRules';
import {fitText} from './fit';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {Rifle3D, type PartFocus, type PartName, type RifleKit} from './rifle3d';

const NFA_LABEL = 'NFA machine gun · civilian transfer frozen 1986';
const SAME_RIFLE = 'Same action. Same cartridge. Same barrel.';
const SAME_CARTRIDGE = 'Same cartridge.';
const PANEL = 460;
const BODY = 654;
const LEGEND_H = 32;
const CONTENT_W = 1580;
const SINGLE_HALF = 4.58;
const COMPARE_HALF = 6.8; // the CAD rifle is deeper (magazine, grip), so a side-by-side pair needs room below
type CatalogEntry = {replaces: string; hides?: string[]; muzzleAttach?: number[]};
/** The bayonet lug, cut from the CAD front sight. A 20 in barrel has the rifle-length sight, 5 in further forward. */
const LUG = 'frontSight.lug';
const lugFor = (preset: ArmoryPreset) => (preset.slots.barrelInches >= 19 ? 'frontSight.lug_rifle' : LUG);
const PARTS = partCatalog as unknown as Record<string, CatalogEntry>;

export type ArmoryBeat = {
  at: number;
  preset: string;
  compareTo?: string;
  jurisdictions: string[];
};

/** Times are milliseconds. A later wave can set `at` from phraseAt. */
export const ARMORY_GALLERY_BEATS: ArmoryBeat[] = [
  {at: 0, preset: 'standard-ar15', jurisdictions: ['california', 'newYork', 'massachusetts', 'federal1994']},
  {at: 6000, preset: 'ca-featureless', jurisdictions: ['california', 'newYork', 'massachusetts', 'federal1994']},
  {at: 12000, preset: 'ca-fixed-mag', compareTo: 'standard-ar15', jurisdictions: ['california', 'newYork', 'massachusetts']},
  {at: 18000, preset: 'federal-postban', jurisdictions: ['federal1994', 'california', 'newJersey']},
  {at: 24000, preset: 'mini14', compareTo: 'standard-ar15', jurisdictions: ['california', 'massachusetts', 'maryland', 'colorado']},
];

export const ARMORY_SAMPLE = {
  label: 'Armory · loadout',
  interjection: {
    id: 'sample-armory',
    duration: 30,
    text: 'Armory loadout sample. The bench shows a standard carbine. Next comes a featureless build. Next comes a fixed magazine. Next comes the post ban shape. Last comes a Mini fourteen beside the carbine while the slots swap and the view turns.',
  },
};

const SLOT_ORDER = ['stock', 'grip', 'muzzle', 'magazine', 'barrel', 'selector'] as const;
type SlotId = (typeof SLOT_ORDER)[number];

const SLOT_LABEL: Record<SlotId, string> = {
  stock: 'Stock',
  grip: 'Grip',
  muzzle: 'Muzzle',
  magazine: 'Magazine',
  barrel: 'Barrel',
  selector: 'Selector',
};

const FEATURE_MESH: Record<string, PartName> = {
  pistolGrip: 'grip',
  thumbholeStock: 'stock',
  adjustableStock: 'stock',
  foldingStock: 'stock',
  flashHider: 'muzzle',
  muzzleBrake: 'muzzle',
  threadedBarrel: 'muzzle',
  grenadeLauncher: 'muzzle',
  barrelShroud: 'shroud',
  forwardGrip: 'shroud',
  detachableMagazine: 'magazine',
  magazineCapacityLimit: 'magazine',
  overallLengthMin: 'barrel',
  namedModel: 'lower',
};

const FEATURE_SLOT: Record<string, SlotId> = {
  pistolGrip: 'grip',
  thumbholeStock: 'stock',
  adjustableStock: 'stock',
  foldingStock: 'stock',
  flashHider: 'muzzle',
  muzzleBrake: 'muzzle',
  threadedBarrel: 'muzzle',
  grenadeLauncher: 'muzzle',
  detachableMagazine: 'magazine',
  magazineCapacityLimit: 'magazine',
  overallLengthMin: 'barrel',
};

const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export function activeBeat(beats: ArmoryBeat[], ms: number): {beat: ArmoryBeat; index: number} {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) if (ms >= beats[i].at) index = i;
  return {beat: beats[index] ?? beats[0], index};
}

export function compareLine(current: ArmoryPreset, other: ArmoryPreset): string {
  return current.platform === 'ar-pattern' && other.platform === 'ar-pattern' ? SAME_RIFLE : SAME_CARTRIDGE;
}

function displayValue(preset: ArmoryPreset, slot: SlotId): string {
  const slots = preset.slots;
  if (slot === 'stock') {
    if (slots.stock === 'collapsible') return 'Collapsible';
    if (slots.stock === 'fixedA2') return 'Fixed A2';
    return 'Pinned, welded';
  }
  if (slot === 'grip') {
    if (slots.grip === 'pistol') return 'Pistol';
    if (slots.grip === 'fin') return 'Fin grip (featureless)';
    return 'None';
  }
  if (slot === 'muzzle') {
    if (slots.muzzle === 'flashHider') return 'Flash hider';
    if (slots.muzzle === 'brake') return 'Brake';
    if (slots.muzzle === 'brakePinned') return 'Brake, pinned, welded';
    if (slots.muzzle === 'threadProtector') return 'Thread protector';
    return 'None';
  }
  if (slot === 'magazine') {
    if (slots.magazine === 'detachable30') return 'Detachable 30';
    if (slots.magazine === 'detachable10') return 'Detachable 10';
    return 'Fixed 10';
  }
  if (slot === 'barrel') return `${slots.barrelInches} in`;
  return slots.selectorMarking === 'select-fire' ? 'Select-fire' : 'Semi';
}

function changedSlots(current: ArmoryPreset, other: ArmoryPreset): Set<SlotId> {
  const changed = new Set<SlotId>();
  for (const slot of SLOT_ORDER) {
    if (displayValue(current, slot) !== displayValue(other, slot)) changed.add(slot);
  }
  return changed;
}

function meshOn(preset: ArmoryPreset, part: PartName): PartName {
  if (preset.platform !== 'mini14') return part;
  if (part === 'magazine') return 'magazine';
  if (part === 'stock' || part === 'grip') return 'wood';
  return 'action';
}

function slotMesh(preset: ArmoryPreset, slot: SlotId): PartName {
  const map: Record<SlotId, PartName> = {
    stock: 'stock',
    grip: 'grip',
    muzzle: 'muzzle',
    magazine: 'magazine',
    barrel: 'barrel',
    selector: 'lower',
  };
  return meshOn(preset, map[slot]);
}


function bannedFeatureSet(preset: ArmoryPreset, jurisdictions: string[]): Set<string> {
  const found = new Set<string>();
  for (const id of jurisdictions) {
    const result = evaluate(preset, id);
    if (result.verdict !== 'banned') continue;
    for (const reason of result.reasons) found.add(reason.feature);
  }
  return found;
}

function bannedMeshes(preset: ArmoryPreset, reasons: Set<string>): PartName[] {
  const found = new Set<PartName>();
  for (const feature of reasons) {
    if (feature === 'namedModel' || feature === 'bayonetLug') continue;
    const mesh = FEATURE_MESH[feature];
    if (mesh && mesh !== 'shroud') found.add(meshOn(preset, mesh));
  }
  return [...found].sort();
}


/** CAD rifle kit: ar15_dd_parts.glb for the AR-15, ar15_colt_parts.glb for the M4, ar15_cad_parts.glb for the M16A2.
 * One catalog serves all three.
 * Barrels always come from the kit, so the lug can come and go. */
function kitFor(preset: ArmoryPreset): RifleKit | null {
  if (!/ar15_(dd|cad|colt)\.glb$/.test(preset.model)) return null;
  const nodes: string[] = [];
  const hide = new Set<string>(['foregrip']);
  const use = (node: string) => {
    const spec = PARTS[node];
    if (!spec) return;
    nodes.push(node);
    if (spec.replaces !== 'add') hide.add(spec.replaces);
    for (const part of spec.hides ?? []) hide.add(part);
  };
  if (preset.slots.grip === 'fin') use('grip.fin');
  if (preset.slots.stock === 'fixedA2') use('stock.fixedA2');
  if (preset.slots.stock === 'fixedFeatureless') use('stock.featureless');
  if (preset.slots.muzzle === 'brake') use('muzzle.brake');
  if (preset.slots.muzzle === 'brakePinned') use('muzzle.brakePinned');
  if (preset.slots.muzzle === 'threadProtector') use('muzzle.threadProtector');
  if (preset.slots.muzzle === 'none') hide.add('muzzle');
  if (preset.slots.magazine === 'detachable10' || preset.slots.magazine === 'fixed10-maglock' || preset.slots.magazine === 'fixed10-permanent') use('magazine.10');
  if (preset.slots.magazine === 'fixed10-maglock') use('magLock.block');
  use(preset.slots.barrelInches >= 19 ? 'barrel.20' : preset.slots.barrelInches >= 15.5 ? 'barrel.16' : 'barrel.14_5');
  if (preset.slots.bayonetLug) use(lugFor(preset));
  if (preset.slots.barrelInches >= 19) use('shroud.rifle');
  if (preset.carryHandle) {
    use('upper.a2');
    use('carryHandle.a2');
  }
  const barrelNode = nodes.find((node) => node.startsWith('barrel.'));
  // The muzzle of the Colt model already sits on its own barrel.
  const attach = barrelNode && !preset.model.endsWith('ar15_colt.glb') ? PARTS[barrelNode].muzzleAttach : undefined;
  const muzzleAt = attach && attach.length === 3 ? [attach[0], attach[1], attach[2]] as [number, number, number] : undefined;
  return {
    partsUrl: import.meta.env.BASE_URL + preset.model.replace(/\.glb$/, '_parts.glb'),
    nodes,
    hide: [...hide],
    muzzleAt,
    callout: nodes.includes('magLock.block') ? 'magLock.block' : undefined,
  };
}

function bannedSlots(reasons: Set<string>): Set<SlotId> {
  const found = new Set<SlotId>();
  for (const feature of reasons) {
    if (feature === 'bayonetLug') continue;
    const slot = FEATURE_SLOT[feature];
    if (slot) found.add(slot);
  }
  return found;
}

function hotMeshes(preset: ArmoryPreset, other: ArmoryPreset | null): PartName[] {
  if (!other) return [];
  const found = new Set<PartName>();
  for (const slot of changedSlots(preset, other)) found.add(slotMesh(preset, slot));
  if (Boolean(preset.carryHandle) !== Boolean(other.carryHandle)) found.add(meshOn(preset, 'upper'));
  return [...found];
}

function diffCaption(preset: ArmoryPreset, other: ArmoryPreset): string {
  const parts: string[] = [];
  for (const slot of SLOT_ORDER) {
    if (slot === 'barrel') {
      if (preset.slots.barrelInches !== other.slots.barrelInches) parts.push(`Barrel: ${preset.slots.barrelInches} in`);
      if (preset.slots.bayonetLug !== other.slots.bayonetLug) parts.push(preset.slots.bayonetLug ? 'Bayonet lug' : 'Plain barrel');
      continue;
    }
    if (displayValue(preset, slot) !== displayValue(other, slot)) parts.push(`${SLOT_LABEL[slot]}: ${displayValue(preset, slot)}`);
  }
  if (Boolean(preset.carryHandle) !== Boolean(other.carryHandle) && preset.carryHandle) parts.push('Carry handle');
  return parts.join(' · ');
}

function measured(text: string, maxWidth: number, family: 'sans' | 'mono', size: number, weight: number) {
  return fitText({
    scene: 'armory',
    text,
    maxWidth,
    maxHeight: 420,
    size,
    minSize: 28,
    family,
    weight,
    lineHeight: 1.15,
  }).height;
}

function magLockCopy(preset: ArmoryPreset, jurisdictions: string[]): string {
  if (preset.slots.magazine !== 'fixed10-maglock') return '';
  const allowed = jurisdictions.find((id) => armoryRules[id]?.fixedMagLoopholeAllowed === true);
  const id = allowed ?? jurisdictions.find((key) => armoryRules[key]);
  return id ? armoryRules[id].fixedMagDefinition : '';
}

function badgeTitle(label: string, evaluation: Evaluation): string {
  if (evaluation.verdict === 'restricted') return `${label} · sale restricted · permit/course`;
  const exclusion = evaluation.reasons.find((reason) => reason.feature === 'namedExclusion');
  if (exclusion) return `${label} · ${exclusion.text}`;
  return `${label} · ${evaluation.verdict}`;
}

function visibleBadges(preset: ArmoryPreset, jurisdictions: string[]) {
  return jurisdictions
    .filter((id) => armoryRules[id]?.status === 'VERIFIED')
    .map((id) => ({id, rule: armoryRules[id], evaluation: evaluate(preset, id)}))
    .filter((badge) => badge.evaluation.verdict !== 'unknown');
}

type PaneProps = {
  preset: ArmoryPreset;
  other: ArmoryPreset | null;
  jurisdictions: string[];
  ms: number;
  width: number;
  height: number;
  half: number;
  caption: string;
  lockScale: boolean;
  /** Gold marks parts that differ. The comparison rifle on the left stays red or the model color. */
  changes: boolean;
};

function RiflePane({preset, other, jurisdictions, ms, width, height, half, caption, lockScale, changes}: PaneProps) {
  const reasons = bannedFeatureSet(preset, jurisdictions);
  const reds = bannedMeshes(preset, reasons);
  const red = new Set(reds);
  const hot = new Set(changes ? hotMeshes(preset, other).filter((part) => !red.has(part)) : []);
  const glow = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(ms / 680));
  const lugBanned = reasons.has('bayonetLug') && preset.slots.bayonetLug;
  const lugHot = changes && !lugBanned && other != null && preset.slots.bayonetLug && preset.slots.bayonetLug !== other.slots.bayonetLug;
  const focus: PartFocus[] = [
    ...[...red].map((part) => ({part, level: 1, tone: 'red' as const})),
    ...[...hot].map((part) => ({part, level: glow, tone: 'hot' as const})),
    ...(lugBanned || lugHot
      ? [{part: 'barrel' as const, node: lugFor(preset), level: lugBanned ? 1 : glow, tone: (lugBanned ? 'red' : 'hot') as 'red' | 'hot'}]
      : []),
    ...(preset.carryHandle && hot.has('upper') ? [{part: 'upper' as const, node: 'carryHandle.a2', level: glow, tone: 'hot' as const}] : []),
  ];
  const kit = kitFor(preset);
  const exampleH = preset.example ? measured(preset.example, width, 'sans', 28, 500) : 0;
  return (
    <Column gap={6} grow>
      <Cell id={'armory-label-' + preset.id}>
        <div data-model={preset.model} data-changes={changes ? '1' : '0'} data-parts={(kit?.nodes ?? []).join(' ')} data-callout={kit?.callout ?? ''}>
          <FitText scene="armory" text={preset.label} maxWidth={width} maxHeight={40} size={28} family="sans" weight={700} lineHeight={1.15} />
          {caption && <FitText scene="armory" text={caption} maxWidth={width} maxHeight={measured(caption, width, 'sans', 28, 600)} size={28} family="sans" weight={600} lineHeight={1.15} />}
          {preset.example && <FitText scene="armory" className="armory-example" text={preset.example} maxWidth={width} maxHeight={exampleH} size={28} family="sans" weight={500} lineHeight={1.15} />}
        </div>
      </Cell>
      <Cell id={'armory-rifle-' + preset.id} align="center" justify="center" grow>
        <Rifle3D url={import.meta.env.BASE_URL + preset.model} ms={ms} focus={focus} width={width} height={height} half={half} frame="width" lockScale={lockScale} kit={kit} />
      </Cell>
    </Column>
  );
}

// Height the stacked list needs at full spacing: title, one row per slot, the carry
// handle row and the bayonet lug sub-line. Over the room, the list goes dense.
const SLOT_ROW_H = 44;
function loadoutNeed(preset: ArmoryPreset, rowH: number, gap: number): number {
  const rows = SLOT_ORDER.length + (preset.carryHandle ? 1 : 0);
  const extra = (preset.slots.bayonetLug ? 22 : 0) + preset.pending.length * 22;
  return 40 + rows * (rowH + gap) + extra;
}

function Loadout({preset, previous, banned, hot, ms, beatAt, across, lugBanned, room = Infinity}: {preset: ArmoryPreset; previous: ArmoryPreset; banned: Set<SlotId>; hot: Set<SlotId>; ms: number; beatAt: number; across: boolean; lugBanned: boolean; room?: number}) {
  const dense = !across && loadoutNeed(preset, SLOT_ROW_H, 6) > room;
  const arrived = changedSlots(preset, previous);
  const valueW = across ? Math.floor(CONTENT_W / SLOT_ORDER.length) - 24 : PANEL - 168;
  const slots = SLOT_ORDER.map((slot) => {
    const tone = slot === 'selector'
      ? (preset.slots.selectorMarking === 'select-fire' ? 'hot' : '')
      : banned.has(slot) ? 'red' : hot.has(slot) ? 'hot' : '';
    const opened = arrived.has(slot) ? ease((ms - beatAt) / 480) : 1;
    const wave = tone ? 0.84 + 0.16 * (0.5 + 0.5 * Math.sin(ms / 680)) : 1;
    const pending = preset.pending.includes(slot) || (slot === 'barrel' && preset.pending.includes('bayonetLug') && preset.slots.bayonetLug);
    const value = displayValue(preset, slot);
    return (
      <div key={slot} className={'armory-slot' + (tone ? ' ' + tone : '')} data-slot={slot} data-tone={tone || 'none'} data-pending={pending ? '1' : '0'} style={{opacity: Number((opened * wave).toFixed(3))}}>
        <div className={across ? 'armory-slot-stack' : 'armory-slot-line'}>
          <span className="armory-kicker">{SLOT_LABEL[slot]}</span>
          <div className="armory-value">
            <FitText scene="armory" text={value} maxWidth={valueW} maxHeight={across ? 36 : 72} size={28} family="sans" weight={600} lineHeight={1.1} />
          </div>
        </div>
        {slot === 'barrel' && preset.pending.includes('barrel') && <div className="armory-pending">(model pending)</div>}
        {slot === 'barrel' && !across && preset.slots.bayonetLug && (
          <div className={lugBanned ? 'armory-lug-ban' : 'armory-pending'} data-lug={lugBanned ? 'red' : 'none'}>{preset.pending.includes('bayonetLug') ? 'Bayonet lug (model pending)' : 'Bayonet lug'}</div>
        )}
        {pending && slot !== 'barrel' && <div className="armory-pending">(model pending)</div>}
      </div>
    );
  });
  const carry = preset.carryHandle ? (
    <div className="armory-slot hot" data-slot="carry">
      <div className="armory-slot-line">
        <span className="armory-kicker">Carry handle</span>
        <div className="armory-value">
          <FitText scene="armory" text="A2" maxWidth={valueW} maxHeight={36} size={28} family="sans" weight={600} lineHeight={1.1} />
        </div>
      </div>
      {preset.pending.includes('carryHandle') && <div className="armory-pending">(model pending)</div>}
    </div>
  ) : null;
  if (across) {
    return (
      <Row columns={`repeat(${SLOT_ORDER.length}, minmax(0, 1fr))`} gap={8}>
        {slots}
      </Row>
    );
  }
  return (
    <Column gap={dense ? 2 : 6} className={'armory-loadout' + (dense ? ' armory-dense' : '')}>
      <Cell id="armory-loadout-title">
        <FitText scene="armory" text="Loadout" maxWidth={PANEL - 36} maxHeight={40} size={32} family="sans" weight={700} lineHeight={1.1} />
      </Cell>
      {slots}
      {carry}
    </Column>
  );
}

export function ArmoryScene({ms, beats}: {ms: number; beats: ArmoryBeat[]}) {
  const {beat, index} = activeBeat(beats, ms);
  const preset = presetById(beat.preset);
  const previous = presetById(beats[Math.max(0, index - 1)].preset);
  const other = beat.compareTo ? presetById(beat.compareTo) : null;
  const hotOther = other ?? (preset.id === 'standard-ar15' ? null : presetById('standard-ar15'));
  const badges = visibleBadges(preset, beat.jurisdictions);
  const lugBanned = bannedFeatureSet(preset, beat.jurisdictions).has('bayonetLug');
  const gap = 10;
  const badgeW = Math.max(180, Math.floor((CONTENT_W - gap * Math.max(0, badges.length - 1)) / Math.max(1, badges.length)) - 28);
  const citeW = badgeW;
  let citeH = 0;
  let headH = 0;
  for (const badge of badges) {
    const title = badgeTitle(badge.rule.label, badge.evaluation);
    headH = Math.max(headH, measured(title, citeW, 'sans', 28, 700));
    citeH = Math.max(citeH, measured(citationFor(badge.rule, preset), citeW, 'mono', 28, 400));
  }
  const badgeH = badges.length ? headH + citeH + 12 : 0;
  const textW = other ? CONTENT_W : CONTENT_W - PANEL - 40;
  const definition = magLockCopy(preset, beat.jurisdictions);
  const defH = definition ? measured(definition, textW, 'sans', 28, 500) + 8 : 0;
  const nfa = preset.slots.selectorMarking === 'select-fire' ? NFA_LABEL : '';
  const nfaH = nfa ? measured(nfa, textW, 'mono', 28, 400) + 4 : 0;
  const line = other ? compareLine(preset, other) : '';
  const lineH = line ? measured(line, textW, 'sans', 40, 700) + 6 : 0;
  const canvasW = other ? Math.floor((CONTENT_W - 16) / 2) : CONTENT_W - PANEL - 16;
  const leftCaption = other ? diffCaption(other, preset) : '';
  const rightCaption = other ? diffCaption(preset, other) : '';
  const captionH = (text: string, width: number) => (text ? measured(text, width, 'sans', 28, 600) : 0);
  const exampleH = Math.max(
    preset.example ? measured(preset.example, canvasW, 'sans', 28, 500) : 0,
    other?.example ? measured(other.example, canvasW, 'sans', 28, 500) : 0,
  );
  const blurbH = 40 + Math.max(captionH(leftCaption, canvasW), captionH(rightCaption, canvasW)) + exampleH;
  const loadoutH = other ? 108 : 0;
  const noteH = defH + nfaH + lineH;
  const blocks = 1 + (definition ? 1 : 0) + (nfa ? 1 : 0) + (line ? 1 : 0) + (other ? 1 : 0) + (badges.length ? 1 : 0);
  const rifleRow = Math.max(220, BODY - badgeH - noteH - loadoutH - 8 * (blocks - 1));
  const canvasCap = other ? 280 : Math.round(canvasW / 3.05);
  const canvasH = Math.max(180, Math.min(canvasCap, rifleRow - blurbH - 8));
  const half = other ? COMPARE_HALF : SINGLE_HALF;
  const banned = bannedSlots(bannedFeatureSet(preset, beat.jurisdictions));
  const hot = hotOther ? changedSlots(preset, hotOther) : new Set<SlotId>();
  const rowParts = [`${rifleRow}px`, definition ? `${defH}px` : '', nfa ? `${nfaH}px` : '', line ? `${lineH}px` : '', other ? `${loadoutH}px` : '', badges.length ? `${badgeH}px` : ''];
  const rows = rowParts.filter(Boolean).join(' ');
  const rifles = other ? (
    <Row columns="minmax(0, 1fr) minmax(0, 1fr)" gap={16}>
      <RiflePane preset={other} other={preset} jurisdictions={beat.jurisdictions} ms={ms} width={canvasW} height={canvasH} half={half} caption={leftCaption} lockScale changes={false} />
      <RiflePane preset={preset} other={other} jurisdictions={beat.jurisdictions} ms={ms} width={canvasW} height={canvasH} half={half} caption={rightCaption} lockScale changes />
    </Row>
  ) : (
    <RiflePane preset={preset} other={hotOther} jurisdictions={beat.jurisdictions} ms={ms} width={canvasW} height={canvasH} half={half} caption="" lockScale={false} changes />
  );

  return (
    <Desktop workspace="tests" status={preset.label} localSource="Outside parts only. Each badge cites its statute." localMeta="Accessed 2026-12-05" legend={<ArmoryLegend />}>
      <WindowStack ms={ms} compactFooter footerInset={LEGEND_H}>
        <Window slot="full-compact" title="loadout.assembly" enterAt={0} enterMode="scan" active>
          <Column gap={8} rows={rows} grow className="armory-fit">
            {other ? (
              rifles
            ) : (
              <Row columns={`minmax(0, 1fr) ${PANEL}px`} gap={16} className="armory-fit">
                {rifles}
                <Loadout preset={preset} previous={previous} banned={banned} hot={hot} ms={ms} beatAt={beat.at} across={false} lugBanned={lugBanned} room={rifleRow} />
              </Row>
            )}
            {definition && (
              <Cell id="armory-maglock">
                <FitText scene="armory" className="armory-quote" text={definition} maxWidth={textW} maxHeight={defH - 4} size={28} family="sans" weight={500} lineHeight={1.15} />
              </Cell>
            )}
            {nfa && (
              <Cell id="armory-nfa">
                <FitText scene="armory" text={nfa} maxWidth={textW} maxHeight={nfaH - 4} size={28} family="mono" weight={400} lineHeight={1.15} />
              </Cell>
            )}
            {line && (
              <Cell id="armory-same">
                <FitText scene="armory" className="armory-same" text={line} maxWidth={textW} maxHeight={lineH - 6} size={40} family="sans" weight={700} lineHeight={1.1} />
              </Cell>
            )}
            {other && <Loadout preset={preset} previous={previous} banned={banned} hot={hot} ms={ms} beatAt={beat.at} across lugBanned={lugBanned} />}
            {badges.length > 0 && <Row columns={`repeat(${badges.length}, minmax(0, 1fr))`} gap={gap}>
              {badges.map((badge) => (
                <div key={badge.id} className={'armory-badge ' + badge.evaluation.verdict} data-verdict={badge.evaluation.verdict} data-jurisdiction={badge.id}>
                  <FitText scene="armory" className="armory-badge-title" text={badgeTitle(badge.rule.label, badge.evaluation)} maxWidth={citeW} maxHeight={headH} size={28} family="sans" weight={700} lineHeight={1.15} />
                  <FitText scene="armory" className="armory-cite" text={citationFor(badge.rule, preset)} maxWidth={citeW} maxHeight={citeH} size={28} family="mono" weight={400} lineHeight={1.15} />
                </div>
              ))}
            </Row>}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

function ArmoryLegend() {
  return (
    <div className="armory-legend" data-legend="armory">
      <span><i className="armory-swatch red" />red = part the rule lists</span>
      <span><i className="armory-swatch gold" />gold = part swapped in this build</span>
      <span><i className="armory-swatch ring" />amber ring = fixed-magazine device</span>
    </div>
  );
}

export function ArmoryStage({ms, beats = ARMORY_GALLERY_BEATS}: {ms: number; beats?: ArmoryBeat[]}) {
  const {index} = activeBeat(beats, ms);
  return (
    <ManualClock ms={ms} fps={30} interactive>
      <div className="stage-os" data-scene="armory" data-ms={Math.round(ms)} data-armory-beat={index}>
        <ArmoryScene ms={ms} beats={beats} />
      </div>
    </ManualClock>
  );
}
