import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import msrSeries from './msrSeries.json';
import {normalizeToken, textWords} from './timing';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

const ENROLLED =
  'A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed.';

const CRUIKSHANK_QUOTE =
  "The right there specified is that of 'bearing arms for a lawful purpose.' This is not a right granted by the Constitution. Neither is it in any manner dependent upon that instrument for its existence. The second amendment declares that it shall not be infringed; but this, as has been seen, means no more than that it shall not be infringed by Congress.";

const CRUIKSHANK_HL_A = 'not a right granted by the Constitution';
const CRUIKSHANK_HL_B = 'no more than that it shall not be infringed by Congress';

/** Heller 554 U.S. at 619 (verified in research/opinions/heller_554us570.pdf). */
const HELLER_CRUIKSHANK_CONTEXT =
  'in the course of vacating the convictions of members of a white mob for depriving blacks of their right to keep and bear arms';

const LOGAN_SUMMARY_LEAD = 'Restated Cruikshank: assembly and arms rights exist apart from the Constitution; the Second Amendment';
const LOGAN_QUOTE = 'was equally limited in its scope.';

const COLFAX_TITLE = 'Colfax Massacre · Easter Sunday 1873 · Grant Parish, Louisiana';
const COLFAX_DEATHS = 'Estimates of Black dead: about 62 to over 150 (contested)';
const COLFAX_CHARGE = 'Federal charge: depriving Black citizens of the right to keep and bear arms';

const FONT = 'IBM Plex Sans, sans-serif';
const MONO = 'IBM Plex Mono, monospace';
const GOLD = '#f2ba54';
const CYAN = '#66d3f4';
const CREAM = '#f1e6d2';

function spokenActive(tokens: string[], words: WordInterval[], ms: number, phrase: string): boolean {
  const want = textWords(phrase).map(normalizeToken);
  const all = tokens.map(normalizeToken);
  const start = all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
  if (start < 0) return false;
  const end = start + want.length - 1;
  const t0 = (words[start]?.[0] ?? 0) * 1000;
  const t1 = (words[end]?.[1] ?? words[end]?.[0] ?? 0) * 1000;
  return ms >= t0 && ms <= Math.max(t1, t0 + 900);
}

function Mark({
  active,
  tone,
  children,
}: {
  active: boolean;
  tone: 'gold' | 'cyan';
  children: React.ReactNode;
}) {
  if (!active) return <>{children}</>;
  const style =
    tone === 'cyan'
      ? {background: 'rgba(102, 211, 244, .28)', boxShadow: 'inset 0 -3px 0 #66d3f4', color: '#eef9ff'}
      : undefined;
  return (
    <span className="quote-highlight" style={style}>
      {children}
    </span>
  );
}

function QuoteWithMarks({
  text,
  marks,
}: {
  text: string;
  marks: {phrase: string; tone: 'gold' | 'cyan'; active: boolean}[];
}) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  const hits = marks
    .map((m) => ({...m, at: text.indexOf(m.phrase)}))
    .filter((m) => m.at >= 0)
    .sort((a, b) => a.at - b.at);
  hits.forEach((hit, i) => {
    if (hit.at > cursor) parts.push(text.slice(cursor, hit.at));
    parts.push(
      <Mark key={i} active={hit.active} tone={hit.tone}>
        {hit.phrase}
      </Mark>,
    );
    cursor = hit.at + hit.phrase.length;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

type BoxTone = 'idle' | 'on' | 'lit';

function boxStyle(tone: BoxTone): {fill: string; stroke: string; strokeWidth: number} {
  if (tone === 'lit') return {fill: 'rgba(242, 186, 84, .28)', stroke: GOLD, strokeWidth: 3};
  if (tone === 'on') return {fill: 'rgba(20, 36, 54, .96)', stroke: GOLD, strokeWidth: 2.4};
  return {fill: 'rgba(13, 27, 42, .92)', stroke: 'rgba(232, 201, 155, .45)', strokeWidth: 2};
}

function RoundBox({
  x,
  y,
  w,
  h,
  tone,
  opacity = 1,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: BoxTone;
  opacity?: number;
  children: React.ReactNode;
}) {
  const s = boxStyle(tone);
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={w} height={h} rx={14} ry={14} fill={s.fill} stroke={s.stroke} strokeWidth={s.strokeWidth} />
      {children}
    </g>
  );
}

function HexHub({cx, cy, r, tone, opacity = 1, label}: {cx: number; cy: number; r: number; tone: BoxTone; opacity?: number; label: string}) {
  const s = boxStyle(tone);
  const dy = r * 0.86;
  const pts = [
    [cx + r, cy],
    [cx + r * 0.5, cy - dy],
    [cx - r * 0.5, cy - dy],
    [cx - r, cy],
    [cx - r * 0.5, cy + dy],
    [cx + r * 0.5, cy + dy],
  ]
    .map((p) => p.join(','))
    .join(' ');
  return (
    <g opacity={opacity}>
      <polygon points={pts} fill={s.fill} stroke={s.stroke} strokeWidth={s.strokeWidth} />
      <text x={cx} y={cy + 8} textAnchor="middle" fill={CREAM} fontFamily={FONT} fontSize={26} fontWeight={700}>
        {label}
      </text>
    </g>
  );
}

/** Orthogonal elbow path from (x1,y1) to (x2,y2) with a mid bend. */
function elbow(x1: number, y1: number, x2: number, y2: number, mode: 'vh' | 'hv' = 'vh'): string {
  if (mode === 'vh') {
    const midY = (y1 + y2) / 2;
    return `M${x1} ${y1} L${x1} ${midY} L${x2} ${midY} L${x2} ${y2}`;
  }
  const midX = (x1 + x2) / 2;
  return `M${x1} ${y1} L${midX} ${y1} L${midX} ${y2} L${x2} ${y2}`;
}

function EdgeLabel({x, y, text, tone}: {x: number; y: number; text: string; tone: BoxTone}) {
  return (
    <text x={x} y={y} textAnchor="middle" fill={tone === 'lit' ? GOLD : CYAN} fontFamily={MONO} fontSize={22} fontWeight={600}>
      {text}
    </text>
  );
}

/**
 * Mind map of the enrolled Second Amendment, laid out left to right for the full-width window.
 * Subject of the operative clause is "the right", not the militia.
 * The two clause boxes carry the verbatim text; each word lights as it is spoken.
 */
const PREF_LINES = ['A well regulated Militia, being', 'necessary to the security of a', 'free State,'];
const OP_LINES = ['the right of the people to keep', 'and bear Arms,', 'shall not be infringed.'];

function enrolledStart(tokens: string[]): number {
  const all = tokens.map(normalizeToken);
  const want = ['a', 'well', 'regulated', 'militia'];
  return all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
}

function SpokenLines({
  lines,
  firstIndex,
  x,
  y,
  size,
  gap,
  ms,
  start,
  words,
}: {
  lines: string[];
  firstIndex: number;
  x: number;
  y: number;
  size: number;
  gap: number;
  ms: number;
  start: number;
  words: WordInterval[];
}) {
  let index = firstIndex;
  return (
    <>
      {lines.map((lineText, row) => (
        <text key={row} x={x} y={y + row * gap} fontFamily={FONT} fontSize={size}>
          {lineText.split(' ').map((word, col) => {
            const k = start < 0 ? -1 : start + index;
            index += 1;
            const t0 = k >= 0 ? (words[k]?.[0] ?? Infinity) * 1000 : Infinity;
            const t1 = k >= 0 ? (words[k]?.[1] ?? 0) * 1000 : 0;
            const live = ms >= t0 && ms <= Math.max(t1, t0 + 250);
            const said = ms >= t0;
            return (
              <tspan key={col} fill={live ? GOLD : said ? CREAM : 'rgba(241, 230, 210, .55)'} fontWeight={live ? 700 : 400}>
                {(col ? ' ' : '') + word}
              </tspan>
            );
          })}
        </text>
      ))}
    </>
  );
}

function AmendmentDiagramSvg({ms, tokens, words}: {ms: number; tokens: string[]; words: WordInterval[]}) {
  const prefAt = Math.min(phraseAt(tokens, words, 'A well regulated'), 1400);
  const subjAt = phraseAt(tokens, words, 'the right of the people');
  const predAt = phraseAt(tokens, words, 'shall not be infringed');
  const meansAt = phraseAt(tokens, words, 'The holder of the right');
  const bindsAt = phraseAt(tokens, words, 'The command binds');
  const start = enrolledStart(tokens);

  const lit = (phrase: string) => spokenActive(tokens, words, ms, phrase);
  const tone = (visible: boolean, phrases: string[]): BoxTone => (!visible ? 'idle' : phrases.some(lit) ? 'lit' : 'on');

  const hubOn = ms >= 350;
  const prefOn = ms >= prefAt;
  const subjOn = ms >= subjAt;
  const predOn = ms >= predAt;
  const meansOn = ms >= meansAt;
  const holderLit = meansOn && ms < bindsAt;
  const bindsLit = ms >= bindsAt && ms < bindsAt + 2600;

  const rootTone = tone(true, ["Let's start with the specification", 'Second Amendment']);
  const hubTone = tone(hubOn, ['two clauses']);
  const prefTone = tone(prefOn, ['A well regulated Militia', 'necessary to the security', 'free State']);
  const purposeTone = tone(prefOn, ['announces a purpose']);
  const opTone = tone(subjOn, ['the right of the people', 'keep and bear Arms', 'shall not be infringed']);
  const subjectTone = tone(subjOn, ['the right of the people', 'holder of the right']);
  const holderTone = tone(subjOn, ['of the people', 'holder of the right']);
  const objectTone = tone(subjOn, ['keep and bear Arms']);
  const predTone = tone(predOn, ['shall not be infringed']);
  const bindsTone: BoxTone = !predOn ? 'idle' : bindsLit ? 'lit' : 'on';
  const meansTone: BoxTone = !meansOn ? 'idle' : holderLit || bindsLit ? 'lit' : 'on';

  // viewBox matches the full-width window body (≈3:1).
  const W = 1740;
  const H = 580;
  const root = {x: 20, y: 175, w: 260, h: 120};
  const hub = {cx: 480, cy: 235, r: 60};
  const pref = {x: 600, y: 20, w: 470, h: 150};
  const op = {x: 600, y: 300, w: 470, h: 150};
  const purpose = {x: 1120, y: 52, w: 300, h: 86};
  const subject = {x: 1120, y: 266, w: 300, h: 72};
  const predicate = {x: 1120, y: 400, w: 300, h: 72};
  const holder = {x: 1460, y: 222, w: 260, h: 62};
  const object = {x: 1460, y: 296, w: 260, h: 62};
  const binds = {x: 1460, y: 408, w: 260, h: 56};
  const means = {x: 20, y: 500, w: 1700, h: 70};

  const midY = (b: {y: number; h: number}) => b.y + b.h / 2;
  const hv = (x1: number, y1: number, x2: number, y2: number) => {
    const mx = (x1 + x2) / 2;
    return `M${x1} ${y1} L${mx} ${y1} L${mx} ${y2} L${x2} ${y2}`;
  };
  const edge = (visible: boolean, d: string, t: BoxTone) =>
    visible ? (
      <path
        d={d}
        fill="none"
        stroke={t === 'lit' ? GOLD : 'rgba(242, 186, 84, .7)'}
        strokeWidth={t === 'lit' ? 3.2 : 2.4}
        strokeLinejoin="round"
        markerEnd="url(#amd-arrow)"
      />
    ) : null;
  const fade = (at: number) => ease((ms - at) / 400);
  const label = (x: number, y: number, text: string, color: string, size = 20, anchor: 'start' | 'middle' = 'middle', weight = 700) => (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontFamily={MONO} fontSize={size} fontWeight={weight} letterSpacing={1}>
      {text}
    </text>
  );
  const big = (x: number, y: number, text: string, color = CREAM, size = 26, anchor: 'start' | 'middle' = 'middle', weight = 600) => (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontFamily={FONT} fontSize={size} fontWeight={weight}>
      {text}
    </text>
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Second Amendment clause mind map">
      <defs>
        <marker id="amd-arrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0,0 L8,4 L0,8 Z" fill={GOLD} />
        </marker>
      </defs>

      {edge(hubOn, `M${root.x + root.w} ${hub.cy} L${hub.cx - hub.r - 4} ${hub.cy}`, hubTone)}
      {hubOn && label((root.x + root.w + hub.cx - hub.r) / 2, hub.cy - 12, 'consists of', CYAN, 15, 'middle', 600)}
      {edge(prefOn, hv(hub.cx + hub.r * 0.5, hub.cy - hub.r * 0.86, pref.x - 4, midY(pref)), prefTone)}
      {edge(subjOn, hv(hub.cx + hub.r * 0.5, hub.cy + hub.r * 0.86, op.x - 4, midY(op)), opTone)}
      {edge(prefOn, `M${pref.x + pref.w} ${midY(purpose)} L${purpose.x - 4} ${midY(purpose)}`, purposeTone)}
      {edge(subjOn, hv(op.x + op.w, midY(op), subject.x - 4, midY(subject)), subjectTone)}
      {edge(predOn, hv(op.x + op.w, midY(op), predicate.x - 4, midY(predicate)), predTone)}
      {edge(subjOn, hv(subject.x + subject.w, midY(subject), holder.x - 4, midY(holder)), holderTone)}
      {edge(subjOn, hv(subject.x + subject.w, midY(subject), object.x - 4, midY(object)), objectTone)}
      {edge(predOn, `M${predicate.x + predicate.w} ${midY(binds)} L${binds.x - 4} ${midY(binds)}`, bindsTone)}
      {edge(meansOn, `M${root.x + 130} ${root.y + root.h} L${root.x + 130} ${means.y - 4}`, meansTone)}
      {meansOn && label(root.x + 146, (root.y + root.h + means.y) / 2 + 7, 'means', CYAN, 20, 'start', 600)}

      <RoundBox {...root} tone={rootTone} opacity={ease((ms + 50) / 400)}>
        {big(root.x + root.w / 2, root.y + 52, '2nd Amendment', GOLD, 30, 'middle', 700)}
        {label(root.x + root.w / 2, root.y + 90, '1791 · 27 words', CREAM, 20, 'middle', 400)}
      </RoundBox>

      <HexHub cx={hub.cx} cy={hub.cy} r={hub.r} tone={hubTone} opacity={fade(200)} label="" />
      {hubOn && big(hub.cx, hub.cy - 4, '2', GOLD, 30, 'middle', 700)}
      {hubOn && label(hub.cx, hub.cy + 22, 'CLAUSES', CREAM, 16, 'middle', 600)}

      <RoundBox {...pref} tone={prefTone} opacity={fade(prefAt)}>
        {label(pref.x + 22, pref.y + 32, 'PREFATORY CLAUSE', GOLD, 20, 'start')}
        <SpokenLines lines={PREF_LINES} firstIndex={0} x={pref.x + 22} y={pref.y + 70} size={26} gap={34} ms={ms} start={start} words={words} />
      </RoundBox>

      <RoundBox {...purpose} tone={purposeTone} opacity={fade(prefAt + 350)}>
        {big(purpose.x + purpose.w / 2, purpose.y + 38, 'announces a purpose', CREAM, 24)}
        {label(purpose.x + purpose.w / 2, purpose.y + 68, 'Heller, 554 U.S. at 577', CYAN, 18, 'middle', 400)}
      </RoundBox>

      <RoundBox {...op} tone={opTone} opacity={fade(subjAt)}>
        {label(op.x + 22, op.y + 32, 'OPERATIVE CLAUSE', GOLD, 20, 'start')}
        <SpokenLines lines={OP_LINES} firstIndex={13} x={op.x + 22} y={op.y + 70} size={26} gap={34} ms={ms} start={start} words={words} />
      </RoundBox>

      <RoundBox {...subject} tone={subjectTone} opacity={fade(subjAt + 200)}>
        {label(subject.x + subject.w / 2, subject.y + 26, 'SUBJECT', CYAN, 18)}
        {big(subject.x + subject.w / 2, subject.y + 58, 'the right', CREAM, 26, 'middle', 700)}
      </RoundBox>
      <RoundBox {...holder} tone={holderTone} opacity={fade(subjAt + 400)}>
        {label(holder.x + holder.w / 2, holder.y + 24, 'HOLDER', CYAN, 16)}
        {big(holder.x + holder.w / 2, holder.y + 50, 'of the people', CREAM, 23)}
      </RoundBox>
      <RoundBox {...object} tone={objectTone} opacity={fade(subjAt + 600)}>
        {label(object.x + object.w / 2, object.y + 24, 'OBJECT', CYAN, 16)}
        {big(object.x + object.w / 2, object.y + 50, 'to keep and bear Arms', CREAM, 22)}
      </RoundBox>

      <RoundBox {...predicate} tone={predTone} opacity={fade(predAt)}>
        {label(predicate.x + predicate.w / 2, predicate.y + 26, 'PREDICATE', CYAN, 18)}
        {big(predicate.x + predicate.w / 2, predicate.y + 58, 'shall not be infringed', CREAM, 24, 'middle', 700)}
      </RoundBox>
      <RoundBox {...binds} tone={bindsTone} opacity={fade(predAt + 300)}>
        {big(binds.x + binds.w / 2, binds.y + 36, 'binds the government', CREAM, 22)}
      </RoundBox>

      <RoundBox {...means} tone={meansTone} opacity={fade(meansAt)}>
        {label(means.x + 26, means.y + 44, 'MEANING', CYAN, 18, 'start')}
        <text x={means.x + 170} y={means.y + 45} fontFamily={FONT} fontSize={28}>
          <tspan fill={holderLit ? GOLD : CREAM} fontWeight={holderLit ? 700 : 500}>The people hold the right.</tspan>
          <tspan fill={bindsLit ? GOLD : CREAM} fontWeight={bindsLit ? 700 : 500}>{'   The government may not infringe it.'}</tspan>
        </text>
      </RoundBox>
    </svg>
  );
}

export function AmendmentDiagramScene({ms, words, tokens}: Props) {
  return (
    <Desktop
      workspace="proofs"
      status="specification"
      source={sourceById('second_amendment')}
      footerMeta={{
        eyebrow: 'ENROLLED TEXT · 1791',
        title: 'The specification · 2nd Amendment (1791)',
        detail: 'Prefatory clause → a purpose. Operative clause → the command. Heller, 554 U.S. 570, 577 (2008).',
      }}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title="amendment.map" enterAt={0} enterMode="scan" active>
          <Cell id="amd-diagram" grow>
            <AmendmentDiagramSvg ms={ms} tokens={tokens} words={words} />
          </Cell>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

export function CruikshankLoganScene({ms, words, tokens}: Props) {
  const cruikAt = phraseAt(tokens, words, 'Cruikshank');
  const loganAt = Number.isFinite(cruikAt) ? cruikAt + 3200 : Infinity;
  const showCruik = ms >= cruikAt;
  const showLogan = ms >= loganAt;
  const hlA = ms >= phraseAt(tokens, words, 'threw out the convictions') || ms >= cruikAt + 600;
  const hlB = ms >= phraseAt(tokens, words, 'bound only Congress') || ms >= cruikAt + 1600;
  const easterAt = Math.min(phraseAt(tokens, words, 'Easter Sunday'), 400);
  const deathsAt = Math.min(phraseAt(tokens, words, 'sixty-two'), phraseAt(tokens, words, 'one hundred fifty'), 1200);
  const chargeAt = Math.min(phraseAt(tokens, words, 'depriving Black citizens'), phraseAt(tokens, words, 'keep and bear arms'), 2400);
  // Keep the Colfax card moving until Cruikshank: accent rotates every 1.5 s.
  const colfaxBeat = Math.floor(ms / 1500) % 3;
  const colfaxProgress = Number.isFinite(cruikAt) ? Math.max(0, Math.min(1, ms / Math.max(1, cruikAt))) : 0;

  return (
    <Desktop
      workspace="rulings"
      status="history"
      source={[sourceById('cruikshank553'), sourceById('logan286')].filter(Boolean) as NonNullable<ReturnType<typeof sourceById>>[]}
      footerMeta={{
        eyebrow: 'U.S. REPORTS · RECONSTRUCTION',
        title: showCruik ? 'Cruikshank and Logan' : 'Colfax Massacre, 1873',
        detail: showCruik ? 'Verified quotes; Heller’s Cruikshank gloss at 554 U.S. 619.' : 'Context from the spoken line, before Cruikshank.',
      }}
    >
      <WindowStack ms={ms}>
        {!showCruik && (
          <Window slot="full" title="colfax_1873.note" enterAt={0} enterMode="scan" active>
            <Column gap={24} grow justify="center">
              <Cell id="colfax-title">
                <FitText
                  scene="cruikshank-logan"
                  text={COLFAX_TITLE}
                  maxWidth={1600}
                  maxHeight={80}
                  size={40}
                  family="sans"
                  weight={700}
                  lineHeight={1.15}
                  className={ms >= easterAt && colfaxBeat === 0 ? 'ruling-heading gold' : 'ruling-heading'}
                />
              </Cell>
              <Cell id="colfax-deaths" revealAt={deathsAt} ms={ms}>
                <FitText
                  scene="cruikshank-logan"
                  text={COLFAX_DEATHS}
                  maxWidth={1600}
                  maxHeight={70}
                  size={34}
                  family="sans"
                  weight={400}
                  lineHeight={1.25}
                  className={colfaxBeat === 1 ? 'finding' : 'body-copy'}
                />
              </Cell>
              <Cell id="colfax-charge" revealAt={chargeAt} ms={ms}>
                <FitText
                  scene="cruikshank-logan"
                  text={COLFAX_CHARGE}
                  maxWidth={1600}
                  maxHeight={70}
                  size={34}
                  family="sans"
                  weight={400}
                  lineHeight={1.25}
                  className={colfaxBeat === 2 ? 'finding' : 'body-copy'}
                />
              </Cell>
              <Cell id="colfax-progress">
                <svg viewBox="0 0 1600 18" width="100%" height={18} aria-hidden="true" data-colfax-progress={colfaxProgress.toFixed(3)}>
                  <rect x="0" y="6" width="1600" height="6" rx="3" fill="rgba(232, 201, 155, .18)" />
                  <rect x="0" y="6" width={1600 * colfaxProgress} height="6" rx="3" fill="#f0a93c" />
                </svg>
              </Cell>
            </Column>
          </Window>
        )}
        {showCruik && (
          <Window slot={showLogan ? 'half-left' : 'full'} title="cruikshank_92us542.pdf" enterAt={cruikAt} enterMode="scan" active={!showLogan}>
            <Column gap={12} grow>
              <Cell id="cruik-head">
                <FitText
                  scene="cruikshank-logan"
                  text="United States v. Cruikshank, 92 U.S. 542, 553 (1876)"
                  maxWidth={showLogan ? 780 : 1600}
                  maxHeight={52}
                  size={30}
                  family="sans"
                  weight={700}
                  lineHeight={1.15}
                  className="ruling-heading gold"
                />
              </Cell>
              <Cell id="cruik-quote" grow>
                <FitText
                  scene="cruikshank-logan"
                  text={CRUIKSHANK_QUOTE}
                  maxWidth={showLogan ? 780 : 1600}
                  maxHeight={showLogan ? 380 : 420}
                  size={showLogan ? 28 : 32}
                  family="sans"
                  weight={400}
                  lineHeight={1.34}
                  className="body-copy"
                >
                  <QuoteWithMarks
                    text={CRUIKSHANK_QUOTE}
                    marks={[
                      {phrase: CRUIKSHANK_HL_A, tone: 'gold', active: hlA},
                      {phrase: CRUIKSHANK_HL_B, tone: 'cyan', active: hlB},
                    ]}
                  />
                </FitText>
              </Cell>
              <Cell id="cruik-context" revealAt={cruikAt + 900} ms={ms}>
                <FitText
                  scene="cruikshank-logan"
                  text={`${HELLER_CRUIKSHANK_CONTEXT} — Heller, 554 U.S. at 619`}
                  maxWidth={showLogan ? 780 : 1600}
                  maxHeight={150}
                  size={28}
                  family="mono"
                  weight={400}
                  lineHeight={1.28}
                  className="dock-subtitle"
                >
                  <span className={hlA || hlB ? 'quote-highlight' : undefined}>{HELLER_CRUIKSHANK_CONTEXT}</span>
                  {' — Heller, 554 U.S. at 619'}
                </FitText>
              </Cell>
            </Column>
          </Window>
        )}
        {showLogan && (
          <Window slot="half-right" title="logan_144us263.pdf" enterAt={loganAt} enterMode="scan" active>
            <Column gap={18} grow>
              <Cell id="logan-head">
                <FitText
                  scene="cruikshank-logan"
                  text="Logan v. United States, 144 U.S. 263, 286–287 (1892)"
                  maxWidth={780}
                  maxHeight={56}
                  size={30}
                  family="sans"
                  weight={700}
                  lineHeight={1.15}
                  className="ruling-heading gold"
                />
              </Cell>
              <Cell id="logan-body" grow>
                <FitText
                  scene="cruikshank-logan"
                  text={`${LOGAN_SUMMARY_LEAD} '${LOGAN_QUOTE}'`}
                  maxWidth={780}
                  maxHeight={500}
                  size={48}
                  family="sans"
                  weight={400}
                  lineHeight={1.38}
                  className="body-copy"
                >
                  {LOGAN_SUMMARY_LEAD}{' '}
                  <Mark active tone="gold">
                    {LOGAN_QUOTE}
                  </Mark>
                </FitText>
              </Cell>
            </Column>
          </Window>
        )}
      </WindowStack>
    </Desktop>
  );
}

function MsrChart({drawn, lastLabel}: {drawn: number; lastLabel: boolean}) {
  const rows = msrSeries.annual;
  const W = 1640;
  const H = 360;
  const x0 = 70;
  const x1 = W - 40;
  const y0 = 36;
  const y1 = H - 36;
  const max = Math.max(...rows.map((r) => r.total)) * 1.08;
  const barW = (x1 - x0) / rows.length;
  const y = (v: number) => y1 - (v / max) * (y1 - y0);
  const last = rows[rows.length - 1];
  const ticks = [0, 1000000, 2000000];
  const yearTicks = [1990, 2000, 2010, 2020];
  // All bars fully drawn once drawn === 1; grow together within 3 s.
  const growth = drawn;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label={msrSeries.title}>
      {ticks.map((t) => (
        <g key={t}>
          <path d={`M${x0} ${y(t)}H${x1}`} stroke="rgba(232, 201, 155, .22)" strokeWidth="1" />
          <text x={x0 - 10} y={y(t) + 5} textAnchor="end" className="crime-text">
            {t === 0 ? '0' : `${t / 1000000}M`}
          </text>
        </g>
      ))}
      {yearTicks.map((yr) => {
        const i = rows.findIndex((r) => r.year === yr);
        const x = x0 + (i + 0.5) * barW;
        return (
          <text key={yr} x={x} y={H - 10} textAnchor="middle" className="crime-text">
            {yr}
          </text>
        );
      })}
      {rows.map((r, i) => {
        const fullH = Math.max(1, y1 - y(r.total));
        const h = fullH * growth;
        const x = x0 + i * barW + 1;
        return <rect key={r.year} x={x} y={y1 - h} width={Math.max(2, barW - 2)} height={h} fill="#f0a93c" opacity={0.92} />;
      })}
      {lastLabel && growth > 0.85 && (
        <text
          x={x0 + (rows.length - 0.5) * barW}
          y={y(last.total) - 12}
          textAnchor="end"
          fill="#fff4d6"
          fontFamily={FONT}
          fontSize="24"
          fontWeight="700"
        >
          {last.year}: {last.total.toLocaleString('en-US')}
        </text>
      )}
    </svg>
  );
}

export function MsrChartScene({ms, enterAt = 0}: Props & {enterAt?: number}) {
  const local = Math.max(0, ms - enterAt);
  // Full series visible within 3 s of the beat.
  const drawn = ease(local / 2600);
  const calloutAt = enterAt + 1600;
  const lastLabel = local >= 900;
  const newest = msrSeries.newest_cumulative;
  const sourceLine = 'Source: NSSF annual MSR table, 1990–2020 · cumulative from NSSF release of 15 Jan 2026';

  return (
    <Desktop
      workspace="tests"
      status="NSSF"
      source={sourceById('nssf_msr')}
      footerMeta={{
        eyebrow: 'NSSF · 15 JAN 2026',
        title: newest.label,
        detail: `Accessed ${msrSeries.access_date}. Annual bars: 1990–2020 table only.`,
      }}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title="msr_annual.chart" enterAt={enterAt} enterMode="scan" active>
          <Column gap={16} grow>
            <Cell id="msr-title">
              <FitText
                scene="msr-chart"
                text={msrSeries.title}
                maxWidth={1600}
                maxHeight={44}
                size={34}
                family="sans"
                weight={700}
                lineHeight={1.15}
                className="ruling-heading gold"
              />
            </Cell>
            <Cell id="msr-chart" grow>
              <MsrChart drawn={drawn} lastLabel={lastLabel} />
            </Cell>
            <Cell id="msr-source">
              <FitText
                scene="msr-chart"
                text={sourceLine}
                maxWidth={1600}
                maxHeight={40}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.2}
                className="dock-subtitle"
              />
            </Cell>
            <Cell id="msr-callout" revealAt={calloutAt} ms={ms}>
              <Row columns="1fr auto" gap={24} align="center">
                <FitText
                  scene="msr-chart"
                  text={`Cumulative in circulation since 1990: ${newest.value.toLocaleString('en-US')} (through ${newest.through_year})`}
                  maxWidth={1200}
                  maxHeight={52}
                  size={28}
                  family="sans"
                  weight={600}
                  lineHeight={1.2}
                  className="finding"
                />
                <span className="map-label">{newest.value.toLocaleString('en-US')}</span>
              </Row>
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

/** Beat start for the MSR chart on the Sotomayor / Kavanaugh numbers line. */
export function msrChartStart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): number | null {
  if (!/twenty to thirty million/i.test(interjection.text)) return null;
  const from = phraseAt(tokens, words, 'twenty to thirty million');
  if (!Number.isFinite(from)) return null;
  return ms >= from ? from : null;
}

/** Verified in research/opinions/novotny_25-1324_thomas.pdf (Thomas, J., respecting denial). */
const NOVOTNY_Q1 =
  "I am skeptical that each of these laws 'is consistent with this Nation's historical tradition of firearm regulation' in 'sensitive places.'";
const NOVOTNY_Q2 =
  'their cumulative effect is to prohibit firearms wherever people gather for eating, drinking, recreation, amusement, and free speech';
const NOVOTNY_Q2_HL = 'wherever people gather';
const NOVOTNY_Q3 =
  "I harbor serious doubts that our Nation's historical tradition of firearm regulation supports many of these sweeping restrictions.";
const NOVOTNY_FOOTER = "Cert. denied; the Fourth Circuit's ruling stands (Kipke v. Moore, 165 F.4th 194).";

/**
 * Novotny card opens on the Barrett level-of-generality line once lower courts
 * "stretch carry rules" are named. Earlier beats stay on the default transcript.
 */
export function novotnyStart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): number | null {
  if (!interjection.text.includes('The level-of-generality bug we saw on Justice Thomas')) return null;
  const cue = phraseAt(tokens, words, 'Earlier we saw lower courts stretch carry rules');
  const alt = phraseAt(tokens, words, 'stretch carry rules');
  const from = Number.isFinite(cue) ? cue : Number.isFinite(alt) ? alt : 36000;
  return ms >= from ? from : null;
}

export function NovotnyScene({ms, words, tokens, enterAt = 0}: Props & {enterAt?: number}) {
  const q1Phrase = phraseAt(tokens, words, 'stretch carry rules');
  const q2Phrase = phraseAt(tokens, words, 'missing ceiling');
  const q3Phrase = phraseAt(tokens, words, 'lighter carry rules');
  const q1At = Number.isFinite(q1Phrase) ? q1Phrase : enterAt;
  const q2At = Number.isFinite(q2Phrase) ? q2Phrase : enterAt + 4500;
  const q3At = Number.isFinite(q3Phrase) ? q3Phrase : enterAt + 9000;
  const showQ1 = ms >= q1At;
  const showQ2 = ms >= q2At;
  const showQ3 = ms >= q3At;
  const hlWherever = showQ2;

  return (
    <Desktop
      workspace="rulings"
      status="cert. denied"
      source={sourceById('novotny_thomas')}
      footerMeta={{
        eyebrow: 'U.S. REPORTS · NOV. 16, 2026',
        title: 'Novotny v. Moore · Statement of Thomas, J.',
        detail: 'Respecting the denial of certiorari — sensitive-place carry bans.',
      }}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title="novotny_25-1324.pdf" enterAt={enterAt} enterMode="scan" active>
          <Column gap={14} grow>
            <Cell id="novotny-head">
              <FitText
                scene="novotny"
                text="Novotny v. Moore · No. 25–1324 · Nov. 16, 2026"
                maxWidth={1600}
                maxHeight={48}
                size={32}
                family="sans"
                weight={700}
                lineHeight={1.15}
                className="ruling-heading gold"
              />
            </Cell>
            <Cell id="novotny-sub">
              <FitText
                scene="novotny"
                text="Thomas, J., respecting the denial of certiorari"
                maxWidth={1600}
                maxHeight={36}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.2}
                className="dock-subtitle"
              />
            </Cell>
            <Cell id="novotny-q1" revealAt={q1At} ms={ms} grow={showQ1 && !showQ2}>
              <FitText
                scene="novotny"
                text={NOVOTNY_Q1}
                maxWidth={1600}
                maxHeight={showQ3 ? 120 : showQ2 ? 160 : 280}
                size={showQ3 ? 28 : 32}
                family="sans"
                weight={400}
                lineHeight={1.32}
                className="body-copy"
              >
                {NOVOTNY_Q1}
              </FitText>
            </Cell>
            <Cell id="novotny-q2" revealAt={q2At} ms={ms} grow={showQ2 && !showQ3}>
              <FitText
                scene="novotny"
                text={NOVOTNY_Q2}
                maxWidth={1600}
                maxHeight={showQ3 ? 120 : 200}
                size={showQ3 ? 28 : 32}
                family="sans"
                weight={400}
                lineHeight={1.32}
                className="body-copy"
              >
                <QuoteWithMarks text={NOVOTNY_Q2} marks={[{phrase: NOVOTNY_Q2_HL, tone: 'gold', active: hlWherever}]} />
              </FitText>
            </Cell>
            <Cell id="novotny-q3" revealAt={q3At} ms={ms} grow={showQ3}>
              <FitText
                scene="novotny"
                text={NOVOTNY_Q3}
                maxWidth={1600}
                maxHeight={160}
                size={30}
                family="sans"
                weight={400}
                lineHeight={1.32}
                className="body-copy"
              >
                {NOVOTNY_Q3}
              </FitText>
            </Cell>
            <Cell id="novotny-footer" revealAt={q1At + 600} ms={ms}>
              <FitText
                scene="novotny"
                text={NOVOTNY_FOOTER}
                maxWidth={1600}
                maxHeight={48}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.2}
                className="dock-subtitle"
              />
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

export function sources2ASceneAt(interjection: Interjection): 'amendment-diagram' | 'cruikshank-logan' | null {
  if (interjection.text.includes("Let's start with the specification itself")) return 'amendment-diagram';
  if (interjection.text.includes("Now let's look at the history Sauer named")) return 'cruikshank-logan';
  return null;
}
