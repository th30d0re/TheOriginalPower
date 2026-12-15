import {expect, test} from 'vitest';
import {cuesPassed} from './stageSounds';

const cues = [{ms: 0, sound: 'a', gain_db: -20}, {ms: 1000, sound: 'b', gain_db: -20}];

test('each cue plays once as time passes it', () => {
  expect(cuesPassed(cues, -1, 16).map((c) => c.sound)).toEqual(['a']);
  expect(cuesPassed(cues, 16, 33)).toEqual([]);
  expect(cuesPassed(cues, 990, 1006).map((c) => c.sound)).toEqual(['b']);
});

test('seeking plays nothing', () => {
  expect(cuesPassed(cues, 0, 5000)).toEqual([]);
  expect(cuesPassed(cues, 5000, 900)).toEqual([]);
});
