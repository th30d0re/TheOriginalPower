import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {selectScene} from '../src/config';
import {normalizedWords} from '../src/timing';

const line = {
  id: '014147b8710945ad',
  duration: 48,
  text:
    "We keep running into the common-use bug from Roberts and Kagan's day-one exchange. There, the missing unit was timing. Here, Sotomayor shifts it to firing frequency, arguing the rifle falls outside self-defense because people shoot it rarely. Her best reply is that use implies active firing. Seat belts, fire extinguishers, and the Court marshals' sidearms protect people daily without firing a shot. Some tyranny is already here. The Declaration of Independence sets a further threshold in these words: \"when a long train of abuses and usurpations, pursuing invariably the same Object evinces a design to reduce them under absolute Despotism, it is their right, it is their duty, to throw off such Government.\" If these rifles are rarely fired in defense, that's good news. It means the country is still short of that threshold. The error is conflating lawful use with defensive shootings, and Justice Sotomayor has already said these rifles are used for \"target practice, which is what many of these types of rifles are being used for.\"",
};

const words = normalizedWords(line);
const tokens = line.text.match(/\S+/g) ?? [];
const phraseMsOf = (phrase: string) => {
  const want = phrase.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const all = tokens.map((w) => w.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/'/g, ''));
  const i = all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
  return (words[i]?.[0] ?? 0) * 1000;
};
const marshalsAt = phraseMsOf('Court marshals');

assert.equal(selectScene(line).scene, 'default', 'common-use line stays on default outside the photo beat');
assert.match(
  renderToStaticMarkup(<StageOS interjection={line} ms={2000} words={words} />),
  /data-scene="default"/,
  'early beats stay on the owned default scene',
);

const atBeat = renderToStaticMarkup(<StageOS interjection={line} ms={marshalsAt + 200} words={words} />);
assert.match(atBeat, /data-scene="police-scar"/, 'photo beat opens at Court marshals');
assert.match(atBeat, /scotus_police\.jpg/, 'photo window title');
assert.match(atBeat, /scotus_police_scar\.webp/, 'portrait still asset');
assert.match(atBeat, /U\.S\. Supreme Court Police, outside the Court/, 'caption title');
assert.match(
  atBeat,
  /FN SCAR-pattern rifle: pistol grip, folding stock, flash hider, detachable magazine — the features feature-based bans list\./,
  'caption body exact',
);
assert.match(atBeat, /Photo: UPI/, 'UPI credit on screen');
assert.doesNotMatch(atBeat, /AR-15|select-fire|semi-auto|semiautomatic/i, 'no AR-15 / fire-mode claims');
assert.match(atBeat, /data-cell="scar-photo"[^>]*data-hidden="0"/, 'photo cell visible at beat');
assert.match(atBeat, /fadeDuration|data-fading="1"|data-hidden="0"/, 'fade path present');

const quoteAt = phraseMsOf('The Declaration of Independence sets');
const quoteEnd = phraseMsOf('If these rifles are rarely fired');
const atQuote = renderToStaticMarkup(<StageOS interjection={line} ms={quoteEnd - 50} words={words} />);
assert.match(atQuote, /data-scene="declaration"/, 'the quoted document is on screen for the quote');
assert.match(atQuote, /declaration_dunlap\.webp/, 'the page is the Dunlap broadside');
assert.match(atQuote, /National Archives/, 'the document has its credit');
assert.equal((atQuote.match(/rx="3"/g) ?? []).length, 2, 'both quoted lines are highlighted by the end');
assert.match(
  renderToStaticMarkup(<StageOS interjection={line} ms={quoteAt + 50} words={words} />),
  /data-scene="declaration"/,
  'the document replaces the photo when he names it',
);

const afterHold = renderToStaticMarkup(<StageOS interjection={line} ms={Math.max(marshalsAt + 9200, quoteEnd + 100)} words={words} />);
assert.doesNotMatch(afterHold, /data-scene="police-scar"/, 'photo hands back after ~9 s');
assert.match(afterHold, /data-scene="default"/, 'line returns to default after the beat');

console.log('policeScar tests passed');
