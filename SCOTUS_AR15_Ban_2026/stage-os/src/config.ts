import rulesJson from '../scenes.json';
import sourcesJson from '../sources.json';
import type {Interjection, SceneRule, Source} from './types';

export const sceneRules = rulesJson as SceneRule[];
export const sources = sourcesJson as Source[];

export function selectScene(interjection: Interjection): SceneRule {
  return sceneRules.find((rule) => interjection.text.toLocaleLowerCase().includes(rule.match.toLocaleLowerCase())) ?? {
    match: '',
    scene: 'default',
    workspace: workspaceForText(interjection.text),
    source: inferSource(interjection.text),
  };
}

export function sourceById(id: string): Source | undefined {
  return sources.find((source) => source.id === id);
}

export function workspaceForText(text: string): SceneRule['workspace'] {
  const lower = text.toLocaleLowerCase();
  if (/\bbugs?\b|\bpatch(?:es)?\b|\bexploits?\b|\bbug-\d+\b/.test(lower)) return 'bugs';
  if (/heller|miller|bruen|rahimi|mcdonald|caetano|deshaney|castle rock|ruling|opinion/.test(lower)) return 'rulings';
  if (/proof|lean|theorem|follows/.test(lower)) return 'proofs';
  if (/test|reason|statute|law|ban/.test(lower)) return 'tests';
  return 'tape';
}

export function inferSource(text: string): string {
  const lower = text.toLocaleLowerCase();
  if (lower.includes('heller')) return 'heller627';
  if (lower.includes('miller')) return 'miller178';
  if (lower.includes('cargill')) return 'cargill429';
  if (lower.includes('staples')) return 'staples603';
  if (lower.includes('bruen')) return 'bruen17';
  if (lower.includes('mcdonald')) return 'mcdonald750';
  if (lower.includes('caetano')) return 'caetano417';
  if (lower.includes('rahimi')) return 'rahimi691';
  if (lower.includes('marbury')) return 'marbury180';
  return 'docket';
}
