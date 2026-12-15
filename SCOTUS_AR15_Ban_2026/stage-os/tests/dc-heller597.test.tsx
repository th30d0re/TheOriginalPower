import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {mapTargets, viewAt} from '../src/UsMap';
import {sourceById} from '../src/config';
import {normalizedWords, textWords} from '../src/timing';
import type {Interjection, WordInterval} from '../src/types';
import rulings from '../src/rulings.json';

const focus = (text: string) => {
  const words = normalizedWords({id: 'map-test', text, duration: 10});
  return mapTargets(textWords(text), words, 10000).at(-1)?.name;
};
for (const text of ['Congress sets the rule.', 'The Supreme Court decides.', 'This Court hears the case.', 'Washington, D.C. is the capital.', 'The District of Columbia is here.']) assert.equal(focus(text), 'D.C.', text);
for (const text of ['Washington bans these rifles.', 'Washington State bans these rifles.', 'The State of Washington bans these rifles.']) assert.equal(focus(text), 'Washington', text);
assert.notEqual(focus('George Washington spoke.'), 'D.C.');
assert.notEqual(focus('The Connecticut Supreme Judicial Court ruled.'), 'D.C.');
assert.equal(focus('Congress regulates Connecticut.'), 'D.C.', 'federal sentence keeps Congress in focus');
assert.equal(focus('Congress regulates. Washington bans rifles.'), 'Washington', 'next sentence can select Washington state');
assert.equal(focus('Congress regulates. The argument continues.'), 'United States', 'D.C. focus clears in the next unrelated sentence');

const dir = '../studio_next/public/interjections/';
const items: Interjection[] = JSON.parse(fs.readFileSync(dir + 'manifest.json', 'utf8')).items;
const timing: Record<string, WordInterval[]> = JSON.parse(fs.readFileSync(dir + 'words.json', 'utf8'));
const render = (item: Interjection, ms: number) => renderToStaticMarkup(<StageOS interjection={item} words={timing[item.id]} ms={ms} />);
const congress = items.find(item => item.text.includes('textual point with full respect'))!;
assert.ok(congress, 'live Congress line exists');
const congressTokens = textWords(congress.text);
const congressAt = timing[congress.id][congressTokens.findIndex(t => t === 'Congress')][0] * 1000;
const congressHtml = render(congress, congressAt + 1800);
assert.match(congressHtml, /data-map-focus="D.C."/, 'the real Sotomayor turn displays the D.C. map');
const target = mapTargets(congressTokens, timing[congress.id], congressAt + 1800);
assert.deepEqual(viewAt(target, congressAt + 1800).box, target.at(-1)!.box, 'D.C. zoom has settled');

const specification = items.find(item => item.text.startsWith("Let's start with the specification itself"))!;
assert.ok(specification, 'live specification line exists');
const tokens = textWords(specification.text);
const startIndex = tokens.findIndex(t => /^Heller/.test(t));
const endIndex = tokens.findIndex((t, i) => i > startIndex && t === 'In' && tokens[i + 1] === 'my');
const start = timing[specification.id][startIndex][0] * 1000;
const end = timing[specification.id][endIndex][0] * 1000;
assert.match(render(specification, start - 100), /data-scene="amendment-diagram"/);
const page = render(specification, start + 2000);
assert.match(page, /data-scene="heller597"/);
assert.match(page, /heller597_page\.png/, 'real page image occupies the workspace');
assert.match(page, /District of Columbia v. Heller, page 597/);
assert.doesNotMatch(page, /data-window="amendment.map"/, 'diagram does not cover the opinion');
assert.match(render(specification, end + 100), /data-scene="amendment-diagram"/, 'diagram returns with the next sentence');
assert.equal(render(specification, start + 2000), page, 'backward scrub reproduces the same ruling DOM');
assert.ok(rulings.find(row => row.id === 'heller597')?.highlights_page.length);
assert.ok(sourceById('heller597')?.url.endsWith('#page=28'));

// Audit every recorded line at each place cue while the mainland map is visible.
let maps = 0;
for (const item of items) {
  const ts = textWords(item.text), ws = timing[item.id];
  if (!ws) continue;
  for (let i = 0; i < ts.length; i += 1) {
    const phrase = ts.slice(i, i + 3).join(' ');
    const federal = /^(?:Congress\b|Supreme Court\b|this Court\b|D\.?C\.?\b|District of Columbia\b)/i.test(phrase);
    const washington = /^Washington\b/i.test(phrase) && !/^Washington,?\s+D\.?C\.?/i.test(phrase);
    if (!federal && !washington) continue;
    const ms = ws[i][0] * 1000 + 50;
    const html = render(item, ms);
    if (!html.includes('class="us-map"')) continue;
    maps += 1;
    if (federal) assert.match(html, /data-map-focus="D.C."/, item.id + ' ' + phrase);
    if (washington && !/Congress|Supreme Court|this Court/i.test(item.text)) assert.doesNotMatch(html, /data-map-focus="D.C."/, item.id + ' Washington state');
  }
}
console.log(`D.C./Heller checks pass; ${maps} visible map cues audited. Congress ${congress.id} ${(congressAt / 1000).toFixed(2)}s; Heller ${specification.id} ${(start / 1000).toFixed(2)}–${(end / 1000).toFixed(2)}s.`);
