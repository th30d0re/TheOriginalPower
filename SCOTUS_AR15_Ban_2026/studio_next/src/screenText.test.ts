import {readFileSync} from 'node:fs';
import {expect, test} from 'vitest';
import {toScreen, toSpoken} from './screenText';

const text = 'Argued December second, twenty twenty-six. An AR-fifteen case.';
const show = ['Argued', 'December', '2,', '2026.', '', 'An', 'AR-15', 'case.'];
const words: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]];

test('joined numbers keep their timing and underlines', () => {
  const start = text.indexOf('December'), end = text.indexOf('.');
  const s = toScreen(text, show, words, [{start, end}]);
  expect(s.text).toBe('Argued December 2, 2026. An AR-15 case.');
  expect(s.words).toEqual([[0, 1], [1, 2], [2, 3], [3, 5], [5, 6], [6, 7], [7, 8]]);
  expect(s.text.slice(s.claims[0].start, s.claims[0].end)).toBe('December 2, 2026.');
});

test('a selection on screen maps back to the spoken words', () => {
  expect(toSpoken(text, show, 'December 2, 2026.')).toBe('December second, twenty twenty-six.');
});

test('hyphenated day-one and step-two become digits without dropping timing slots', () => {
  const spoken = 'Route genuinely new day-one arms to Bruen step-two history.';
  const showLine = ['Route', 'genuinely', 'new', 'day-1', 'arms', 'to', 'Bruen', 'step-2', 'history.'];
  expect(showLine).toHaveLength(spoken.split(/\s+/).length);
  expect(toScreen(spoken, showLine).text).toBe('Route genuinely new day-1 arms to Bruen step-2 history.');
  expect(toSpoken(spoken, showLine, 'day-1 arms')).toBe('day-one arms');
  expect(toSpoken(spoken, showLine, 'step-2')).toBe('step-two');
});

test('spaced step two, bare one/zero, and sentence-start cardinals stay digit-aligned', () => {
  const spoken = 'Bruen step two. scores one with zero. Four justices.';
  const showLine = ['Bruen', 'step', '2.', 'scores', '1', 'with', '0.', '4', 'justices.'];
  expect(toScreen(spoken, showLine).text).toBe('Bruen step 2. scores 1 with 0. 4 justices.');
  expect(toSpoken(spoken, showLine, 'step 2.')).toBe('step two.');
  expect(toSpoken(spoken, showLine, '1 with 0.')).toBe('one with zero.');
});

test('calibers, years, money, ranges, and model plurals keep spoken-index packing', () => {
  const calibers = 'five-five-six and three-fifty Legend plus twenty-two long rifle';
  const calShow = ['5.56', 'and', '.350', 'Legend', 'plus', '.22', 'LR', ''];
  expect(calShow).toHaveLength(calibers.split(/\s+/).length);
  expect(toScreen(calibers, calShow).text).toBe('5.56 and .350 Legend plus .22 LR');
  expect(toSpoken(calibers, calShow, '.22 LR')).toBe('twenty-two long rifle');

  const money = 'AR-fifteens in nineteen ninety-three cost two hundred dollars';
  const moneyShow = ['AR-15s', 'in', '1993', '', 'cost', '$200', '', ''];
  expect(toScreen(money, moneyShow).text).toBe('AR-15s in 1993 cost $200');
  expect(toSpoken(money, moneyShow, '1993')).toBe('nineteen ninety-three');

  const yearPair = 'two eighteen forty-nine slungshot';
  const yearShow = ['2', '1849', '', 'slungshot'];
  expect(toScreen(yearPair, yearShow).text).toBe('2 1849 slungshot');

  const decimal = 'scores point eight eight';
  const decShow = ['scores', '0.88', '', ''];
  expect(toScreen(decimal, decShow).text).toBe('scores 0.88');
  expect(toSpoken(decimal, decShow, '0.88')).toBe('point eight eight');
});

test('every line has a screen form; cardinals are digits; ordinals stay words except month days', () => {
  const dir = new URL('../public/interjections/', import.meta.url);
  const all = JSON.parse(readFileSync(new URL('display.json', dir), 'utf8')) as Record<string, string[]>;
  const items = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8')).items as {id: string; text: string}[];
  expect(Object.keys(all).sort()).toEqual(items.map((x) => x.id).sort());

  const cardinal = /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/i;
  for (const x of items) {
    const row = all[x.id];
    expect(row?.length, x.text.slice(0, 40)).toBe(x.text.split(/\s+/).filter(Boolean).length);
    const screen = row.join(' ');
    expect(screen).not.toMatch(/day-one/i);
    expect(screen).not.toMatch(/step-two/i);
    expect(screen).not.toMatch(/\.22 long rifle/i);
    expect(screen).not.toMatch(/\btwo 1849\b/);
    expect(screen).not.toMatch(/\b14th Amendment\b/);
    expect(screen).not.toMatch(/-fifteen|-sixteen/);
    for (const [k, tok] of row.entries()) {
      // The law's name, not a count.
      if (tok === 'One' && row.slice(k + 1, k + 4).join(' ').startsWith('Big Beautiful Bill')) continue;
      // A pronoun, not a count: "some who want one", "harms no one". The same list as FIXED in screen_text.py.
      if (/^one\W*$/.test(tok) && /^(want|this|every|buys|uses|no|own|afford|single)$/i.test(row[k - 1] ?? '')) continue;
      if (!tok || tok === 'Five-Seven') continue;
      const bare = tok.replace(/^[^\p{L}\p{N}.]+|[^\p{L}\p{N}]+$/gu, '');
      if (!bare || bare === 'Five-Seven') continue;
      expect(bare, `${x.id}: ${tok}`).not.toMatch(cardinal);
    }
  }

  const joined = Object.values(all).map((row) => row.filter(Boolean).join(' ')).join('\n');
  expect(joined).toMatch(/day-1/);
  expect(joined).toMatch(/some who want one\./);
  expect(joined).toMatch(/step-2/);
  expect(joined).toMatch(/\.22 LR/);
  expect(joined).toMatch(/5\.56/);
  expect(joined).toMatch(/\.350 Legend/);
  expect(joined).toMatch(/AR-15s/);
  expect(joined).toMatch(/\b2 1849\b/);
  expect(joined).toMatch(/Fourteenth Amendment/);
  expect(joined).toMatch(/nineteenth-century|eighteenth-century/);
  expect(joined).toMatch(/December 2,/);
  expect(joined).toMatch(/One Big Beautiful Bill cut it from \$200 to \$0/);
});
