import assert from 'node:assert/strict';
import fs from 'node:fs';
import qrcode from 'qrcode-generator';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {QRCode} from '@scriptcast-stage';
import {StageOS} from '../src/StageOS';
import {sceneRules, selectScene, sources} from '../src/config';
import {fitText, MIN_FONT_PX} from '../src/fit';
import {gallerySamples} from '../src/gallery';
import {layoutErrors} from '../src/layout';
import {Layer} from '../src/primitives';
import {LEAN_DECKS} from '../src/scenesLean';
import {caetanoPage, frameRulingViewBox} from '../src/scenes';
import rulingRows from '../src/rulings.json';
import {normalizedWords} from '../src/timing';
import './sources2A.test';
import './policeScar.test';
import './batch31.test';
import './bugFooter.test';
import './armoryApp.test';
import './armoryRules.test';
import './armoryScene.test';
import './timelineOptions.test';
import './framersQuotes.test';
import './dc-heller597.test';

// 1. Named window slots stay inside workspace and SAFE area
assert.deepEqual(layoutErrors(), [], 'all WindowStack named slots remain inside safe bounds');

// 2. FitText enforces minimum 28px and throws naming scene and text when overflow occurs
assert.equal(MIN_FONT_PX, 28, 'minimum text size is 28px');
assert.throws(
  () =>
    fitText({
      scene: 'test-overflow-scene',
      text: 'This deliberately long sentence cannot fit inside a tiny 120x30 cell at 28px.',
      maxWidth: 120,
      maxHeight: 30,
      size: 36,
    }),
  /test-overflow-scene.*This deliberately long sentence/,
  'fitText throws naming scene and text when text cannot fit at 28px',
);

// 3. Layer rejects any text children
assert.throws(
  () => renderToStaticMarkup(<Layer kind="highlighter">illegal text</Layer>),
  /may not contain text/,
  'Layer forbids text content',
);

// 4. Scene selection rules
const expected = ['stop-tape', 'real-ruling', 'test-reason', 'exploits', 'bug-patch', 'default', 'default', 'default', 'piston', 'walls', 'default', 'proof-lines', 'default', 'cargill-trigger'];
assert.deepEqual(
  gallerySamples.map((sample) => selectScene(sample.interjection).scene),
  expected,
  'every gallery interjection selects its intended scene',
);

for (const rule of sceneRules) {
  assert.equal(
    selectScene({id: 're-recorded-id', text: `${rule.match}. Updated recording copy.`, duration: 4}).scene,
    rule.scene,
    `${rule.match} selects by stable phrase instead of id`,
  );
}

// 5. Render every scene across all sampled percentages (also verifies FitText >= 28px everywhere)
const pcts = [0.1, 0.25, 0.45, 0.6, 0.8, 0.95];

for (const sample of gallerySamples) {
  const words = normalizedWords(sample.interjection);
  for (const pct of pcts) {
    const ms = sample.interjection.duration * 1000 * pct;
    const props = {interjection: sample.interjection, ms, words};
    const first = renderToStaticMarkup(<StageOS {...props} />);
    const second = renderToStaticMarkup(<StageOS {...props} />);
    assert.equal(first, second, `${sample.label} @ ${pct} produces identical DOM at the same millisecond`);
    assert.match(first, /data-scene=/, `${sample.label} renders a scene root`);
    assert.match(first, /data-desktop-grid="1"/, `${sample.label} renders Desktop grid`);
    assert.match(first, /data-window-stack="1"/, `${sample.label} renders WindowStack`);
    assert.doesNotMatch(first, /BOOT::/, `${sample.label} @ ${pct} must not show BOOT:: badges`);
  }

  // Verify motion/change at least every 3 seconds after the opening
  const durationMs = sample.interjection.duration * 1000;
  for (let t = 1000; t + 3000 <= durationMs; t += 1500) {
    const a = renderToStaticMarkup(<StageOS interjection={sample.interjection} ms={t} words={words} />).replace(/data-ms="\d+"/, '');
    const b = renderToStaticMarkup(<StageOS interjection={sample.interjection} ms={t + 3000} words={words} />).replace(/data-ms="\d+"/, '');
    assert.notEqual(a, b, `${sample.label} must change within 3s window [${t}ms, ${t + 3000}ms]`);
  }
}

// 5b. Emmanuel's notes: the denominator math, the PDF pages on the Miller/Staples line, whole passages in frame
{
  const owners = gallerySamples.find((s) => s.interjection.id === 'sample-owners')!.interjection;
  const at = (pct: number) => renderToStaticMarkup(<StageOS interjection={owners} ms={owners.duration * 1000 * pct} words={normalizedWords(owners)} />);
  assert.match(at(0.2), /6\.5%/, 'the share of all Americans is worked out');
  assert.match(at(0.98), /99\.9958%/, 'the lawful share of the halved pool is shown');
  assert.equal((420 / 20e6 * 100).toFixed(4) + (420 / 10e6 * 100).toFixed(4), '0.00210.0042');
  assert.equal(`${Math.round(20e6 / 420)} ${Math.round(10e6 / 420)} ${(18 / 277 * 100).toFixed(1)}`, '47619 23810 6.5');
  for (const row of rulingRows.filter((r) => r.highlights_page?.length)) {
    const [w, h] = row.page_size_px;
    const [x, , vw] = frameRulingViewBox(w, h, row.highlights_page, row.crop_box_page).viewBox;
    assert.ok(x <= Math.min(...row.highlights_page.map((r) => r[0])) * w && x + vw >= Math.max(...row.highlights_page.map((r) => r[2])) * w, `${row.id}: the highlighted lines are not cut at the sides`);
  }
  assert.equal(caetanoPage("The patch: adopt Justice Alito's Caetano concurrence framework", 'The patch:'), 'caetano417');
}

// 6. Accuracy & wording checks
const stopHtml = renderToStaticMarkup(
  <StageOS interjection={gallerySamples[0].interjection} ms={gallerySamples[0].interjection.duration * 1000 * 0.78} />,
);
assert.match(stopHtml, /potentially/i, 'StopTape keeps Prelogar hedging word "potentially"');

const bugHtml = renderToStaticMarkup(
  <StageOS interjection={gallerySamples[4].interjection} ms={gallerySamples[4].interjection.duration * 1000 * 0.9} />,
);
assert.match(
  bugHtml,
  /Weapons most useful in military service may be banned \(passing remark\)/,
  'BugPatch uses accurate Heller passing remark wording',
);
assert.doesNotMatch(bugHtml, /Military utility may support a ban/, 'BugPatch omits inaccurate Heller summary');
assert.match(bugHtml, /data-stacked-over="1"/, 'BugPatch exercises stacked window mode when patch.diff opens');

const proofSample = gallerySamples.find((sample) => sample.interjection.id === 'sample-proof')!;
const proofHtml = renderToStaticMarkup(
  <StageOS interjection={proofSample.interjection} ms={proofSample.interjection.duration * 1000 * 0.55} />,
);
// The Bruen and Rahimi line has its own proof (formal/Formal/Bruen.lean), not the AR-15 reason test.
assert.match(proofHtml, /Bruen\.lean/, 'Proof scene opens Bruen.lean');
assert.match(proofHtml, /Upheld/, 'Proof scene shows the two-step definition');
assert.doesNotMatch(proofHtml, /reason_does_not_cover_ban/, 'Bruen line no longer shows the AR-15 reason test');
assert.match(proofHtml, /class="lean-gutter"/, 'Proof scene marks the row Lean is checking');
const proofEnd = renderToStaticMarkup(<StageOS interjection={proofSample.interjection} ms={proofSample.interjection.duration * 1000 - 200} />);
assert.match(proofEnd, /beyond_founding_practice_fails/, 'Proof scene ends on beyond_founding_practice_fails');
assert.match(proofEnd, />rahimi</, 'Proof scene shows the Rahimi theorem');
assert.match(proofHtml, /#f2ba54/, 'Proof Lean row includes keyword gold');
assert.match(proofHtml, /#66d3f4/, 'Proof Lean row includes theorem cyan');

const stopHtmlRing = renderToStaticMarkup(
  <StageOS interjection={gallerySamples[0].interjection} ms={gallerySamples[0].interjection.duration * 1000 * 0.35} />,
);
assert.match(stopHtmlRing, /data-voice-ring="1"/, 'StopTape renders VoiceRing');
assert.match(stopHtmlRing, /data-stacked-over="1"/, 'StopTape stacks Emmanuel window over Prelogar window');
assert.match(stopHtmlRing, /data-ring-size="420"/, 'Prelogar VoiceRing is >= 420px');
assert.match(stopHtmlRing, /data-ring-size="456"/, 'Emmanuel VoiceRing is >= 420px and largest');
assert.match(stopHtmlRing, /data-pause-mark="1"/, 'Frozen Prelogar ring shows clear pause mark');

// Verify VoiceRing motion across 10..95% at 0.5s steps and frozen ring stillness
const stopDur = gallerySamples[0].interjection.duration * 1000;
const stopWords = normalizedWords(gallerySamples[0].interjection);
const extractRings = (html: string) =>
  [...html.matchAll(/<div class="voice-ring"[^>]*>[\s\S]*?<\/svg>/g)].map((m) => m[0]);

const preAt4 = extractRings(renderToStaticMarkup(<StageOS interjection={gallerySamples[0].interjection} ms={4000} words={stopWords} />))[0];
const preAt7 = extractRings(renderToStaticMarkup(<StageOS interjection={gallerySamples[0].interjection} ms={7000} words={stopWords} />))[0];
assert.ok(preAt4 && preAt7, 'Prelogar ring renders in both frames');
assert.equal(preAt4, preAt7, 'Frozen Prelogar ring holds completely still');

for (let t = Math.round(stopDur * 0.1); t + 500 <= Math.round(stopDur * 0.95); t += 500) {
  const ringsA = extractRings(renderToStaticMarkup(<StageOS interjection={gallerySamples[0].interjection} ms={t} words={stopWords} />));
  const ringsB = extractRings(renderToStaticMarkup(<StageOS interjection={gallerySamples[0].interjection} ms={t + 500} words={stopWords} />));
  assert.equal(ringsA.length, 2, `StopTape renders both rings at ${t}ms`);
  assert.notEqual(ringsA[1], ringsB[1], `Emmanuel VoiceRing must visibly differ between ${t}ms and ${t + 500}ms`);
}

const sourceHtml = renderToStaticMarkup(
  <StageOS interjection={gallerySamples[1].interjection} ms={gallerySamples[1].interjection.duration * 1000 * 0.5} />,
);
assert.match(sourceHtml, /data-qr-size="190"/, 'Source footer uses 190px QR tiles');

// 7. Default scene: bugs tab lit only when talking about a bug
const defEarly = renderToStaticMarkup(
  <StageOS interjection={gallerySamples[5].interjection} ms={gallerySamples[5].interjection.duration * 1000 * 0.2} />,
);
assert.match(defEarly, /data-workspace="bugs" class="active"/, 'Default scene lights bugs tab during bug sentence');
const defLate = renderToStaticMarkup(
  <StageOS interjection={gallerySamples[5].interjection} ms={gallerySamples[5].interjection.duration * 1000 * 0.6} />,
);
assert.doesNotMatch(defLate, /data-workspace="bugs" class="active"/, 'Default scene clears bugs tab once sentence shifts to ruling');
assert.match(defLate, /data-workspace="rulings" class="active"/, 'Default scene lights rulings tab during ruling sentence');
assert.match(defLate, /heller627_page\.png/, 'Default scene shows the full ruling page when a ruling is named');

// 8. Fallback word timings
const withoutWords = gallerySamples[0].interjection;
const fallback = normalizedWords(withoutWords);
assert.equal(fallback.length, withoutWords.text.match(/\S+/g)?.length, 'missing word timings are spread across every word');
assert.doesNotThrow(() => renderToStaticMarkup(<StageOS interjection={withoutWords} ms={4000} />), 'missing words render');


// 9. Source QRs
const sourcedScenes = gallerySamples.slice(0, 3).concat(gallerySamples[4]);
const expectedSourceCounts = [1, 1, 2, 2];
for (const [index, sample] of sourcedScenes.entries()) {
  const html = renderToStaticMarkup(
    <StageOS interjection={sample.interjection} ms={sample.interjection.duration * 1000 * 0.6} />,
  );
  assert.match(html, /aria-label="QR code for https:\/\//, `${sample.label} carries a source QR`);
  assert.equal(
    (html.match(/aria-label="QR code for https:\/\//g) ?? []).length,
    expectedSourceCounts[index],
    `${sample.label} carries every required source`,
  );
}

for (const source of sources) {
  const html = renderToStaticMarkup(<QRCode url={source.url} size={190} />);
  const matrix = qrcode(0, 'M');
  matrix.addData(source.url);
  matrix.make();
  const expectedDark = Array.from({length: matrix.getModuleCount()}, (_, y) =>
    Array.from({length: matrix.getModuleCount()}, (_, x) => matrix.isDark(y, x)).filter(Boolean).length,
  ).reduce((a, b) => a + b, 0);
  const runMatches = [...html.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1"><\/rect>/g)];
  const renderedDark = runMatches.reduce((total, match) => total + Number(match[3]), 0);
  assert.equal(renderedDark, expectedDark, `${source.id} QR matrix matches the encoder`);
  assert.ok(html.includes(`QR code for ${source.url}`), `${source.id} preserves its URL`);
}

// 10. Every Lean line on stage is in the real file
for (const deck of LEAN_DECKS) {
  const lean = fs.readFileSync('../../' + (deck.root ?? 'formal/Formal/') + deck.file, 'utf8');
  for (const row of deck.rows) {
    const where = row.code?.startsWith('import') ? fs.readFileSync('../../formal/Formal/ARBanTests.lean', 'utf8') : lean;
    if (row.code) assert.ok(where.includes(row.code), `${deck.file} contains: ${row.code}`);
  }
}

console.log(`stage-os tests passed: ${gallerySamples.length} scenes, ${sources.length} QR sources, FitText >=28px, WindowStack & 3s motion verified`);
