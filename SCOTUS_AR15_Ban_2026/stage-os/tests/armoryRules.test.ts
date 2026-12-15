import assert from 'node:assert/strict';
import {armoryRules, evaluate, evaluateRule, presetById, presets, type ArmoryPreset} from '../src/armoryRules';

const features = (preset: ArmoryPreset, jurisdiction: string) => evaluate(preset, jurisdiction).reasons.map((reason) => reason.feature);
const standard = presetById('standard-ar15');
const fixed = presetById('ca-fixed-mag');
const featureless = presetById('ca-featureless');
const postban = presetById('federal-postban');
const mini = presetById('mini14');

const withFeatures = (id: string, list: string[]): ArmoryPreset => ({
  ...standard,
  id,
  magazineRounds: 10,
  slots: {...standard.slots, magazine: 'detachable10'},
  features: list,
});

assert.deepEqual(
  features(standard, 'california').sort(),
  ['adjustableStock', 'flashHider', 'pistolGrip'],
  'standard AR in California is banned for pistol grip, adjustable stock, and flash hider',
);
assert.equal(evaluate(standard, 'california').verdict, 'banned');

assert.equal(evaluate(fixed, 'california').verdict, 'compliant', 'California fixed-magazine build');
assert.deepEqual(evaluate(fixed, 'california').reasons, []);

assert.equal(evaluate(featureless, 'california').verdict, 'compliant', 'California featureless build');
assert.deepEqual(evaluate(featureless, 'california').reasons, []);

assert.equal(evaluate(standard, 'federal1994').verdict, 'banned', 'standard AR fails the 1994 two-feature test');
assert.ok(features(standard, 'federal1994').includes('pistolGrip'));
assert.ok(features(standard, 'federal1994').includes('adjustableStock'));
assert.equal(evaluate(postban, 'federal1994').verdict, 'compliant', 'one counting feature stays under the two-feature line');
assert.equal(postban.slots.stock, 'fixedFeatureless');
assert.equal(postban.slots.grip, 'pistol');
// A removable muzzle device means a threaded barrel. Under the federal 1994 and New Jersey two-feature tests
// that counts next to a pistol grip, so these rifles need a permanently attached brake.
assert.equal(postban.slots.muzzle, 'brakePinned');
assert.equal(presetById('nj-compliant').slots.muzzle, 'brakePinned');
assert.equal(evaluate({...postban, features: [...postban.features, 'threadedBarrel']}, 'federal1994').verdict, 'banned');
assert.equal(evaluate({...postban, features: [...postban.features, 'threadedBarrel']}, 'newJersey').verdict, 'banned');
assert.deepEqual(evaluate(postban, 'federal1994').reasons, []);

const gripOnly = withFeatures('grip-only', ['pistolGrip', 'detachableMagazine']);
assert.equal(evaluate(gripOnly, 'california').verdict, 'banned', 'one feature is enough in California');
assert.equal(evaluate(gripOnly, 'federal1994').verdict, 'compliant', 'one feature is inside the 1994 test');

const muzzleOnly = withFeatures('muzzle-only', ['flashHider', 'threadedBarrel', 'detachableMagazine']);
assert.equal(evaluate(muzzleOnly, 'federal1994').verdict, 'compliant', 'flash hider and threads are one federal characteristic');
assert.equal(evaluate(muzzleOnly, 'california').verdict, 'banned');

const massachusetts = evaluate(standard, 'massachusetts');
assert.equal(massachusetts.verdict, 'banned');
assert.ok(
  massachusetts.reasons.some((reason) => reason.feature === 'namedModel' && /Named Colt AR-15 \/ copy/.test(reason.text)),
  'Massachusetts standard AR is a named Colt AR-15 copy',
);

for (const id of ['california', 'massachusetts', 'maryland', 'federal1994', 'newYork', 'hawaii']) {
  assert.equal(evaluate(mini, id).verdict, 'compliant', `Mini-14 is compliant in ${id}`);
}
assert.equal(evaluate(standard, 'colorado').verdict, 'restricted', 'Colorado restricts sale of a detachable-magazine rifle');
const ranch = evaluate(mini, 'colorado');
assert.notEqual(ranch.verdict, 'restricted', 'the named Ranch Rifle is outside the Colorado sale restriction');
assert.equal(ranch.verdict, 'compliant');
assert.ok(ranch.reasons.some((reason) => reason.feature === 'namedExclusion' && reason.text === 'excluded by name'), 'the badge reason names the exclusion');
const otherMini: ArmoryPreset = {...mini, id: 'mini14-other', names: ['Ruger Mini-14 folding stock']};
assert.equal(evaluate(otherMini, 'colorado').verdict, 'restricted', 'a Mini-14 variant outside the named list stays restricted');
assert.equal(evaluateRule(mini, {...armoryRules.colorado, namedExclusions: []}, 'colorado').verdict, 'restricted', 'without the named list the Ranch Rifle is restricted');
const permanent: ArmoryPreset = {
  ...standard,
  id: 'permanent-10',
  magazineRounds: 10,
  slots: {...standard.slots, magazine: 'fixed10-permanent'},
  features: standard.features.filter((feature) => feature !== 'detachableMagazine'),
};
assert.notEqual(evaluate(permanent, 'colorado').verdict, 'restricted');
assert.equal(evaluate(permanent, 'colorado').verdict, 'compliant', 'a permanently fixed 10-round rifle is outside the Colorado sale restriction');
const possessionBan = {
  ...armoryRules.colorado,
  notes: 'Possession of a semiautomatic rifle with a detachable magazine is banned.',
};
assert.equal(evaluateRule(standard, possessionBan, 'colorado').verdict, 'banned', 'a possession ban stays banned');

assert.equal(evaluate(presetById('ny-safe'), 'newYork').verdict, 'compliant');
assert.equal(evaluate(featureless, 'newYork').verdict, 'banned');
assert.ok(features(featureless, 'newYork').includes('muzzleBrake'));
assert.equal(featureless.slots.muzzle, 'brake');
assert.equal(featureless.slots.grip, 'fin');
assert.equal(featureless.slots.stock, 'fixedFeatureless');
assert.equal(featureless.slots.magazine, 'detachable10');
assert.equal(featureless.slots.barrelInches, 16);
assert.match(featureless.example ?? '', /Springfield SAINT 5\.56 California Compliant/);
assert.equal(evaluate(fixed, 'newYork').verdict, 'unknown', 'New York does not verify the mag-lock');

assert.equal(evaluate(presetById('nj-compliant'), 'newJersey').verdict, 'compliant');
assert.equal(evaluate(presetById('md-imitation'), 'maryland').verdict, 'banned');
assert.ok(features(presetById('md-imitation'), 'maryland').includes('namedModel'));
assert.equal(evaluate(presetById('il-cook-ar'), 'illinois').verdict, 'banned');
assert.equal(evaluate(presetById('il-cook-ar'), 'cookCounty').verdict, 'banned');
assert.ok(!features(standard, 'cookCounty').includes('pistolGrip'), 'Cook County does not list a stocked pistol grip');

assert.equal(evaluate(standard, 'hawaii').verdict, 'compliant');
assert.equal(evaluate(fixed, 'colorado').verdict, 'restricted', 'a mag-lock is still detachable, so Colorado restricts the sale');
assert.equal(evaluate(standard, 'no-such-state').verdict, 'unknown');
assert.equal(evaluateRule(standard, {...armoryRules.california, status: 'UNVERIFIED'}, 'california').verdict, 'unknown');

const ids = ['standard-ar15', 'm16a2', 'm4', 'federal-postban', 'ca-featureless', 'ca-fixed-mag', 'ny-safe', 'nj-compliant', 'md-imitation', 'il-cook-ar', 'ma-ar-pattern', 'mini14'];
assert.deepEqual(presets.map((preset) => preset.id), ids);
for (const preset of presets) {
  for (const feature of preset.features) {
    assert.equal(['sear', 'trigger', 'bolt', 'hammer', 'disconnector'].includes(feature), false, feature);
  }
  for (const id of Object.keys(armoryRules)) {
    const verdict = evaluate(preset, id).verdict;
    assert.ok(verdict === 'compliant' || verdict === 'banned' || verdict === 'restricted' || verdict === 'unknown', `${preset.id} ${id}`);
  }
}

console.log('armoryRules tests passed');
