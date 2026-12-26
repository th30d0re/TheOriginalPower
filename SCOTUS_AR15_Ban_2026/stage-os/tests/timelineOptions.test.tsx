import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {CAROUSEL, carouselAt, FLASH, flashAt, FLASH_MS} from '../src/scenesOptions';
import {DOTS, TIMELINE_SETS, TIMELINE_W} from '../src/scenesTimeline';
import {FEATURE_SETS} from '../src/scenesFeatures';
import {normalizedWords} from '../src/timing';

// Timeline: the numbers on screen are the numbers in the data, and no dot hides another.
for (const set of TIMELINE_SETS) for (const step of set.steps) {
  assert.equal(DOTS.filter((d) => step.lit(d.law)).length, Number(step.count), `${step.heading}: count`);
  for (const tag of step.tags ?? []) assert.ok(step.lit(DOTS.find((d) => d.law.id === tag.id)!.law), `${tag.text} labels a lit dot`);
}
assert.equal(DOTS.length, 91);
DOTS.forEach((a, i) => {
  assert.ok(a.x > 10 && a.x < TIMELINE_W - 10 && a.y > 54, `${a.law.id} stays in the picture`);
  DOTS.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 20, `${a.law.id} and ${b.law.id} do not overlap`));
});

// Accessories: outside parts only, slow enough cuts, and one change for each cut.
assert.ok(1000 / FLASH_MS <= 3, 'three cuts a second or fewer');
for (const o of [...FLASH, ...CAROUSEL]) assert.match(o.node!, /^(stock\.(fixedA2|sopmod|minimal)|grip\.fin|magazine|muzzle|barrel|foregrip|carryHandle)/, `${o.label} is an outside part`);
FLASH.forEach((o, i) => assert.equal(flashAt((i + 0.5) * FLASH_MS + FLASH_MS).current, o));
CAROUSEL.forEach((o, i) => {
  const locked = carouselAt((i + 0.6) * 1000, CAROUSEL.length * 1000);
  assert.ok(locked.locked && locked.current === o);
  assert.ok(locked.offsets[o.node!].every((v) => Math.abs(v) < 1e-9), `${o.label} locks in its place`);
});

const line = {id: 'sample-options', duration: 20, text: "Let's pause on Elizabeth Prelogar's two sentences: They come in all kinds of varieties. They have all kinds of different features. She meant handguns, and those exact words describe the AR-fifteen platform too. Let's compare a semiautomatic Glock nineteen and a semiautomatic AR-pattern rifle."};
const words = normalizedWords(line);
const html = (ms: number) => renderToStaticMarkup(<StageOS interjection={line} ms={ms} words={words} />);
const seen = Array.from({length: 40}, (_, i) => html(i * 500));
assert.ok(seen.some((h) => h.includes('data-options="flash"')) && seen.some((h) => h.includes('data-options="carousel"')), 'both scenes play');
assert.doesNotMatch(seen[39], /data-options/, 'the comparison goes back to the spoken words');

// The 5-round magazine is the 30-round body with a block, cut open. It is never the squeezed model that clipped.
const laws = {id: 'sample-laws', duration: 32, text: "Now let's read the two laws before the Supreme Court. Neither law sets a bore-size threshold. Both laws ban an AR-fifteen even with a five-round magazine."};
const lawWords = normalizedWords(laws);
const lawHtml = (ms: number) => renderToStaticMarkup(<StageOS interjection={laws} ms={ms} words={lawWords} />);
assert.match(lawHtml(31000), /30-round body, blocked at 5/);
assert.ok(Object.values(FEATURE_SETS).flat().every((f) => !f.part?.startsWith('magazine') || !f.scaleY), 'no squeezed magazine');
assert.ok(FEATURE_SETS["Now let's read the two laws"].some((f) => f.cut));

console.log('timeline and accessory scenes ok');
