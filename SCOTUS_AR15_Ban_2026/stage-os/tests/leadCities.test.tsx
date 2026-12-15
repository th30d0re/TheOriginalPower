import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {normalizedWords, phraseMs} from '../src/timing';
import type {Interjection, WordInterval} from '../src/types';

const dir = '../studio_next/public/interjections/';
const items: Interjection[] = JSON.parse(fs.readFileSync(dir + 'manifest.json', 'utf8')).items;
const timing: Record<string, WordInterval[]> = JSON.parse(fs.readFileSync(dir + 'words.json', 'utf8'));

const render = (item: Interjection, ms: number, words?: WordInterval[]) =>
  renderToStaticMarkup(<StageOS interjection={item} words={words ?? timing[item.id]} ms={ms} />);
const bars = (html: string) => [...html.matchAll(/data-bar="([^"]+)"/g)].map((match) => match[1]);
const rectWidth = (html: string, name: string) => {
  const tag = (html.match(/<rect\b[^>]*>/g) ?? []).find((rect) => rect.includes(`data-bar="${name}"`));
  assert.ok(tag, name);
  return Number(tag!.match(/width="([^"]+)"/)?.[1]);
};

const line = items.find((item) => item.id === '46ec637224f6735b')!;
assert.ok(line, 'installed Chicago line');
assert.ok(line.text.startsWith('Chicago is one city'), 'chart 1 rides the installed line');
const words = timing[line.id];
const at = (phrase: string) => phraseMs(line, phrase, words);

const start = render(line, 800);
assert.match(start, /Lead vs poverty: how well each tracks gun violence/);
assert.match(start, /childhood lead/);
assert.match(start, /poverty/);
assert.deepEqual(bars(start).filter((name) => name.endsWith(' lead')), ['Chicago lead']);
assert.ok(bars(start).includes('Chicago poverty'));
assert.match(start, />0\.88<\/span>/);
assert.match(start, />0\.78<\/span>/);
assert.ok(rectWidth(start, 'Chicago lead') > 700);

const beforeMilwaukee = render(line, at('Milwaukee scores') - 40);
assert.ok(!bars(beforeMilwaukee).some((name) => name.startsWith('Milwaukee')));
const milwaukee = render(line, at('Milwaukee scores') + 800);
assert.ok(bars(milwaukee).includes('Milwaukee lead'));
assert.ok(bars(milwaukee).includes('Milwaukee poverty'));
assert.match(milwaukee, />0\.73<\/span>/);
assert.match(milwaukee, />0\.44<\/span>/);

const philadelphia = render(line, at('Philadelphia scores') + 800);
assert.ok(bars(philadelphia).includes('Philadelphia lead'));
assert.match(philadelphia, />0\.55<\/span>/);
assert.ok(!bars(render(line, at('Philadelphia scores') - 40)).some((name) => name.startsWith('Philadelphia')));

const minneapolis = render(line, at('Minneapolis scores') + 800);
assert.ok(bars(minneapolis).includes('Minneapolis lead'));
assert.match(minneapolis, />0\.43<\/span>/);

const nyAt = at('New York and Detroit');
assert.ok(!bars(render(line, nyAt - 40)).some((name) => name.startsWith('New York') || name.startsWith('Detroit')));
const ny = render(line, nyAt + 800);
assert.ok(bars(ny).includes('New York City lead'));
assert.ok(bars(ny).includes('Detroit lead'));
assert.match(ny, />0\.09<\/span>/);
assert.match(ny, />0\.12<\/span>/);
assert.match(ny, /class="map-label card-heading red"/);

const statesAt = at('Across the states');
assert.ok(!bars(render(line, statesAt - 40)).includes('US states lead'));
const states = render(line, statesAt + 800);
assert.equal(rectWidth(states, 'US states lead'), 0);
assert.match(states, />\u22120\.23<\/span>/);
assert.ok(rectWidth(states, 'US states poverty') > 500);

const countiesAt = at('across counties');
assert.ok(countiesAt > statesAt);
assert.ok(!bars(render(line, countiesAt - 40)).includes('US counties lead'));
const counties = render(line, countiesAt + 800);
assert.ok(rectWidth(counties, 'US counties lead') > 180 && rectWidth(counties, 'US counties lead') < 240);
assert.ok(bars(counties).includes('US counties poverty'));

const togetherText = "Let's put lead and poverty together. In Chicago, the two explain eighty-five percent of the difference in shootings between neighborhoods. In Milwaukee and New York, they explain more than half. In Philadelphia and across the states, they explain a bit under half. Detroit is the outlier, at three percent, and poverty misses there too. Let's look at the dates. Detroit's blood tests are from twenty seventeen, after its shootings from twenty fourteen to twenty sixteen. In the lead research, the harm to young children shows up as crime about twenty years later. Chicago is the only city here measured with that gap: lead from nineteen ninety-nine to two thousand three, and shootings from twenty twenty-one to twenty twenty-five. The other cities measure lead within about ten years of the shootings, or in the same years.";
const together: Interjection = {id: 'lead-together-draft', text: togetherText, duration: 70};
const togetherWords = normalizedWords(together);
const tat = (phrase: string) => phraseMs(together, phrase, togetherWords);
const show = (ms: number) => render(together, ms, togetherWords);

const chicagoBoth = tat('In Chicago, the two explain');
assert.ok(!bars(show(chicagoBoth - 40)).includes('Chicago both'));
const chicagoHtml = show(chicagoBoth + 800);
assert.match(chicagoHtml, /Lead and poverty together/);
assert.doesNotMatch(chicagoHtml, /When lead was measured/);
assert.ok(bars(chicagoHtml).includes('Chicago lead'));
assert.ok(bars(chicagoHtml).includes('Chicago poverty'));
assert.ok(bars(chicagoHtml).includes('Chicago both'));
assert.match(chicagoHtml, />85%<\/span>/);
assert.ok(!bars(chicagoHtml).some((name) => name.startsWith('Milwaukee') || name.startsWith('Minneapolis') || name.startsWith('US counties')));

const half = tat('In Milwaukee and New York');
const halfHtml = show(half + 800);
assert.ok(bars(halfHtml).includes('Milwaukee both'));
assert.ok(bars(halfHtml).includes('New York City both'));
assert.match(halfHtml, />56%<\/span>/);
assert.match(halfHtml, />54%<\/span>/);

const under = tat('In Philadelphia and across the states');
const underHtml = show(under + 800);
assert.ok(bars(underHtml).includes('Philadelphia both'));
assert.ok(bars(underHtml).includes('US states both'));
assert.match(underHtml, />44%<\/span>/);
assert.ok(!bars(underHtml).includes('Detroit both'));

const outlier = tat('Detroit is the outlier');
const outlierHtml = show(outlier + 800);
assert.ok(bars(outlierHtml).includes('Detroit both'));
assert.match(outlierHtml, />3%<\/span>/);
assert.match(outlierHtml, /class="map-label card-heading red"/);

const datesAt = tat("Let's look at the dates");
const detroitAt = tat("Detroit's blood tests");
const onlyAt = tat('Chicago is the only city');
const othersAt = tat('The other cities');
assert.ok(outlier < datesAt && datesAt < detroitAt && detroitAt < onlyAt && onlyAt < othersAt);

const beforeDates = show(datesAt - 1);
const atDates = show(datesAt);
assert.match(beforeDates, /Lead and poverty together/);
assert.doesNotMatch(beforeDates, /When lead was measured/);
assert.ok(bars(beforeDates).includes('Detroit both'));
assert.match(atDates, /When lead was measured, and when the shootings happened/);
assert.doesNotMatch(atDates, /Lead and poverty together/);
assert.match(atDates, />1995</);
assert.match(atDates, />2026</);
assert.equal(bars(atDates).length, 0);

const detroitHtml = show(detroitAt + 800);
assert.ok(bars(detroitHtml).includes('Detroit lead'));
assert.ok(bars(detroitHtml).includes('Detroit shootings'));
assert.match(detroitHtml, /lead tested after the shootings/);
assert.match(detroitHtml, />2017</);
assert.ok(!bars(detroitHtml).includes('Chicago lead'));
assert.doesNotMatch(show(detroitAt - 40), /lead tested after the shootings/);

const chicagoDates = show(onlyAt + 800);
assert.ok(bars(chicagoDates).includes('Chicago lead'));
assert.ok(bars(chicagoDates).includes('Chicago shootings'));
assert.match(chicagoDates, /18-year gap/);
assert.doesNotMatch(show(onlyAt - 40), /18-year gap/);
assert.ok(!bars(show(onlyAt - 40)).includes('Philadelphia shootings'));

const rest = show(othersAt + 800);
for (const place of ['Philadelphia', 'New York City', 'Milwaukee', 'Minneapolis']) {
  assert.ok(bars(rest).includes(`${place} lead`), place);
  assert.ok(bars(rest).includes(`${place} shootings`), place);
}
assert.ok(!bars(rest).some((name) => name.startsWith('US ')));

console.log(`Lead-city charts pass. Installed line ${line.id}; dates switch at ${(datesAt / 1000).toFixed(2)}s on the draft.`);
