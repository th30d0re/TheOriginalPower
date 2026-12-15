import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {selectScene, sourceById, sources} from '../src/config';
import msrSeries from '../src/msrSeries.json';
import {LEAN_DECKS} from '../src/scenesLean';
import {normalizedWords} from '../src/timing';

const amendment = {
  id: 'ix-amendment-diagram',
  duration: 42,
  text:
    'Let\'s start with the specification itself. Congress proposed the Second Amendment in seventeen eighty-nine, and the States ratified it in seventeen ninety-one. Here is the enrolled original verbatim. A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed. The holder of the right is the people. The command binds the government. That structure sits on the root of the word power itself. Etymologists trace English power through Old French and Vulgar Latin to Latin posse, to be able, contracted from potis esse, with potis tied to a reconstructed root meaning lord or master. Capacity grew out of mastery. A constitution bounds who holds dominion over whom.',
};

const cruikshank = {
  id: 'ix-cruikshank-logan',
  duration: 48,
  text:
    'Now let\'s look at the history Sauer named and left half-told. As McDonald recounts, on Easter Sunday in eighteen seventy-three, an armed white force slaughtered dozens of Black citizens in the Colfax Massacre in Louisiana, including prisoners marched out and summarily executed, with contested historical estimates running from roughly sixty-two to over one hundred fifty Black dead. Federal prosecutors charged attackers with depriving Black citizens of the right to keep and bear arms. In United States versus Cruikshank in eighteen seventy-six, the Supreme Court threw out the convictions. Holding the Second Amendment bound only Congress, Cruikshank collapsed federal protection against disarmament. Three years later, as Justice Thomas recounted in McDonald, a white militia attacked Black militiamen in the Hamburg Massacre of July eighteen seventy-six in South Carolina, where historians report six Black men were killed, several after capture.',
};

const msrLine = {
  id: 'ix-msr-chart',
  duration: 36,
  text:
    'Justice Sotomayor calls this a minority. Let\'s ask who actually commits the crimes. In his twenty twenty-five Snope statement, Justice Kavanaugh noted an estimated twenty to thirty million AR-fifteens in American hands. Counsel cited roughly four hundred twenty annual murders with rifles of any type, and FBI tables group all rifles together with no AR-fifteen breakout. A vanishingly small criminal minority commits those homicides, while the overwhelming majority of owners stay peaceful. A categorical ban strips a lawful tool from millions of peaceful citizens and every future owner.',
};

const leanLine = {
  id: 'ix-lean-still',
  duration: 28,
  text:
    'We wrote the Second Amendment in Lean, a proof assistant that checks logic the way a compiler checks code. In the code, the people, Arms, and infringed each become a name, and no valid law may infringe the right. Lean then proves the first consequence: a law that infringes is void. Let\'s look at the militia clause. The sentence itself says the militia is necessary. Whether you read it as a reason or a condition, the command comes out the same. A militia-only reading is a weaker, different rule. Lean cannot prove a constitution is wise, and the text leaves infringed undefined. Your opinions, Justices, fill it in. Downstream, our proofs about the right import this sentence.',
};

assert.equal(selectScene(amendment).scene, 'amendment-diagram', 'specification line selects amendment diagram');
assert.equal(selectScene(cruikshank).scene, 'cruikshank-logan', 'Sauer history line selects Cruikshank/Logan cards');
assert.ok(!LEAN_DECKS.some((d) => d.match.includes("Let's start with the specification")), 'Lean no longer owns the specification line');
assert.ok(LEAN_DECKS.some((d) => d.match.includes('We wrote the Second Amendment in Lean')), 'Lean still owns the Lean line');

const amdWords = normalizedWords(amendment);
const amdEarly = renderToStaticMarkup(<StageOS interjection={amendment} ms={1500} words={amdWords} />);
const amdMid = renderToStaticMarkup(<StageOS interjection={amendment} ms={12000} words={amdWords} />);
const amdLate = renderToStaticMarkup(<StageOS interjection={amendment} ms={28000} words={amdWords} />);
assert.match(amdEarly, /data-scene="amendment-diagram"/, 'amendment diagram scene root');
assert.match(amdEarly, /2nd Amendment[\s\S]*1791 · 27 words/, 'root box at line start');
assert.match(amdEarly, /CLAUSES/, 'hub at line start');
assert.match(amdMid, /PREFATORY CLAUSE/, 'prefatory branch appears');
assert.match(amdMid, /announces a purpose/, 'purpose box appears');
assert.match(amdLate, /SUBJECT<\/text>[\s\S]*?the right</, 'subject is the right');
assert.match(amdLate, /PREDICATE<\/text>[\s\S]*?shall not be infringed</, 'predicate box');
assert.match(amdLate, /The people hold the right/, 'means box');
assert.match(amdLate, /554 U\.S\. 570, 577/, 'Heller 577 pin cite on panel');
assert.match(amdLate, /shall not be infringed/, 'enrolled text on panel');
assert.doesNotMatch(amdLate, /meme|shall not be questioned|Reed|Kellogg/i, 'no meme or Reed-Kellogg language');
assert.notEqual(amdEarly.replace(/data-ms="\d+"/, ''), amdMid.replace(/data-ms="\d+"/, ''), 'diagram changes as narration advances');

const leanHtml = renderToStaticMarkup(<StageOS interjection={leanLine} ms={8000} words={normalizedWords(leanLine)} />);
assert.match(leanHtml, /data-scene="lean"/, 'Lean scene still owns We wrote the Second Amendment in Lean');

const cruikWords = normalizedWords(cruikshank);
const beforeCruik = renderToStaticMarkup(<StageOS interjection={cruikshank} ms={2000} words={cruikWords} />);
const afterCruik = renderToStaticMarkup(<StageOS interjection={cruikshank} ms={32000} words={cruikWords} />);
const afterLogan = renderToStaticMarkup(<StageOS interjection={cruikshank} ms={40000} words={cruikWords} />);
assert.match(beforeCruik, /data-scene="cruikshank-logan"/, 'Cruikshank/Logan scene root from line start');
assert.match(beforeCruik, /Colfax Massacre/, 'Colfax context card before Cruikshank');
assert.match(beforeCruik, /about 62 to over 150/, 'Colfax death estimates as digits');
assert.match(beforeCruik, /depriving Black citizens of the right to keep and bear arms/, 'Colfax federal charge');
assert.doesNotMatch(beforeCruik, /cruikshank_92us542\.pdf/, 'Cruikshank window waits for the spoken cue');
assert.match(afterCruik, /not a right granted by the Constitution/, 'Cruikshank verified quote');
assert.match(afterCruik, /no more than that it shall not be infringed by Congress/, 'Cruikshank Congress limit');
assert.match(afterCruik, /554 U\.S\. at 619/, 'Heller context pin is 619');
assert.match(afterCruik, /depriving blacks of their right to keep and bear arms/, 'Heller Cruikshank gloss exact words');
assert.doesNotMatch(afterCruik, /in pari materia|identical/i, 'Logan card omits words not in the opinion');
assert.match(afterLogan, /was equally limited in its scope/, 'Logan verified quote');
assert.notEqual(
  renderToStaticMarkup(<StageOS interjection={cruikshank} ms={200} words={cruikWords} />).replace(/data-ms="\d+"/, ''),
  beforeCruik.replace(/data-ms="\d+"/, ''),
  'Colfax card changes within 3s of line start',
);
assert.notEqual(
  beforeCruik.replace(/data-ms="\d+"/, ''),
  renderToStaticMarkup(<StageOS interjection={cruikshank} ms={5000} words={cruikWords} />).replace(/data-ms="\d+"/, ''),
  'Colfax card keeps moving before Cruikshank',
);

assert.ok(sourceById('cruikshank553'), 'cruikshank553 source registered');
assert.ok(sourceById('logan286'), 'logan286 source registered');
assert.ok(sourceById('nssf_msr'), 'nssf_msr source registered');
assert.equal(
  sources.find((s) => s.id === 'cruikshank553')?.url.includes('usrep092542'),
  true,
  'Cruikshank QR points at LOC usrep PDF',
);
assert.equal(
  sources.find((s) => s.id === 'logan286')?.url.includes('usrep144263'),
  true,
  'Logan QR points at LOC usrep PDF',
);

assert.equal(msrSeries.newest_cumulative.value, 32091000, 'newest NSSF cumulative is 32,091,000');
assert.equal(msrSeries.annual[0].year, 1990);
assert.equal(msrSeries.annual[msrSeries.annual.length - 1].year, 2020);
assert.equal(
  msrSeries.annual.reduce((sum, row) => sum + row.total, 0),
  24446000,
  '1990–2020 annual totals sum to NSSF 24,446,000',
);

const msrWords = normalizedWords(msrLine);
const msrBefore = renderToStaticMarkup(<StageOS interjection={msrLine} ms={2000} words={msrWords} />);
const msrAfter = renderToStaticMarkup(<StageOS interjection={msrLine} ms={18000} words={msrWords} />);
assert.doesNotMatch(msrBefore, /data-scene="msr-chart"/, 'MSR chart waits for twenty to thirty million');
assert.match(msrAfter, /data-scene="msr-chart"/, 'MSR chart appears at twenty to thirty million');
assert.match(msrAfter, /32,091,000/, 'MSR callout shows newest NSSF total as digits');
assert.match(msrAfter, /2,798,000/, 'chart labels the 2020 annual total');
assert.match(msrAfter, /15 Jan 2026/, 'source line uses NSSF page date');
assert.match(sourceById('nssf_msr')!.label, /15 Jan 2026/, 'QR card label uses NSSF page date');

const novotnyLine = {
  id: 'bc18b0b2d3b02e05',
  duration: 57.6,
  text:
    "The level-of-generality bug we saw on Justice Thomas's home-possession question and Justice Sotomayor's public-carry exchange comes back here, and this time a justice calls it out from the bench. Let\'s listen to what Justice Barrett flags to Sauer. She asks whether courts could judge this ban through Bruen's how-and-why framework, and notes that treating broad public safety as the why swallows the Second Amendment because all guns are dangerous. That echoes her Rahimi concurrence, warning against reading historical principles so broadly that they water down the right. Earlier we saw lower courts stretch carry rules to cover home bans; here Barrett names the missing ceiling on why. The patch caps the generality of why and enforces a burden floor on how so lighter carry rules never license home bans.",
};
const novotnyWords = normalizedWords(novotnyLine);
const novotnyTokens = novotnyLine.text.match(/\S+/g) ?? [];
const phraseMsOf = (phrase: string) => {
  const want = phrase.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const all = novotnyTokens.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const i = all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
  return (novotnyWords[i]?.[0] ?? 0) * 1000;
};
const cueAt = phraseMsOf('Earlier we saw lower courts stretch carry rules');
const q1At = phraseMsOf('stretch carry rules');
const q2At = phraseMsOf('missing ceiling');
const q3At = phraseMsOf('lighter carry rules');
const novotnyEarly = renderToStaticMarkup(<StageOS interjection={novotnyLine} ms={2000} words={novotnyWords} />);
const novotnyOpen = renderToStaticMarkup(<StageOS interjection={novotnyLine} ms={cueAt + 200} words={novotnyWords} />);
const novotnyQ1 = renderToStaticMarkup(<StageOS interjection={novotnyLine} ms={q1At + 200} words={novotnyWords} />);
const novotnyQ2 = renderToStaticMarkup(<StageOS interjection={novotnyLine} ms={q2At + 200} words={novotnyWords} />);
const novotnyLate = renderToStaticMarkup(<StageOS interjection={novotnyLine} ms={q3At + 200} words={novotnyWords} />);
assert.doesNotMatch(novotnyEarly, /data-scene="novotny"/, 'Novotny card waits for Earlier we saw…');
assert.match(novotnyEarly, /data-scene="default"/, 'early beats stay on default transcript');
assert.match(novotnyOpen, /data-scene="novotny"/, 'Novotny card appears by Earlier we saw lower courts stretch carry rules');
assert.match(novotnyOpen, /novotny_25-1324\.pdf/, 'Novotny window title');
assert.match(novotnyQ1, /data-cell="novotny-q1"[^>]*data-hidden="0"/, 'quote 1 visible on stretch carry rules');
assert.match(novotnyQ1, /data-cell="novotny-q2"[^>]*data-hidden="1"/, 'quote 2 still hidden at quote 1');
assert.match(novotnyQ2, /data-cell="novotny-q2"[^>]*data-hidden="0"/, 'quote 2 on missing ceiling');
assert.match(novotnyQ2, /wherever people gather/, 'quote 2 highlight phrase present');
assert.match(novotnyLate, /data-cell="novotny-q3"[^>]*data-hidden="0"/, 'quote 3 on lighter carry rules');
assert.match(novotnyLate, /Kipke v\. Moore, 165 F\.4th 194/, 'cert-denied footer');
assert.ok(sourceById('novotny_thomas'), 'novotny_thomas source registered');
assert.match(sourceById('novotny_thomas')!.url, /25-1324_0pm1\.pdf/, 'Novotny QR points at SCOTUS PDF');
assert.match(sourceById('novotny_thomas')!.label, /Statement of Thomas, J\., Novotny v\. Moore/, 'Novotny QR label');

// Bars must finish growing within 3s of the beat.
const beatAt = (() => {
  const tokens = msrLine.text.match(/\S+/g) ?? [];
  const want = ['twenty', 'to', 'thirty', 'million'];
  const idx = tokens.findIndex((_, i) => want.every((w, j) => tokens[i + j]?.toLowerCase().replace(/[^a-z0-9]/g, '') === w));
  return (msrWords[idx]?.[0] ?? 0) * 1000;
})();
const msrAtBeat = renderToStaticMarkup(<StageOS interjection={msrLine} ms={beatAt + 50} words={msrWords} />);
const msrAt3s = renderToStaticMarkup(<StageOS interjection={msrLine} ms={beatAt + 3000} words={msrWords} />);
assert.match(msrAt3s, /data-scene="msr-chart"/, 'MSR still on stage 3s after beat');
assert.notEqual(msrAtBeat.replace(/data-ms="\d+"/, ''), msrAt3s.replace(/data-ms="\d+"/, ''), 'MSR bars animate within 3s');
const chartRects = [...msrAt3s.matchAll(/<rect[^>]*height="([0-9.]+)"[^>]*>/g)].map((m) => Number(m[1]));
assert.ok(chartRects.some((h) => h > 200), '2020-scale bars are fully grown by 3s');

console.log('sources2A tests passed');
