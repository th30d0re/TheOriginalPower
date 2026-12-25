import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {gallerySamples} from '../src/gallery';
import {ARMORY_GALLERY_BEATS, ARMORY_SAMPLE, ArmoryStage} from '../src/scenesArmory';

const htmlAt = (ms: number, beats = ARMORY_GALLERY_BEATS) => renderToStaticMarkup(<ArmoryStage ms={ms} beats={beats} />);
const still = (html: string) => html.replace(/data-ms="\d+"/, '');

assert.equal(ARMORY_GALLERY_BEATS.length, 5);
assert.deepEqual(ARMORY_GALLERY_BEATS.map((beat) => beat.at), [0, 6000, 12000, 18000, 24000]);
assert.equal(ARMORY_SAMPLE.interjection.duration, 30);
assert.equal(gallerySamples[10]?.interjection.id, 'sample-armory'); // gallery ?scene=10 links

const atStart = htmlAt(1000);
const atStartAgain = htmlAt(1000);
assert.equal(atStart, atStartAgain, 'same millisecond renders the same markup');
assert.match(atStart, /data-scene="armory"/);
assert.match(atStart, /data-desktop-grid="1"/);
assert.match(atStart, /data-window-stack="1"/);
assert.match(atStart, /Standard AR-15/);
assert.match(atStart, /data-jurisdiction="california" data-verdict="banned"|data-verdict="banned" data-jurisdiction="california"/);
assert.match(atStart, /data-slot="grip" data-tone="red"/);
assert.match(atStart, /data-slot="selector" data-tone="none"/);
assert.match(atStart, /red = part the rule lists/);
assert.match(atStart, /gold = part swapped in this build/);
assert.match(atStart, /amber ring = fixed-magazine device/);
assert.match(atStart, /data-slot="barrel" data-tone="none"/);
assert.match(atStart, /data-lug="red"/);
assert.match(atStart, /frontSight\.lug/);
assert.match(atStart, /data-model="assets\/models\/ar15_dd\.glb"/);
assert.match(atStart, /barrel\.16/);
assert.match(atStart, /Flash hider/);
assert.match(atStart, /Detachable 30/);
assert.match(atStart, /16 in/);
assert.doesNotMatch(atStart, /NFA machine gun/);
assert.doesNotMatch(atStart, /sear|drill|auto sear|conversion kit/i);

assert.notEqual(still(htmlAt(1000)), still(htmlAt(4000)), 'the loadout changes within 3s');

const featureless = htmlAt(7000);
assert.match(featureless, /California featureless/);
assert.match(featureless, /data-verdict="compliant" data-jurisdiction="california"/);
assert.match(featureless, /data-slot="grip" data-tone="hot"/);
assert.match(featureless, /data-slot="selector" data-tone="none"/);
assert.match(featureless, /Fin grip \(featureless\)/);
assert.match(featureless, /Springfield SAINT 5\.56 California Compliant \(discontinued\)/);
assert.match(featureless, /grip\.fin/);
assert.match(featureless, /muzzle\.brake/);
assert.match(featureless, /stock\.featureless/);
assert.doesNotMatch(featureless, /\(model pending\)/);

const fixed = htmlAt(13000);
assert.match(fixed, /Same action\. Same cartridge\. Same barrel\./);
assert.match(fixed, /Pen\. Code § 30515\(b\):/);
assert.match(fixed, /an ammunition feeding device contained in, or permanently attached to, a firearm in such a manner that the device cannot be removed without disassembly of the firearm action/);
assert.match(fixed, /5471\(k\)/);
assert.match(fixed, /5471\(n\)/);
assert.match(fixed, /5471\(p\)/);
assert.match(fixed, /5471\(f\)/);
assert.match(fixed, /5471\(pp\)/);
assert.match(fixed, /data-callout="magLock\.block"/);
assert.match(fixed, /magazine\.10/);
assert.match(fixed, /data-verdict="compliant" data-jurisdiction="california"/);
assert.doesNotMatch(fixed, /data-verdict="unknown"/);
assert.doesNotMatch(fixed, /data-jurisdiction="newYork"/);
assert.doesNotMatch(fixed, /data-jurisdiction="massachusetts"/);
assert.doesNotMatch(fixed, /\(model pending\)/);

const postban = htmlAt(19000);
assert.match(postban, /1994 post-ban/);
assert.match(postban, /data-verdict="compliant" data-jurisdiction="federal1994"/);
assert.match(postban, /data-verdict="banned" data-jurisdiction="california"/);
assert.match(postban, /stock\.featureless/);
assert.match(postban, /Pinned, welded/);
assert.match(postban, /muzzle\.brakePinned/);
assert.match(postban, /Brake, pinned, welded/);
assert.doesNotMatch(postban, /Thread protector/);
assert.doesNotMatch(postban, /stock\.fixedA2/);

const mini = htmlAt(25000);
assert.match(mini, /Ruger Mini-14 Ranch Rifle/);
assert.match(mini, /Same cartridge\./);
assert.doesNotMatch(mini, /Same action/);
assert.match(mini, /data-verdict="compliant" data-jurisdiction="massachusetts"/);
assert.match(mini, /G\.L\. c\. 140 § 121; AG Enforcement Notice \(2016\)/);
assert.match(mini, /data-verdict="compliant" data-jurisdiction="colorado"/);
assert.match(mini, /excluded by name/);
assert.doesNotMatch(mini, /sale restricted/);
assert.match(mini, /mini14\.glb/);
assert.match(mini, /data-model="assets\/models\/ar15_dd\.glb" data-changes="0"/);

const machineGun = htmlAt(1000, [{at: 0, preset: 'm16a2', jurisdictions: ['california']}]);
assert.match(machineGun, /NFA machine gun · civilian transfer frozen 1986/);
assert.match(machineGun, /Select-fire/);
assert.match(machineGun, /data-slot="selector" data-tone="hot"/);
assert.match(machineGun, /Carry handle/);
assert.match(machineGun, /stock\.fixedA2/);
assert.match(machineGun, /barrel\.20/);
assert.match(machineGun, /data-model="assets\/models\/ar15_cad\.glb"/);
assert.match(machineGun, /carryHandle\.a2/);
assert.doesNotMatch(machineGun, /\(model pending\)/);

const m4 = htmlAt(1000, [{at: 0, preset: 'm4', jurisdictions: ['california']}]);
assert.match(m4, /data-model="assets\/models\/ar15_colt\.glb"/);
assert.match(m4, /data-parts="barrel\.14_5 frontSight\.lug"/, 'the M4 kit has only the parts that ar15_colt_parts.glb holds');

console.log('armory scene tests passed');
