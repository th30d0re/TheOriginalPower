import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {selectScene, sourceById} from '../src/config';
import {normalizedWords} from '../src/timing';

const line = {
  id: '9a8f732110edb9b2',
  duration: 58.3,
  text:
    'Justices, the founding generation spoke about arms from both sides of ratification. James Madison, defending the Constitution in Federalist Forty-Six, praised "the advantage of being armed, which the Americans possess over the people of almost every other nation." George Mason opposed ratification. On June fourteenth, seventeen eighty-eight, he reported advice once given to Parliament: "the British Parliament was advised by an artful man, who was governor of Pennsylvania, to disarm the people; that it was the best and most effectual way to enslave them." Patrick Henry, also an opponent, spoke the same day: "The great object is, that every man be armed. Every one who is able may have a gun." In seventeen eighty-nine, the Federalist writer Tench Coxe read Madison\'s proposed amendment the same way: "the people are confirmed by the next article in their right to keep and bear their private arms."',
};

assert.equal(selectScene(line).scene, 'framers-quotes', 'founding line selects framers-quotes');
assert.equal(selectScene(line).workspace, 'proofs', 'framers-quotes lives in proofs');

const words = normalizedWords(line);
const tokens = line.text.match(/\S+/g) ?? [];
const phraseMsOf = (phrase: string) => {
  const want = phrase.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const all = tokens.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const i = all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
  return (words[i]?.[0] ?? 0) * 1000;
};

const atZero = renderToStaticMarkup(<StageOS interjection={line} ms={0} words={words} />);
assert.match(atZero, /data-scene="framers-quotes"/, 'scene root at 0 ms');
assert.match(atZero, /data-window="framers\.quotes"/, 'framers.quotes window at 0 ms');
assert.match(atZero, /data-framer="madison"[^>]*data-framer-state="empty"/, 'Madison slot empty at 0 ms');
assert.match(atZero, /data-framer="mason"[^>]*data-framer-state="empty"/, 'Mason slot empty at 0 ms');
assert.match(atZero, /data-framer="henry"[^>]*data-framer-state="empty"/, 'Henry slot empty at 0 ms');
assert.match(atZero, /data-framer="coxe"[^>]*data-framer-state="empty"/, 'Coxe slot empty at 0 ms');
assert.match(atZero, /James Madison/, 'Madison name on empty slot');
assert.match(atZero, /1788/, 'dates on empty slots');
assert.doesNotMatch(atZero, /data-framer-quote/, 'quotes wait for speaker cues');

const madisonAt = phraseMsOf('James Madison');
const atMadison = renderToStaticMarkup(<StageOS interjection={line} ms={madisonAt + 200} words={words} />);
assert.match(atMadison, /data-framer="madison"[^>]*data-framer-state="active"/, 'Madison active when named');
assert.match(atMadison, /advantage[\s\S]*being[\s\S]*armed/, 'Madison quote revealed');
assert.match(atMadison, /data-source-id="fed46"/, 'Madison QR source');

const masonAt = phraseMsOf('George Mason');
const atMason = renderToStaticMarkup(<StageOS interjection={line} ms={masonAt + 200} words={words} />);
assert.match(atMason, /data-framer="mason"[^>]*data-framer-state="active"/, 'Mason active when named');
assert.match(atMason, /data-framer="madison"[^>]*data-framer-state="dim"/, 'Madison dims after Mason');
assert.match(atMason, /reporting advice given to Parliament/, 'Mason reporting tag');
assert.match(atMason, /enslave[\s\S]*them/, 'Mason quote');
assert.match(atMason, /data-source-id="mason_va_1788"/, 'Mason QR source');

const henryAt = phraseMsOf('Patrick Henry');
const atHenry = renderToStaticMarkup(<StageOS interjection={line} ms={henryAt + 200} words={words} />);
assert.match(atHenry, /data-framer="henry"[^>]*data-framer-state="active"/, 'Henry active when named');
assert.match(atHenry, /every[\s\S]*man[\s\S]*be[\s\S]*armed/, 'Henry quote');
assert.match(atHenry, /data-source-id="henry_va_1788"/, 'Henry QR source');

const coxeAt = phraseMsOf('Tench Coxe');
const atCoxe = renderToStaticMarkup(<StageOS interjection={line} ms={coxeAt + 200} words={words} />);
assert.match(atCoxe, /data-framer="coxe"[^>]*data-framer-state="active"/, 'Coxe active when named');
assert.match(atCoxe, /private[\s\S]*arms/, 'Coxe quote');
assert.match(atCoxe, /data-source-id="coxe_1789"/, 'Coxe QR source');

assert.ok(sourceById('fed46')?.url.includes('Madison/01-10-02-0261'), 'fed46 URL');
assert.ok(sourceById('mason_va_1788')?.url.includes('a1_8_12s27'), 'mason URL');
assert.ok(sourceById('henry_va_1788')?.url.includes('a1_8_12s27'), 'henry URL');
assert.ok(sourceById('coxe_1789')?.url.includes('Madison/01-12-02-0144'), 'coxe URL');

console.log('framersQuotes tests passed');
