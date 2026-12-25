import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {bugsForLine} from '../src/bugChip';
import lineBugs from '../src/lineBugs.json';
import {StageOS} from '../src/StageOS';

const text = 'Patterson opens straight on Heller. Plain text covers all bearable firearms.';
const html = (id: string) => renderToStaticMarkup(<StageOS interjection={{id, duration: 10, text}} ms={1000} />);

for (const [id, bugs] of Object.entries(lineBugs)) {
  assert.deepEqual(bugsForLine(id).map((b) => b.id).sort(), [...bugs].sort(), `every bug has a card: ${id}`);
  assert.ok(bugs.length <= 3, `the card holds 3 bugs: ${id}`);
  const page = html(id);
  for (const bug of bugs) assert.match(page, new RegExp(`data-bug="${bug}"`), `${bug} is on screen for ${id}`);
  assert.doesNotMatch(page, /LIVE TRANSCRIPT/, 'the bug replaces the case card');
}
assert.match(html('no-bug-line'), /LIVE TRANSCRIPT/, 'a line with no bug keeps the case card');
console.log('bug footer tests passed');
