import presetData from './armoryPresets.json';
import ruleData from './armoryRules.json';

export type BanFlag = true | false | 'counts';

export type RuleFeature = {feature: string; banned: BanFlag; text: string};

/** A model the statute names as outside the rule. The reason string is the badge text. */
export type NamedExclusion = {name: string; reason: string};

/** A citation that replaces the jurisdiction line when the preset carries that statutory name. */
export type ModelCitation = {name: string; citation: string};

export type Rule = {
  label: string;
  citation: string;
  sourceUrl: string;
  accessed: string;
  banType: string;
  features: RuleFeature[];
  fixedMagDefinition: string;
  fixedMagLoopholeAllowed: boolean | 'unclear';
  featurelessAllowed: boolean;
  notes: string;
  status: string;
  namedExclusions?: NamedExclusion[];
  modelCitations?: ModelCitation[];
};

export type StockChoice = 'collapsible' | 'fixedA2' | 'fixedFeatureless';
export type GripChoice = 'pistol' | 'fin' | 'none';
export type MuzzleChoice = 'flashHider' | 'brake' | 'brakePinned' | 'threadProtector' | 'none';
export type MagazineChoice = 'detachable30' | 'detachable10' | 'fixed10-maglock' | 'fixed10-permanent';
export type SelectorChoice = 'semi' | 'select-fire';

export type ArmoryPreset = {
  id: string;
  label: string;
  model: string;
  platform: 'ar-pattern' | 'mini14';
  listedModel: boolean;
  carryHandle?: boolean;
  slots: {
    stock: StockChoice;
    grip: GripChoice;
    muzzle: MuzzleChoice;
    magazine: MagazineChoice;
    barrelInches: number;
    bayonetLug: boolean;
    selectorMarking: SelectorChoice;
  };
  features: string[];
  magazineRounds: number;
  overallLengthInches: number;
  pending: string[];
  example?: string;
  /** Statutory names this configuration answers to. Named exclusions match these strings. */
  names?: string[];
};

export type Verdict = 'compliant' | 'banned' | 'restricted' | 'unknown';
export type Reason = {feature: string; text: string};
export type Evaluation = {verdict: Verdict; reasons: Reason[]};

export const armoryRules = ruleData as Record<string, Rule>;
export const presets = presetData as ArmoryPreset[];

export function presetById(id: string): ArmoryPreset {
  const preset = presets.find((item) => item.id === id);
  if (!preset) throw new Error(`Unknown armory preset "${id}"`);
  return preset;
}

const GATE = new Set(['detachableMagazine']);
const MEASURED = new Set(['magazineCapacityLimit', 'overallLengthMin']);

/** Statutory lines that name one characteristic in two JSON keys. */
const COLLAPSE: Record<string, string[][]> = {
  federal1994: [
    ['adjustableStock', 'foldingStock'],
    ['flashHider', 'threadedBarrel'],
  ],
  newJersey: [
    ['adjustableStock', 'foldingStock'],
    ['flashHider', 'threadedBarrel'],
  ],
  massachusetts: [
    ['adjustableStock', 'foldingStock'],
    ['pistolGrip', 'thumbholeStock'],
    ['flashHider', 'muzzleBrake', 'threadedBarrel'],
  ],
  maryland: [['adjustableStock', 'foldingStock']],
};

type NamePolicy = 'never' | 'listed' | 'ar-always' | 'ar-if-detachable';

const NAME: Record<string, NamePolicy> = {
  california: 'never',
  newYork: 'never',
  newJersey: 'listed',
  maryland: 'ar-always',
  massachusetts: 'ar-if-detachable',
  connecticut: 'listed',
  illinois: 'ar-always',
  cookCounty: 'ar-always',
  washington: 'ar-always',
  colorado: 'never',
  delaware: 'ar-always',
  hawaii: 'never',
  federal1994: 'listed',
};

type Kind = {one: boolean; two: boolean; detachableBan: boolean; noRifle: boolean};

function classify(banType: string): Kind {
  const text = banType.toLowerCase();
  if (text.startsWith('none-for-rifles')) return {one: false, two: false, detachableBan: false, noRifle: true};
  if (text.startsWith('detachable-magazine')) return {one: false, two: false, detachableBan: true, noRifle: false};
  return {
    one: text.includes('one-feature'),
    two: text.includes('two-feature'),
    detachableBan: false,
    noRifle: false,
  };
}

function toReason(feature: RuleFeature): Reason {
  return {feature: feature.feature, text: feature.text};
}

function presentSet(preset: ArmoryPreset, jurisdiction: string): Set<string> {
  const present = new Set(preset.features);
  if (jurisdiction === 'washington' && preset.slots.grip === 'fin') present.add('pistolGrip');
  return present;
}

function magazineState(preset: ArmoryPreset, rule: Rule): 'yes' | 'no' | 'unclear' {
  if (preset.slots.magazine === 'fixed10-permanent') return 'no';
  if (preset.slots.magazine !== 'fixed10-maglock') {
    return preset.features.includes('detachableMagazine') ? 'yes' : 'no';
  }
  if (rule.fixedMagLoopholeAllowed === true) return 'no';
  if (rule.fixedMagLoopholeAllowed === false) return 'yes';
  return 'unclear';
}

function counts(rule: Rule, feature: string): boolean {
  const row = rule.features.find((item) => item.feature === feature);
  return Boolean(row && row.banned === 'counts' && !GATE.has(feature) && !MEASURED.has(feature));
}

function groupCounting(rule: Rule, present: Set<string>, jurisdiction: string): Reason[][] {
  const used = new Set<string>();
  const groups: Reason[][] = [];
  for (const group of COLLAPSE[jurisdiction] ?? []) {
    const hit = group.filter((feature) => counts(rule, feature) && present.has(feature));
    if (!hit.length) continue;
    for (const feature of hit) used.add(feature);
    groups.push(hit.map((feature) => toReason(rule.features.find((item) => item.feature === feature)!)));
  }
  for (const feature of rule.features) {
    if (used.has(feature.feature) || !present.has(feature.feature) || !counts(rule, feature.feature)) continue;
    groups.push([toReason(feature)]);
  }
  return groups;
}

function featureReasons(kind: Kind, rule: Rule, present: Set<string>, jurisdiction: string): Reason[] {
  if (kind.one) {
    return rule.features
      .filter((feature) => feature.banned === true && present.has(feature.feature) && !MEASURED.has(feature.feature) && !GATE.has(feature.feature))
      .map(toReason);
  }
  if (kind.two) {
    const groups = groupCounting(rule, present, jurisdiction);
    return groups.length >= 2 ? groups.flat() : [];
  }
  return [];
}

function overLimit(text: string): number | null {
  const match = text.match(/(?:>|more than|over)\s*(\d+)/i);
  return match ? Number(match[1]) : null;
}

function underLimit(text: string): number | null {
  const match = text.match(/(?:<|less than|under)\s*(\d+)/i);
  return match ? Number(match[1]) : null;
}

function capacityApplies(text: string, detachable: boolean): boolean {
  const fixedPhrase = /fixed magazine/i.test(text);
  const coversDetachable = /large capacity|separately|\bseparate\b|feeding device|lc magazine/i.test(text);
  if (fixedPhrase && !coversDetachable) return !detachable;
  return true;
}

function measuredReasons(rule: Rule, preset: ArmoryPreset, detachable: boolean): Reason[] {
  const reasons: Reason[] = [];
  for (const feature of rule.features) {
    if (feature.banned !== true) continue;
    if (feature.feature === 'magazineCapacityLimit') {
      const limit = overLimit(feature.text);
      if (limit == null || preset.magazineRounds <= limit || !capacityApplies(feature.text, detachable)) continue;
      reasons.push(toReason(feature));
    }
    if (feature.feature === 'overallLengthMin') {
      const minimum = underLimit(feature.text);
      if (minimum == null || preset.overallLengthInches >= minimum) continue;
      reasons.push(toReason(feature));
    }
  }
  return reasons;
}

function nameApplies(policy: NamePolicy, preset: ArmoryPreset, detachable: 'yes' | 'no' | 'unclear'): 'yes' | 'no' | 'unclear' {
  if (policy === 'never') return 'no';
  const targeted = policy === 'listed' ? preset.listedModel : preset.platform === 'ar-pattern';
  if (!targeted) return 'no';
  if (policy === 'ar-if-detachable') {
    if (detachable === 'yes') return 'yes';
    if (detachable === 'no') return 'no';
    return 'unclear';
  }
  return 'yes';
}

function matchedExclusion(rule: Rule, preset: ArmoryPreset): NamedExclusion | undefined {
  const names = preset.names ?? [];
  return rule.namedExclusions?.find((item) => item.name.length > 0 && names.includes(item.name));
}

/** A detachable-magazine rule that limits sale and leaves possession alone. */
function saleRestricted(rule: Rule): boolean {
  if (!rule.banType.toLowerCase().startsWith('detachable-magazine')) return false;
  const notes = rule.notes.toLowerCase();
  const commercial = /manufacture|sale|purchase|transfer/.test(notes);
  const possessionSpared = /possession is outside|not prohibited|is not banned/.test(notes);
  const pathway = /safety-course|course pathway|permit/.test(notes);
  return commercial && possessionSpared && pathway;
}

function namedReason(jurisdiction: string, rule: Rule): Reason {
  if (jurisdiction === 'massachusetts') return {feature: 'namedModel', text: 'Named Colt AR-15 / copy'};
  const sentence = rule.notes.split('. ')[0]?.replace(/\.$/, '') ?? rule.label;
  return {feature: 'namedModel', text: sentence};
}

export function evaluateRule(preset: ArmoryPreset, rule: Rule, jurisdiction: string): Evaluation {
  if (rule.status !== 'VERIFIED') return {verdict: 'unknown', reasons: []};
  const kind = classify(rule.banType);
  if (kind.noRifle) return {verdict: 'compliant', reasons: []};
  const policy = NAME[jurisdiction];
  if (!policy) return {verdict: 'unknown', reasons: []};

  const detachableState = magazineState(preset, rule);
  const present = presentSet(preset, jurisdiction);
  const reasons: Reason[] = [];
  let unclear = false;
  const named = nameApplies(policy, preset, detachableState);
  if (named === 'yes') reasons.push(namedReason(jurisdiction, rule));
  if (named === 'unclear') unclear = true;
  const exclusion = matchedExclusion(rule, preset);

  if (detachableState === 'unclear') {
    const wouldBan = featureReasons(kind, rule, present, jurisdiction);
    if (wouldBan.length || kind.detachableBan) unclear = true;
  } else {
    if (detachableState === 'yes') reasons.push(...featureReasons(kind, rule, present, jurisdiction));
    if (kind.detachableBan && detachableState === 'yes' && !exclusion) {
      const row = rule.features.find((feature) => feature.feature === 'detachableMagazine');
      if (row) reasons.push(toReason(row));
    }
    reasons.push(...measuredReasons(rule, preset, detachableState === 'yes'));
  }

  if (reasons.length && saleRestricted(rule)) return {verdict: 'restricted', reasons};
  if (reasons.length) return {verdict: 'banned', reasons};
  if (unclear) return {verdict: 'unknown', reasons: []};
  if (exclusion && kind.detachableBan && detachableState === 'yes') {
    return {verdict: 'compliant', reasons: [{feature: 'namedExclusion', text: exclusion.reason}]};
  }
  return {verdict: 'compliant', reasons: []};
}

/** Citation line for a badge. A model citation in the rule replaces the jurisdiction line. */
export function citationFor(rule: Rule, preset: ArmoryPreset): string {
  const names = preset.names ?? [];
  const hit = rule.modelCitations?.find((item) => names.includes(item.name));
  return hit?.citation ?? rule.citation;
}

export function evaluate(preset: ArmoryPreset, jurisdiction: string): Evaluation {
  const rule = armoryRules[jurisdiction];
  if (!rule) return {verdict: 'unknown', reasons: []};
  return evaluateRule(preset, rule, jurisdiction);
}
