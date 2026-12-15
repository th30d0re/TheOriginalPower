import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DU_ROWS, type DuKind} from '../src/duScore';
import {DuScoreboard} from '../src/duScoreboard';
import {StageOS} from '../src/StageOS';

const OWNERS = ['patterson', 'sauer'];
const COUNTY = ['prelogar'];
const side = (s: string) => (OWNERS.includes(s) ? 'owners' : COUNTY.includes(s) ? 'county' : 'bench');

function phrase(html: string, id: string) {
  const found = new RegExp(`data-du-phrase="${id}"([^>]*)`).exec(html);
  assert.ok(found, id);
  const attr = (name: string) => Number(new RegExp(`data-du-${name}="(\\d+)"`).exec(found![1])![1]);
  return {total: attr('total'), owners: attr('owners'), county: attr('county'), bench: attr('bench')};
}

function expected(kinds: DuKind[], at: number) {
  const rows = DU_ROWS.filter((r) => kinds.includes(r.kind) && r.time <= at);
  const n = (s: string) => rows.filter((r) => side(r.speaker) === s).length;
  return {total: rows.length, owners: n('owners'), county: n('county'), bench: n('bench')};
}

function assertSizes(html: string) {
  const sizes = [...html.matchAll(/data-fit-size="(\d+(?:\.\d+)?)"/g)].map((match) => Number(match[1]));
  assert.ok(sizes.length > 0, 'board has fitted text');
  assert.ok(sizes.every((size) => size >= 28), `board text below 28px: ${sizes.filter((size) => size < 28).join(',')}`);
}

const KINDS: Record<string, DuKind[]> = {and: ['AND'], ud: ['UD'], or: ['OR', 'ANDOR']};
for (const at of [0, 1400, 5300, 8195.57]) {
  const html = renderToStaticMarkup(<DuScoreboard hearing={at} />);
  for (const [id, kinds] of Object.entries(KINDS)) assert.deepEqual(phrase(html, id), expected(kinds, at), `${id} at ${at}`);
  assertSizes(html);
}

const end = renderToStaticMarkup(<DuScoreboard hearing={8195.57} />);
assert.deepEqual(phrase(end, 'and'), {total: 32, owners: 15, county: 3, bench: 14});
assert.deepEqual(phrase(end, 'ud'), {total: 23, owners: 2, county: 11, bench: 10});
assert.match(end, /justices: 8 of 10 while she argued/);
assert.match(end, /3 times in the same breath as &quot;and&quot;/);
assert.match(end, /2 justices corrected themselves, each away from &quot;and&quot;/);
assert.doesNotMatch(renderToStaticMarkup(<DuScoreboard hearing={0} />), /corrected themselves/);

function bench(at: number) {
  return renderToStaticMarkup(
    <StageOS interjection={{id: 'du-bench', text: 'So where is the Court headed with this test.', duration: 12, at}} ms={800} />,
  );
}
const docked = bench(8195.57);
assert.match(docked, /data-window-slot="right-dock"/, 'board docks in right-dock');
assert.deepEqual(phrase(docked, 'and'), expected(['AND'], 8195.57));
assertSizes(docked.match(/data-du-board[\s\S]*$/)?.[0] ?? '');

console.log('du tracker tests passed');
