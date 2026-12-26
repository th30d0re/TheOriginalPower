import React from 'react';
import {currentSentence, normalizeToken} from './timing';
import {inferSource, sourceById, workspaceForText} from './config';
import {fitText, measureLineWidth, MIN_FONT_PX} from './fit';
import {ColoredSpansView, ENGLISH_NOTE_SPANS, tokenizeLeanLine, tokenizePython} from './leanHighlight';
import hearingPrelogarPeaks from '../public/assets/data/hearing_prelogar_peaks.json';
import ixStopTapePeaks from '../public/assets/data/ix_stop_tape_peaks.json';
import {UsMap} from './UsMap';
import {VoiceRing} from './VoiceRing';
import {proofLines} from './proofLines';
import {LEAN_KEYS} from './scenesLean';
import {keyAt} from './leanGlossary';
import {lineSourceAt} from './lineSources';
import {CrimeScene} from './scenesCrime';
import {
  ArrowCell,
  Cell,
  Column,
  Desktop,
  FitHeadline,
  FitText,
  Row,
  RulingPage,
  StampFlicker,
  Window,
  WindowStack,
} from './primitives';
import rulings from './rulings.json';
import type {Interjection, SceneRule, Source, WordInterval} from './types';

type SceneProps = {
  interjection: Interjection;
  ms: number;
  words: WordInterval[];
  activeWord: number;
  progress: number;
  phraseMs: (phrase: string) => number;
  tokens: string[];
  workspace: SceneRule['workspace'];
  source?: Source;
  levels?: number[];
};

const PRELOGAR_RING_OFFSET_MS = Math.max(0, hearingPrelogarPeaks.length * 50 - 17500);

function ColoredMono({
  scene,
  plain,
  maxWidth,
  maxHeight,
  size,
  className = '',
  spans,
}: {
  scene: string;
  plain: string;
  maxWidth: number;
  maxHeight: number;
  size: number;
  className?: string;
  spans: ReturnType<typeof tokenizeLeanLine>;
}) {
  const fitted = fitText({
    scene,
    text: plain,
    maxWidth,
    maxHeight,
    size,
    family: 'mono',
    weight: 400,
    lineHeight: 1.18,
  });
  return (
    <div className={'fit-text ' + className} data-fit-size={fitted.size} style={{fontSize: fitted.size, lineHeight: 1.18}}>
      <ColoredSpansView spans={spans} />
    </div>
  );
}

const publicAsset = (path: string) => import.meta.env.BASE_URL + 'assets/' + path;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const fade = (ms: number, at: number, duration = 260) => clamp01((ms - at) / duration);
const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

function totalDurationMs(props: SceneProps): number {
  const lastWordEnd = (props.words[props.words.length - 1]?.[1] ?? 0) * 1000;
  return Math.max(1000, props.interjection.duration * 1000, lastWordEnd);
}

function wordAt(props: SceneProps, fraction: number) {
  const idx = Math.max(0, Math.min(props.words.length - 1, Math.floor(props.words.length * fraction)));
  return (props.words[idx]?.[0] ?? 0) * 1000;
}

function cueAt(props: SceneProps, phrases: string[], fallbackFraction: number) {
  const normalized = props.tokens.map(normalizeToken).join(' ');
  const phrase = phrases.find((p) => normalized.includes(p.split(/\s+/).map(normalizeToken).join(' ')));
  return phrase ? props.phraseMs(phrase) : wordAt(props, fallbackFraction);
}

export function StopTapeScene(props: SceneProps) {
  const dur = totalDurationMs(props);
  // Prelogar plays live at the opening (0..900ms), then pauses smoothly while
  // Emmanuel's foreground window boots in over hers at 1150ms (settled before 10% = 1800ms).
  const pauseAt = 900;
  const paused = props.ms >= pauseAt;
  const bootStopAt = 1150;
  const emmanuelOpen = props.ms >= bootStopAt;
  const headlineAt = 1220;
  const beat1 = Math.min(2600, dur * 0.14);
  const beat2 = Math.min(5200, dur * 0.28);
  const beat3 = Math.min(7800, dur * 0.43);
  const beat4 = Math.min(10400, dur * 0.58);
  const beat5 = Math.min(13000, dur * 0.72);
  const beat6 = Math.min(15400, dur * 0.86);

  const highlightHunting = props.ms >= beat2 && props.ms < beat3;
  const highlightPotentially = props.ms >= beat3 && props.ms < beat4;
  const highlightKevlar = props.ms >= beat4;

  let findingAt = beat1;
  let findingPlain = 'Alito asked one plain question: do ordinary hunting rifles penetrate Kevlar?';
  let findingNode: React.ReactNode = (
    <>
      Alito asked one plain question: do ordinary hunting rifles penetrate <span className="accent-cyan">Kevlar</span>?
    </>
  );
  if (props.ms >= beat6) {
    findingAt = beat6;
    findingPlain = 'Then she pivoted straight from armor to magazine size.';
    findingNode = (
      <>
        Then she pivoted straight from armor to <span className="accent-cyan">magazine size</span>.
      </>
    );
  } else if (props.ms >= beat5) {
    findingAt = beat5;
    findingPlain = 'Hunting rifles potentially penetrate Kevlar vests and remain legal.';
    findingNode = (
      <>
        Hunting rifles <span className="accent-gold">potentially</span> penetrate Kevlar vests and remain legal.
      </>
    );
  } else if (props.ms >= beat3) {
    findingAt = beat3;
    findingPlain = 'Prelogar’s answer: hunting rifles potentially penetrate Kevlar vests.';
    findingNode = (
      <>
        Prelogar’s answer: hunting rifles <span className="accent-gold">potentially</span> penetrate Kevlar vests.
      </>
    );
  }

  const statusText = props.ms >= beat6 ? 'pivot · magazine size' : paused ? 'paused · 1:42:36' : 'playing · 1:42:36';
  const emWake = smoothstep((props.ms - bootStopAt) / 550);

  return (
    <Desktop
      workspace="tape"
      status={statusText}
      source={sourceOr(props.source, 'argument_audio')}
      footerMeta={{
        eyebrow: paused ? 'TAPE PAUSED · 1:42:36' : 'ORAL ARGUMENT · 1:42:36',
        title: 'Khaya v. Cook County · No. 25-238',
        detail: emmanuelOpen ? 'Ms. Prelogar paused · Emmanuel live' : 'Ms. Prelogar (for the bans) · transcript 123:3',
      }}
    >
      <WindowStack ms={props.ms}>
        <Window slot="tape-back" title="oral-argument.tape" enterAt={0} enterMode="scan" active={!emmanuelOpen}>
          <Row columns="536px 1fr" gap={28} grow>
            <Column gap={4} rows="auto auto 1fr" grow>
              <Row gap={14} align="center">
                <Cell id="tape-speaker">
                  <FitText
                    scene="stop-tape"
                    text="Ms. Prelogar"
                    maxWidth={260}
                    maxHeight={40}
                    size={28}
                    family="mono"
                    weight={600}
                    lineHeight={1.15}
                    className="speaker-badge"
                  />
                </Cell>
                <Cell id="tape-state">
                  <span className={'tape-state ' + (paused ? 'paused' : 'live')}>
                    {paused ? 'Ⅱ PAUSED' : '● LIVE'}
                  </span>
                </Cell>
              </Row>
              <Cell id="tape-quote">
                <FitText
                  scene="stop-tape"
                  text="I think that hunting rifles potentially are able to penetrate Kevlar vests."
                  maxWidth={532}
                  maxHeight={86}
                  size={28}
                  family="sans"
                  weight={400}
                  lineHeight={1.36}
                  className="speaker-quote"
                >
                  I think that{' '}
                  <span className={highlightHunting ? 'quote-highlight' : ''}>hunting rifles</span>{' '}
                  <span className={highlightPotentially ? 'quote-highlight' : ''}>potentially</span>{' '}
                  are able to penetrate{' '}
                  <span className={highlightKevlar ? 'quote-highlight' : ''}>Kevlar vests</span>.
                </FitText>
              </Cell>
              <Cell id="tape-ring" grow align="center" justify="center" className="tape-ring-cell">
                <VoiceRing
                  ms={props.ms}
                  levels={hearingPrelogarPeaks}
                  offsetMs={PRELOGAR_RING_OFFSET_MS}
                  theme="prelogar"
                  pauseAtMs={pauseAt}
                  portraitSrc={publicAsset('speakers/prelogar.jpg')}
                  size={420}
                />
              </Cell>
            </Column>

            <Column gap={18} justify="center" className="tape-deck-meta">
              <Cell id="tape-meta-case">
                <FitText
                  scene="stop-tape"
                  text="U.S. Supreme Court"
                  maxWidth={470}
                  maxHeight={46}
                  size={30}
                  family="sans"
                  weight={700}
                  lineHeight={1.2}
                  className="ruling-heading gold"
                />
              </Cell>
              <Cell id="tape-meta-docket">
                <FitText
                  scene="stop-tape"
                  text="Transcript 123:3 · 1:42:36"
                  maxWidth={470}
                  maxHeight={44}
                  size={28}
                  family="mono"
                  weight={400}
                  lineHeight={1.25}
                  className="dock-subtitle"
                />
              </Cell>
              <Cell id="tape-meta-exchange">
                <FitText
                  scene="stop-tape"
                  text="Exchange: Alito / Prelogar"
                  maxWidth={470}
                  maxHeight={44}
                  size={28}
                  family="sans"
                  weight={400}
                  lineHeight={1.25}
                  className="body-copy"
                />
              </Cell>
            </Column>
          </Row>
        </Window>

        <Window slot="tape-front" title="emmanuel@open-source-republic" enterAt={bootStopAt} enterMode="snap" active={emmanuelOpen}>
          <Row columns="1fr 456px" gap={20} grow>
            <Column gap={16} grow justify="space-between">
              <Column gap={16}>
                <Cell id="pause-command">
                  <FitText
                    scene="stop-tape"
                    text="$ pause tape"
                    maxWidth={580}
                    maxHeight={44}
                    size={30}
                    family="mono"
                    weight={600}
                    lineHeight={1.2}
                    className="terminal-command"
                  />
                </Cell>
                <Cell id="pause-headline">
                  <FitHeadline
                    scene="stop-tape"
                    text="Let's stop the tape right there."
                    maxWidth={584}
                    maxHeight={96}
                    size={40}
                    at={headlineAt}
                  />
                </Cell>
                <Cell id="pause-finding" revealAt={findingAt} ms={props.ms}>
                  <FitText
                    scene="stop-tape"
                    text={findingPlain}
                    maxWidth={580}
                    maxHeight={184}
                    size={32}
                    family="sans"
                    weight={600}
                    lineHeight={1.32}
                    className="finding"
                  >
                    {findingNode}
                  </FitText>
                </Cell>
              </Column>
              <Cell id="pause-speaker-live">
                <FitText
                  scene="stop-tape"
                  text="● EMMANUEL · LIVE ANALYSIS"
                  maxWidth={580}
                  maxHeight={40}
                  size={28}
                  family="mono"
                  weight={600}
                  lineHeight={1.2}
                  className="emmanuel-live-tag"
                />
              </Cell>
            </Column>

            <Cell id="pause-ring" grow align="center" justify="center" revealAt={bootStopAt} ms={props.ms}>
              <VoiceRing
                ms={props.ms}
                levels={props.levels ?? ixStopTapePeaks}
                words={props.words}
                theme="emmanuel"
                wake={emWake}
                size={456}
                initials="ET"
              />
            </Cell>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

// Exact inter-line fractions measured on heller627_page.png (1870x2420):
// firstY=0.23781 (gap above L04) .. 0.45151 (gap below L16, 13 full lines)
// secondY=0.50041 (gap above L20) .. 0.71411 (gap below L32, 13 full lines)
export const PAGE_VIEW = {
  cropX: 0.248,
  cropW: 0.514,
  firstY: 0.23781,
  secondY: 0.50041,
  spanY: 0.21370,
};

const heller = rulings.find((r) => r.id === 'heller627')!;
const m16 = rulings.find((r) => r.id === 'heller627m16')!;

export function RealRulingScene(props: SceneProps) {
  const dur = totalDurationMs(props);
  const notesAt = 700;
  const note1At = Math.min(2400, dur * 0.14);
  const note2At = Math.min(5000, dur * 0.28);
  const introHighlightAt = Math.min(7400, dur * 0.40);
  const dangerousAt = Math.min(cueAt(props, ['dangerous and unusual'], 0.50), dur * 0.54);
  const note3At = Math.min(dangerousAt + 2400, dur * 0.66);
  const secondAt = Math.min(cueAt(props, ['M-sixteen rifles', 'M-16', 'M-sixteen'], 0.72), dur * 0.75);
  const m16HighlightAt = secondAt + 850;
  const finalCalloutAt = Math.min(m16HighlightAt + 2000, dur * 0.90);

  const scroll = smoothstep((props.ms - secondAt) / 1000);
  const viewY = PAGE_VIEW.firstY + (PAGE_VIEW.secondY - PAGE_VIEW.firstY) * scroll;
  const [pageW, pageH] = heller.page_size_px;

  const firstIntroLines = heller.highlights_page.slice(0, 4);
  const firstDangerousLines = heller.highlights_page.slice(4);

  const calloutText =
    props.ms >= finalCalloutAt
      ? 'Never defines “the like”'
      : props.ms >= secondAt
        ? 'Page 627 · passing remark'
        : props.ms >= introHighlightAt
          ? 'Page 627 · first passage'
          : 'U.S. Reports · 554 U.S. 570';

  const statusText = props.ms >= secondAt ? 'Heller · p. 627 (M–16)' : 'Heller · page 627';

  return (
    <Desktop
      workspace="rulings"
      status={statusText}
      source={sourceOr(props.source, 'heller627')}
      footerMeta={{
        eyebrow: 'U.S. REPORTS · 554 U.S. 570 (2008)',
        title: 'District of Columbia v. Heller',
        detail: props.ms >= secondAt ? 'Page 627 · “M–16 rifles and the like”' : 'Page 627 · Justice Scalia for the Court',
      }}
    >
      <WindowStack ms={props.ms}>
        <Window slot="left-wide" title="heller_554us570.pdf" enterAt={0} enterMode="scan" active>
          <Cell id="ruling-page-cell" grow align="center" justify="center">
            <RulingPage
              src={publicAsset(heller.page_image)}
              alt="Heller, official U.S. Reports page 627"
              pageWidth={pageW}
              pageHeight={pageH}
              viewBox={[PAGE_VIEW.cropX * pageW, viewY * pageH, PAGE_VIEW.cropW * pageW, PAGE_VIEW.spanY * pageH]}
              scrollTag={viewY.toFixed(6)}
              ms={props.ms}
              bands={[
                {rects: firstIntroLines, at: introHighlightAt, fill: 'rgba(232, 173, 66, 0.36)'},
                {rects: firstDangerousLines, at: dangerousAt, fill: 'rgba(232, 173, 66, 0.38)'},
                {rects: m16.highlights_page, at: m16HighlightAt, fill: 'rgba(226, 76, 76, 0.34)'},
              ]}
            />
          </Cell>
        </Window>

        <Window slot="right-narrow" title="notes.md" enterAt={notesAt} enterMode="snap">
          <Column gap={16} grow justify="space-between">
            <Column gap={18}>
              <Cell id="ruling-note-title">
                <FitText
                  scene="real-ruling"
                  text="Dangerous AND unusual."
                  maxWidth={480}
                  maxHeight={116}
                  size={40}
                  family="sans"
                  weight={700}
                  lineHeight={1.22}
                  className="ruling-heading"
                >
                  Dangerous <em>AND</em> unusual.
                </FitText>
              </Cell>
              <Cell id="ruling-note-1" revealAt={note1At} ms={props.ms}>
                <FitText
                  scene="real-ruling"
                  text="Scalia, 2008: struck down the home handgun ban."
                  maxWidth={460}
                  maxHeight={118}
                  size={28}
                  family="sans"
                  weight={400}
                  lineHeight={1.32}
                  className={'note-item ' + (props.ms < note2At ? 'active' : '')}
                />
              </Cell>
              <Cell id="ruling-note-2" revealAt={note2At} ms={props.ms}>
                <FitText
                  scene="real-ruling"
                  text="2 requirements. A weapon must be both."
                  maxWidth={460}
                  maxHeight={92}
                  size={28}
                  family="sans"
                  weight={400}
                  lineHeight={1.32}
                  className={'note-item ' + (props.ms >= note2At && props.ms < note3At ? 'active' : '')}
                />
              </Cell>
              <Cell id="ruling-note-3" revealAt={note3At} ms={props.ms}>
                <FitText
                  scene="real-ruling"
                  text="“M–16 rifles and the like” sits in a separate passage."
                  maxWidth={460}
                  maxHeight={118}
                  size={28}
                  family="sans"
                  weight={400}
                  lineHeight={1.32}
                  className={'note-item ' + (props.ms >= note3At ? 'active' : '')}
                />
              </Cell>
            </Column>
            <Cell id="ruling-note-status">
              <FitText
                scene="real-ruling"
                text={calloutText}
                maxWidth={480}
                maxHeight={80}
                size={28}
                family="mono"
                weight={700}
                lineHeight={1.24}
                className="callout"
              />
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

export function TestReasonScene(props: SceneProps) {
  const dur = totalDurationMs(props);
  const legal =
    props.source?.id === 'cook_county_law' || props.source?.id === 'connecticut_law'
      ? props.source
      : undefined;

  const c1Start = Math.min(900, dur * 0.06);
  const c1Try = Math.min(3200, dur * 0.18);
  const c1Row0 = Math.min(5400, dur * 0.30);
  const c1Fail = Math.min(Math.max(7400, cueAt(props, ['stays legal', 'hunting rifles'], 0.42)), dur * 0.45);

  const c2Start = Math.min(c1Fail + 1800, dur * 0.54);
  const c2Try = Math.min(c2Start + 2000, dur * 0.66);
  const c2Row0 = Math.min(c2Try + 1900, dur * 0.78);
  const c2Fail = Math.min(Math.max(c2Row0 + 1700, cueAt(props, ['five-round'], 0.86)), dur * 0.89);

  const failedCount = (props.ms >= c1Fail ? 1 : 0) + (props.ms >= c2Fail ? 1 : 0);
  const statusText = failedCount === 0 ? 'running tests' : `${failedCount} failed`;

  return (
    <Desktop
      workspace="tests"
      status={statusText}
      alert={failedCount > 0}
      source={legal ? [sourceOr(undefined, 'argument_audio'), legal] : sourceOr(props.source, 'argument_audio')}
    >
      <WindowStack ms={props.ms}>
        <Window slot="full" title="test_the_reason.py" enterAt={0} enterMode="scan" active>
          <Column gap={16} grow>
            <Cell id="test-heading">
              <FitText
                scene="test-reason"
                text="Does the reason match the ban?"
                maxWidth={1650}
                maxHeight={56}
                size={40}
                family="sans"
                weight={700}
                lineHeight={1.25}
                className="scene-heading"
              />
            </Cell>
            <Row columns="1fr 1fr" gap={28} grow>
              <TestCard
                index={0}
                title="Reason 1: it pierces vests"
                code={'if pierces_vest(gun):\n  expect banned(gun)'}
                subject="hunting rifle"
                rows={[
                  ['pierces vests?', 'potentially*', 'gold'],
                  ['banned?', 'no', 'red'],
                ]}
                verdict="May pierce a vest, still legal."
                times={{start: c1Start, tryAt: c1Try, row0: c1Row0, failAt: c1Fail}}
                ms={props.ms}
              />
              <TestCard
                index={1}
                title="Reason 2: magazine size"
                code={'if banned(gun):\n  expect high_capacity(gun)'}
                subject="AR-15, 5 rounds"
                rows={[
                  ['banned?', 'yes', 'gold'],
                  ['high capacity?', 'no', 'red'],
                ]}
                verdict="Small magazine, still banned."
                times={{start: c2Start, tryAt: c2Try, row0: c2Row0, failAt: c2Fail}}
                ms={props.ms}
              />
            </Row>
            <Cell id="test-footnote">
              <FitText
                scene="test-reason"
                text="* Prelogar’s word, official transcript 123:3"
                maxWidth={1650}
                maxHeight={42}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.25}
                className="test-footnote"
              />
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

function TestCard({
  index,
  title,
  code,
  subject,
  rows,
  verdict,
  times,
  ms,
}: {
  index: number;
  title: string;
  code: string;
  subject: string;
  rows: [string, string, 'gold' | 'red'][];
  verdict: string;
  times: {start: number; tryAt: number; row0: number; failAt: number};
  ms: number;
}) {
  const failed = ms >= times.failAt;

  return (
    <Cell
      id={`test-card-${index}`}
      grow
      revealAt={times.start}
      ms={ms}
    >
      <Column gap={14} grow justify="space-between" className={'test-card ' + (failed ? 'failed' : '')}>
        <Column gap={14}>
          <Cell id={`test-${index}-title`}>
            <FitText
              scene="test-reason"
              text={title}
              maxWidth={760}
              maxHeight={46}
              size={30}
              family="sans"
              weight={700}
              lineHeight={1.2}
              className="card-heading"
            />
          </Cell>
          <Cell id={`test-${index}-code`}>
            <Column gap={6}>
              {code.split('\n').map((line) => (
                <ColoredMono
                  key={line}
                  scene="test-reason"
                  plain={line}
                  maxWidth={760}
                  maxHeight={40}
                  size={28}
                  className="test-code"
                  spans={tokenizePython(line)}
                />
              ))}
            </Column>
          </Cell>
          <Cell id={`test-${index}-try`} revealAt={times.tryAt} ms={ms}>
            <FitText
              scene="test-reason"
              text={`try: ${subject}`}
              maxWidth={760}
              maxHeight={44}
              size={28}
              family="mono"
              weight={400}
              lineHeight={1.25}
              className="try-line"
            >
              try:{' '}
              <ColoredSpansView
                spans={[
                  {text: subject, role: index === 1 ? 'constant' : 'default'},
                ]}
              />
            </FitText>
          </Cell>
          <Cell id={`test-${index}-row-0`} revealAt={times.row0} ms={ms}>
            <Row columns="1fr auto" gap={16} align="center">
              <FitText
                scene="test-reason"
                text={rows[0][0]}
                maxWidth={480}
                maxHeight={42}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.25}
                className="test-row-label"
              />
              <FitText
                scene="test-reason"
                text={rows[0][1]}
                maxWidth={260}
                maxHeight={42}
                size={28}
                family="mono"
                weight={600}
                lineHeight={1.25}
                className={'test-row-value ' + rows[0][2]}
              />
            </Row>
          </Cell>
          <Cell id={`test-${index}-row-1`} revealAt={times.failAt} ms={ms}>
            <Row columns="1fr auto" gap={16} align="center">
              <FitText
                scene="test-reason"
                text={rows[1][0]}
                maxWidth={480}
                maxHeight={42}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.25}
                className="test-row-label"
              />
              <FitText
                scene="test-reason"
                text={rows[1][1]}
                maxWidth={260}
                maxHeight={42}
                size={28}
                family="mono"
                weight={600}
                lineHeight={1.25}
                className={'test-row-value ' + rows[1][2]}
              />
            </Row>
          </Cell>
        </Column>

        <Row columns="1fr 120px" gap={16} align="center">
          <Cell id={`test-${index}-verdict`} revealAt={times.failAt} ms={ms}>
            <FitText
              scene="test-reason"
              text={verdict}
              maxWidth={620}
              maxHeight={48}
              size={28}
              family="sans"
              weight={600}
              lineHeight={1.25}
              className="test-verdict"
            />
          </Cell>
          <Cell id={`test-${index}-stamp`} revealAt={times.failAt} fadeDuration={300} ms={ms}>
            <StampFlicker at={times.failAt} seed={73 + index}>
              <span className="fail-badge">FAIL</span>
            </StampFlicker>
          </Cell>
        </Row>
      </Column>
    </Cell>
  );
}

export {proofLines} from './proofLines';

export function ProofScene(props: SceneProps) {
  const dur = totalDurationMs(props);
  const rowTimes = [0.03, 0.17, 0.31, 0.45, 0.59, 0.73].map((f) => dur * f);
  const resultBootAt = dur * 0.83;
  const resultTextAt = dur * 0.89;

  const visibleCount = rowTimes.filter((t) => props.ms >= t).length;
  const activeIdx = visibleCount - 1;
  const compiled = props.ms >= resultTextAt;
  const resultOpen = props.ms >= resultBootAt;
  const proofKey = resultOpen ? [] : keyAt(LEAN_KEYS.get('proof'), activeIdx);
  const statusText = compiled ? '0 errors' : `checking ${Math.max(1, visibleCount)}/${proofLines.length}`;

  return (
    <Desktop
      workspace="proofs"
      status={statusText}
      localSource="Source: Formal/Fallacies.lean · reason_does_not_cover_ban"
      localMeta={proofKey.length ? 'Key: ' + proofKey.map((t) => t.means).join(' · ') : compiled ? 'Lean 4 · machine-checked · 0 errors' : `Lean 4 · checking ${Math.max(1, visibleCount)}/${proofLines.length}`}
    >
      <WindowStack ms={props.ms} compactFooter>
        <Window slot="upper-full" title="Fallacies.lean" enterAt={0} enterMode="scan" active={!resultOpen}>
          <Column gap={8} rows="80px 80px 64px 64px 64px 64px" grow>
            {proofLines.map(([code, note], index) => {
              const isActive = index === activeIdx && !compiled;
              const isCyan = index > 3 && (compiled || props.ms >= rowTimes[index]);
              const tone = isCyan ? 'cyan' : isActive ? 'active' : '';
              const maxH = index < 2 ? 74 : 52;
              return (
                <Row key={code} columns="880px 104px 1fr" gap={14} align="stretch">
                  <Cell id={`proof-code-${index}`} revealAt={rowTimes[index]} ms={props.ms}>
                    <ColoredMono
                      scene="proof-lines"
                      plain={code}
                      maxWidth={840}
                      maxHeight={maxH}
                      size={28}
                      className={'proof-code ' + tone}
                      spans={tokenizeLeanLine(code)}
                    />
                  </Cell>
                  <Cell id={`proof-arrow-${index}`} revealAt={rowTimes[index]} ms={props.ms} justify="center">
                    <ArrowCell
                      progress={fade(props.ms, rowTimes[index], 340)}
                      tone={index > 3 ? 'cyan' : 'gold'}
                    />
                  </Cell>
                  <Cell id={`proof-note-${index}`} revealAt={rowTimes[index] + 120} ms={props.ms}>
                    <div
                      className={'proof-note fit-text ' + tone}
                      style={{fontSize: fitText({scene: 'proof-lines', text: note, maxWidth: 600, maxHeight: maxH, size: 28, family: 'sans', weight: isCyan ? 600 : 400, lineHeight: 1.24}).size, lineHeight: 1.24, fontWeight: isCyan ? 600 : 400}}
                    >
                      <ColoredSpansView spans={ENGLISH_NOTE_SPANS[index] ?? [{text: note, role: 'default'}]} />
                    </div>
                  </Cell>
                </Row>
              );
            })}
          </Column>
        </Window>

        <Window slot="lower-inset" title="lake · output" enterAt={resultBootAt} enterMode="snap" active={resultOpen}>
          <Column gap={8} grow justify="center">
            <Cell id="proof-command">
              <FitText
                scene="proof-lines"
                text="$ lake env lean Formal/Fallacies.lean"
                maxWidth={1400}
                maxHeight={42}
                size={28}
                family="mono"
                weight={600}
                lineHeight={1.3}
                className="terminal-command"
              />
            </Cell>
            <Cell id="proof-result" revealAt={resultTextAt} ms={props.ms}>
              <FitText
                scene="proof-lines"
                text="No errors. The counterexample compiles."
                maxWidth={1400}
                maxHeight={42}
                size={28}
                family="mono"
                weight={700}
                lineHeight={1.3}
                className="callout"
              />
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

export function patchStart(props: Pick<SceneProps, 'words' | 'tokens' | 'phraseMs'> & {interjection?: Interjection}) {
  const dur = Math.max(
    1000,
    (props.interjection?.duration ?? 0) * 1000,
    (props.words[props.words.length - 1]?.[1] ?? 0) * 1000,
  );
  const limit = dur * 0.39;
  const named = props.tokens.some((t) => /patch/i.test(t)) ? props.phraseMs('patch') : limit;
  return Math.min(named, limit);
}

export function BugPatchScene(props: SceneProps) {
  const dur = totalDurationMs(props);
  const source = props.source?.id === 'docket' ? props.source : sourceOr(props.source, 'miller178');

  // The opening line names Miller and Staples, not Heller, and proposes no patch.
  const staplesLine = props.tokens.some((t) => /^Staples/.test(t)) && !props.tokens.some((t) => /^Heller/.test(t));
  const millerAt = Math.min(cueAt(props, ['Miller'], 0.12), dur * 0.14);
  const hellerAt = Math.min(cueAt(props, ['Heller'], 0.25), dur * 0.28);
  const staplesAt = cueAt(props, ['Staples'], 0.35);
  const lawfulAt = Math.max(staplesAt + 1200, cueAt(props, ['widely accepted'], 0.85));
  const assignedAt = staplesLine ? Math.min(lawfulAt + 1600, dur * 0.97) : Math.min(hellerAt + 1600, dur * 0.36);
  const pStart = staplesLine ? Infinity : patchStart(props);
  const removeAt = Math.min(pStart + 2100, dur * 0.54);
  const addAt = Math.min(removeAt + 2400, dur * 0.70);
  const noteAt = Math.min(addAt + 2400, dur * 0.86);

  const patchOpen = props.ms >= pStart;
  const patchReady = !staplesLine && props.ms >= noteAt;
  const statusText = patchReady ? 'BUG-01 · patch ready' : 'BUG-01 open';

  return (
    <Desktop
      workspace="bugs"
      status={statusText}
      alert={!patchReady}
      source={source.id === 'docket' ? [source] : [source, sourceOr(undefined, staplesLine ? 'staples603' : 'heller627')]}
    >
      <WindowStack ms={props.ms}>
        <Window slot="stack-back" title="BUG-01" enterAt={0} enterMode="scan" active={!patchOpen}>
          <Column gap={20} grow justify="space-between" className="bug-safe-column">
            <Column gap={22}>
              <Cell id="bug-heading">
                <FitText
                  scene="bug-patch"
                  text="Military use gets 2 answers"
                  maxWidth={790}
                  maxHeight={60}
                  size={40}
                  family="sans"
                  weight={700}
                  lineHeight={1.2}
                  className="scene-heading"
                />
              </Cell>
              <Cell id="bug-miller" revealAt={millerAt} ms={props.ms}>
                <Column gap={6}>
                  <FitText
                    scene="bug-patch"
                    text="Miller, 1939"
                    maxWidth={790}
                    maxHeight={44}
                    size={30}
                    family="sans"
                    weight={700}
                    lineHeight={1.2}
                    className="card-heading cyan"
                  />
                  <FitText
                    scene="bug-patch"
                    text="Militia utility supports protection."
                    maxWidth={790}
                    maxHeight={46}
                    size={28}
                    family="sans"
                    weight={400}
                    lineHeight={1.32}
                    className="body-copy"
                  />
                </Column>
              </Cell>
              {staplesLine ? (
                <>
                  <Cell id="bug-staples" revealAt={staplesAt} ms={props.ms}>
                    <Column gap={6}>
                      <FitText
                        scene="bug-patch"
                        text="Staples, 1994"
                        maxWidth={790}
                        maxHeight={44}
                        size={30}
                        family="sans"
                        weight={700}
                        lineHeight={1.2}
                        className="card-heading red"
                      />
                      <FitText
                        scene="bug-patch"
                        text="Civilian AR-15: semiautomatic, unless modified."
                        maxWidth={790}
                        maxHeight={84}
                        size={28}
                        family="sans"
                        weight={400}
                        lineHeight={1.32}
                        maxLines={2}
                        className="body-copy"
                      />
                    </Column>
                  </Cell>
                  <Cell id="bug-staples-lawful" revealAt={lawfulAt} ms={props.ms}>
                    <FitText
                      scene="bug-patch"
                      text="“widely accepted as lawful possessions”"
                      maxWidth={790}
                      maxHeight={84}
                      size={28}
                      family="sans"
                      weight={400}
                      lineHeight={1.32}
                      maxLines={2}
                      className="body-copy"
                    />
                  </Cell>
                </>
              ) : (
              <Cell id="bug-heller" revealAt={hellerAt} ms={props.ms}>
                  <Column gap={6}>
                    <FitText
                      scene="bug-patch"
                      text="Heller, 2008"
                      maxWidth={790}
                      maxHeight={44}
                      size={30}
                      family="sans"
                      weight={700}
                      lineHeight={1.2}
                      className="card-heading red"
                    />
                    <FitText
                      scene="bug-patch"
                      text="Weapons most useful in military service may be banned (passing remark)."
                      maxWidth={790}
                      maxHeight={124}
                      size={28}
                      family="sans"
                      weight={400}
                      lineHeight={1.34}
                      maxLines={3}
                      className="body-copy"
                    />
                  </Column>
                </Cell>
              )}
            </Column>
            <Cell id="bug-assigned" revealAt={assignedAt} ms={props.ms}>
              <FitText
                scene="bug-patch"
                text="assigned to: the Supreme Court"
                maxWidth={790}
                maxHeight={42}
                size={28}
                family="mono"
                weight={400}
                lineHeight={1.25}
                className="assigned"
              />
            </Cell>
          </Column>
        </Window>

        {staplesLine && [
          {id: 'miller178', title: 'miller_307us174.pdf', from: millerAt, to: staplesAt},
          {id: 'staples603', title: 'staples_511us600.pdf', from: staplesAt, to: lawfulAt},
          {id: 'staples611_b', title: 'staples_511us600.pdf', from: lawfulAt, to: Infinity},
        ].filter((p) => props.ms >= p.from && props.ms < p.to).map((p) => {
          const page = rulings.find((r) => r.id === p.id)!;
          const [width, height] = page.page_size_px;
          const framed = frameRulingViewBox(width, height, page.highlights_page, page.crop_box_page);
          return (
            <Window key={p.id} slot="stack-front" title={p.title} enterAt={p.from} enterMode="snap" active>
              <Cell id={'bug-page-' + p.id} grow align="center" justify="center" className="ruling-focus-page">
                <RulingPage src={publicAsset(page.page_image)} alt={p.title + ', official U.S. Reports page'} pageWidth={width} pageHeight={height}
                  viewBox={framed.viewBox} scrollTag={`${p.id}:${framed.scrollTag}`} ms={props.ms}
                  bands={[{rects: page.highlights_page, at: p.from + 550, fill: 'rgba(232, 173, 66, 0.36)', staggerMs: 130, sweepMs: 240}]} />
              </Cell>
            </Window>
          );
        })}

        {!staplesLine && <Window slot="stack-front" title="patch.diff" enterAt={pStart} enterMode="snap" active={patchOpen}>
          <Column gap={20} grow justify="space-between">
            <Column gap={18}>
              <Cell id="patch-header">
                <FitText
                  scene="bug-patch"
                  text="@@ heller_627.spec @@"
                  maxWidth={796}
                  maxHeight={48}
                  size={28}
                  family="mono"
                  weight={600}
                  lineHeight={1.2}
                  className="diff-header"
                />
              </Cell>
              <Cell id="patch-remove" revealAt={removeAt} revealMode="wipe" ms={props.ms}>
                <FitText
                  scene="bug-patch"
                  text="− M-16 rifles and the like"
                  maxWidth={750}
                  maxHeight={74}
                  size={29}
                  family="mono"
                  weight={400}
                  lineHeight={1.3}
                  className="diff removed"
                />
              </Cell>
              <Cell id="patch-add" revealAt={addAt} revealMode="wipe" ms={props.ms}>
                <FitText
                  scene="bug-patch"
                  text="+ rifles that fire more than one shot per trigger pull"
                  maxWidth={750}
                  maxHeight={132}
                  size={28}
                  family="mono"
                  weight={400}
                  lineHeight={1.3}
                  className="diff added"
                />
              </Cell>
            </Column>
            <Cell id="patch-note" revealAt={noteAt} ms={props.ms}>
              <FitText
                scene="bug-patch"
                text="Proposed wording for judicial review."
                maxWidth={796}
                maxHeight={56}
                size={28}
                family="sans"
                weight={400}
                lineHeight={1.32}
                className="body-copy"
              />
            </Cell>
          </Column>
        </Window>}
      </WindowStack>
    </Desktop>
  );
}

export function sentenceLayout(words: string[], active: number, maxWidth: number, maxHeight = 500) {
  const usableWidth = Math.max(240, maxWidth - 28);
  const wrapWords = (size: number) => {
    const lines: {words: string[]; offset: number}[] = [];
    words.forEach((word, index) => {
      const last = lines[lines.length - 1];
      const candidate = last ? [...last.words, word].join(' ') : word;
      if (!last || measureLineWidth(candidate, size, 'sans', 600) + 22 > usableWidth) {
        lines.push({words: [word], offset: index});
      } else {
        last.words.push(word);
      }
    });
    return lines;
  };

  // Use the largest size that shows the whole sentence. Page only when it cannot fit at 40 px.
  const rowsAt = (size: number) => Math.max(1, Math.floor(maxHeight / (size * 1.28 + 8)));
  let size = 70;
  while (size > 40 && wrapWords(size).length > rowsAt(size)) size -= 2;

  const lines = wrapWords(size);
  const rows = rowsAt(size);
  const activeLine = Math.max(
    0,
    lines.findIndex((line) => active >= line.offset && active < line.offset + line.words.length),
  );
  const page = Math.floor(activeLine / rows);
  const visible = lines.slice(page * rows, page * rows + rows);
  return {size, lines: visible};
}

function SpokenTranscript({
  scene,
  spokenWidth,
  commandClass,
  spokenClass,
  layout,
  active,
}: {
  scene: string;
  spokenWidth: number;
  commandClass: string;
  spokenClass: string;
  layout: {size: number; lines: {words: string[]; offset: number}[]};
  active: number;
}) {
  return (
    <Column gap={24} grow>
      <Cell id="default-command">
        <FitText
          scene={scene}
          text="$ speak --follow-words"
          maxWidth={spokenWidth}
          maxHeight={42}
          size={28}
          family="mono"
          weight={600}
          lineHeight={1.2}
          className={commandClass}
        />
      </Cell>
      <Cell id="default-sentence" grow>
        <div className={spokenClass} style={{fontSize: layout.size, lineHeight: 1.28}}>
          {layout.lines.map((line) => (
            <div className="spoken-line" key={line.offset}>
              {line.words.map((token, index) => {
                const wordIdx = line.offset + index;
                const cls =
                  wordIdx === active ? 'spoken-active' : wordIdx < active ? 'spoken-done' : 'spoken-upcoming';
                return (
                  <React.Fragment key={index}>
                    <span className={cls}>{token}</span>
                    {index + 1 < line.words.length ? ' ' : ''}
                  </React.Fragment>
                );
              })}
            </div>
          ))}
        </div>
      </Cell>
    </Column>
  );
}

export function DefaultScene(props: SceneProps) {
  const text = props.interjection.text;
  if (text.startsWith('Chicago is one city') || text.startsWith("Let's put lead and poverty together")) {
    return <CrimeScene interjection={props.interjection} ms={props.ms} words={props.words} tokens={props.tokens} />;
  }
  const sentence = currentSentence(props.interjection.text, props.activeWord);
  const ruling = rulingAt(props.tokens, props.words, props.ms);
  const heard = sentence.words.slice(0, Math.max(0, props.activeWord - sentence.offset + 1)).join(' ');
  const dock = inferDock(ruling?.term ?? props.interjection.text.match(/BUG-\d+/i)?.[0] ?? '', props.interjection.text, sentence.words.join(' '), heard);
  const source = dock?.source ?? lineSourceAt(props.interjection.text, props.tokens, props.words, props.ms) ?? sourceById('docket');
  const pageFocus = Boolean(dock?.image);
  const spokenWidth = pageFocus ? 480 : 1024;
  const spokenMaxH = pageFocus ? 520 : 490;
  const screen = props.interjection.screen?.length === props.tokens.length ? props.interjection.screen : props.tokens;
  const spoken = screen.slice(sentence.offset, sentence.offset + sentence.words.length);
  // A joined number ("2026") stays lit while all of its spoken words play.
  const active = spoken.slice(0, props.activeWord - sentence.offset + 1).filter(Boolean).length - 1;
  const layout = sentenceLayout(spoken.filter(Boolean), active, spokenWidth, spokenMaxH);
  const workspace = workspaceForText(sentence.words.join(' '));
  const dockAt = ruling?.at ?? 0;
  const highlightAt = dockAt + 550;

  return (
    <Desktop
      workspace={workspace}
      status="Emmanuel · live"
      source={source}
      footerMeta={{
        eyebrow: 'LIVE TRANSCRIPT · NO. 25-238',
        title: dock
          ? pageFocus
            ? `${dock.term === 'Castle' ? 'Castle Rock' : dock.term} · U.S. Reports`
            : `${dock.term} · Precedent Dock`
          : 'Khaya v. Cook County',
        detail: dock?.subtitle ?? `Active workspace · ${workspace}`,
      }}
    >
      <WindowStack ms={props.ms}>
        {pageFocus && dock && (
          <Window slot="left-wide" title={dock.pdfTitle} enterAt={dockAt} enterMode="scan" active>
            <Cell id="ruling-focus-page" grow align="center" justify="center" className="ruling-focus-page">
              <RulingPage
                src={publicAsset(dock.image!)}
                alt={dock.term + ', official U.S. Reports page'}
                pageWidth={dock.width}
                pageHeight={dock.height}
                viewBox={dock.viewBox}
                scrollTag={dock.scrollTag}
                ms={props.ms}
                bands={[
                  {
                    rects: dock.highlights,
                    at: highlightAt,
                    fill: 'rgba(232, 173, 66, 0.36)',
                    staggerMs: 130,
                    sweepMs: 240,
                  },
                ]}
              />
            </Cell>
          </Window>
        )}
        {pageFocus && dock && (
          <Window slot="right-narrow" title="speak.log" enterAt={0} enterMode="snap">
            <SpokenTranscript
              scene="default-ruling-focus"
              spokenWidth={spokenWidth}
              commandClass="terminal-command ruling-focus-command"
              spokenClass="spoken-text ruling-focus-spoken"
              layout={layout}
              active={active}
            />
          </Window>
        )}
        {!pageFocus && (
          <Window slot="left-main" title="emmanuel@open-source-republic" enterAt={0} enterMode="snap" active>
            <SpokenTranscript
              scene="default"
              spokenWidth={spokenWidth}
              commandClass="terminal-command"
              spokenClass="spoken-text"
              layout={layout}
              active={active}
            />
          </Window>
        )}
        {!pageFocus && !dock && (
          <Window slot="right-dock" title="us_mainland.map" enterAt={0} enterMode="scan">
            <UsMap sentence={sentence.words.join(' ')} tokens={props.tokens} words={props.words} ms={props.ms} />
          </Window>
        )}
        {!pageFocus && dock && (
          <Window slot="right-dock" title="bug.dock" enterAt={dockAt} enterMode="scan">
            <Column gap={14} grow>
              <Cell id="dock-heading">
                <FitText
                  scene="default"
                  text={dock.term}
                  maxWidth={544}
                  maxHeight={56}
                  size={40}
                  family="sans"
                  weight={700}
                  lineHeight={1.2}
                  className="ruling-heading gold"
                />
              </Cell>
              <Cell id="dock-subtitle">
                <FitText
                  scene="default"
                  text={dock.subtitle}
                  maxWidth={544}
                  maxHeight={80}
                  size={28}
                  family="mono"
                  weight={400}
                  lineHeight={1.28}
                  className="dock-subtitle"
                />
              </Cell>
              <Cell id="dock-content">
                <FitText
                  scene="default"
                  text="Open issue in the precedent stack."
                  maxWidth={544}
                  maxHeight={96}
                  size={28}
                  family="sans"
                  weight={400}
                  lineHeight={1.32}
                  className="body-copy"
                />
              </Cell>
            </Column>
          </Window>
        )}
      </WindowStack>
    </Desktop>
  );
}

const RULING_NAMES = ['Heller', 'Miller', 'Bruen', 'Rahimi', 'McDonald', 'Caetano', 'Staples', 'Cargill', 'Marbury', 'DeShaney', 'Castle'];

/** The ruling he is talking about now. It opens with the sentence that names it. */
export function rulingAt(tokens: string[], words: [number, number][], ms: number) {
  let sentenceStart = 0;
  let namedInSentence = false;
  let sentence = 0;
  let namedAt = 0;
  let current: {term: string; at: number} | undefined;
  for (let i = 0; i < tokens.length; i += 1) {
    const term = RULING_NAMES.find((name) => new RegExp(`\\b${name}\\b`).test(tokens[i]));
    if (term) {
      const at = (words[namedInSentence ? i : sentenceStart]?.[0] ?? 0) * 1000;
      if (at > ms) break;
      if (current?.term !== term) current = {term, at};
      namedInSentence = true;
      namedAt = sentence;
    }
    if (/[.!?]["']?$/.test(tokens[i])) {
      sentenceStart = i + 1;
      namedInSentence = false;
      sentence += 1;
      // Close the page after the sentence that follows the last mention.
      if (current && sentence > namedAt + 1 && (words[i + 1]?.[0] ?? Infinity) * 1000 <= ms) current = undefined;
    }
  }
  return current;
}

const RULING_PDF_TITLE: Record<string, string> = {
  Heller: 'heller_554us570.pdf',
  Miller: 'miller_307us174.pdf',
  Staples: 'staples_511us600.pdf',
  McDonald: 'mcdonald_561us742.pdf',
  Caetano: 'caetano_577us411.pdf',
  Bruen: 'bruen_597us1.pdf',
  Rahimi: 'rahimi_602us680.pdf',
  Cargill: 'cargill_602us406.pdf',
  Marbury: 'marbury_5us137.pdf',
  DeShaney: 'deshaney_489us189.pdf',
  Castle: 'castle_rock_545us748.pdf',
};

/** left-wide body is ~1100×540 after chrome; keep opinion lines ≥26px on the 1920×1080 stage. */
const RULING_FOCUS_STAGE_W = 1100;
const RULING_FOCUS_STAGE_H = 540;
const RULING_FOCUS_MIN_LINE_PX = 26;

/** Frame the page image on the highlighted passage, with context, zoomed for legibility. */
export function frameRulingViewBox(
  pageW: number,
  pageH: number,
  highlights: number[][],
  cropBox?: number[],
): {viewBox: [number, number, number, number]; scrollTag: string} {
  const hls =
    highlights.length > 0
      ? highlights
      : cropBox
        ? [[cropBox[0], cropBox[1], cropBox[2], cropBox[3]]]
        : [[PAGE_VIEW.cropX, PAGE_VIEW.firstY, PAGE_VIEW.cropX + PAGE_VIEW.cropW, PAGE_VIEW.firstY + PAGE_VIEW.spanY]];

  let x0 = Math.max(0, Math.min(...hls.map((r) => r[0])) - 0.035);
  let x1 = Math.min(1, Math.max(...hls.map((r) => r[2])) + 0.035);
  if (x1 - x0 > 0.62) {
    // PAGE_VIEW was measured on a Heller page. Other scans have wider text, so never cut the passage itself.
    x0 = Math.max(x0, Math.min(PAGE_VIEW.cropX, Math.min(...hls.map((r) => r[0])) - 0.02));
    x1 = Math.min(x1, Math.max(PAGE_VIEW.cropX + PAGE_VIEW.cropW, Math.max(...hls.map((r) => r[2])) + 0.02));
  }

  let y0 = Math.max(0, Math.min(...hls.map((r) => r[1])) - 0.04);
  let y1 = Math.min(1, Math.max(...hls.map((r) => r[3])) + 0.05);

  const lineFrac = Math.max(0.008, hls[0][3] - hls[0][1]);
  const linePagePx = lineFrac * pageH;
  let vw = (x1 - x0) * pageW;
  let vh = (y1 - y0) * pageH;

  // Cap vertical span so a line stays ≥26px when height-limited.
  const maxVh = (linePagePx * RULING_FOCUS_STAGE_H) / RULING_FOCUS_MIN_LINE_PX;
  if (vh > maxVh) {
    const mid = (y0 + y1) / 2;
    const half = maxVh / (2 * pageH);
    y0 = Math.max(0, mid - half);
    y1 = Math.min(1, mid + half);
    if (y1 - y0 < maxVh / pageH - 1e-9) {
      if (y0 <= 1e-9) y1 = Math.min(1, maxVh / pageH);
      else if (y1 >= 1 - 1e-9) y0 = Math.max(0, 1 - maxVh / pageH);
    }
    vh = (y1 - y0) * pageH;
  }

  // Narrow the column if width-limited scale would shrink lines below 26px.
  const scaleW = RULING_FOCUS_STAGE_W / vw;
  if (linePagePx * scaleW < RULING_FOCUS_MIN_LINE_PX) {
    const needScale = RULING_FOCUS_MIN_LINE_PX / linePagePx;
    const maxVw = RULING_FOCUS_STAGE_W / needScale;
    const midX = (x0 + x1) / 2;
    const halfX = maxVw / (2 * pageW);
    x0 = Math.max(0, midX - halfX);
    x1 = Math.min(1, midX + halfX);
    vw = (x1 - x0) * pageW;
  }

  const viewBox: [number, number, number, number] = [x0 * pageW, y0 * pageH, vw, vh];
  return {viewBox, scrollTag: `${y0.toFixed(6)}:${((y1 - y0)).toFixed(6)}`};
}

function inferDock(text: string, spoken = '', sentenceText = '', heard = '') {
  const term = RULING_NAMES.find((name) =>
    new RegExp(`\\b${name}\\b`, 'i').test(text),
  );
  if (term) {
    const page =
      // He names the page, so show that page.
      (term === 'Heller' && /page five ninety-seven|page 597/i.test(sentenceText) ? rulings.find((row) => row.id === 'heller597') : undefined) ??
      (term === 'Heller' && /page five ninety-eight/i.test(spoken) ? rulings.find((row) => row.id === 'heller598') : undefined) ??
      // Batch 36: "all members of the political community" is 554 U.S. at 580.
      (term === 'Heller' && /members of the political community/i.test(sentenceText) ? rulings.find((row) => row.id === 'heller580people') : undefined) ??
      (term === 'Caetano' ? rulings.find((row) => row.id === caetanoPage(sentenceText, heard)) : undefined) ??
      // Cargill: the holding (Thomas, at 415), or Alito's concurrence (at 429) when the line names Alito or the concurrence.
      (term === 'Cargill' ? rulings.find((row) => row.id === (/concurrence|Alito/i.test(spoken) ? 'cargill429' : 'cargill415')) : undefined) ??
      // Dexter Taylor turn: "Bruen protects law-abiding, responsible citizens" shows that passage (597 U.S. at 26).
      (term === 'Bruen' && /protects law-abiding, responsible/i.test(sentenceText) ? rulings.find((row) => row.id === 'bruen26lawabiding') : undefined) ??
      // Batch 24: "Heller refused interest balancing" shows 554 U.S. at 634; "Bruen ended it" shows the means-end passage (597 U.S. at 17).
      (term === 'Heller' && /refused interest balancing/i.test(sentenceText) ? rulings.find((row) => row.id === 'heller634balancing') : undefined) ??
      (term === 'Bruen' && /Bruen ended it/i.test(sentenceText) ? rulings.find((row) => row.id === 'bruen17') : undefined) ??
      rulings.find((row) => row.id === inferSource(term)) ??
      rulings.find((row) => row.id.toLowerCase().startsWith(term.toLowerCase()));
    if (page?.page_image) {
      const source = sourceById(page.id);
      const width = page.page_size_px[0];
      const height = page.page_size_px[1];
      const highlights = page.highlights_page ?? [];
      const framed = frameRulingViewBox(width, height, highlights, page.crop_box_page);
      return {
        term,
        source,
        subtitle: source?.label ?? `${term} · official opinion`,
        image: page.page_image,
        pdfTitle: RULING_PDF_TITLE[term] ?? `${term.toLowerCase()}.pdf`,
        pageId: page.id,
        width,
        height,
        highlights,
        viewBox: framed.viewBox,
        scrollTag: `${page.id}:${framed.scrollTag}`,
      };
    }
  }
  const bug = text.match(/BUG-\d+/i)?.[0];
  return bug
    ? {
        term: bug,
        source: undefined,
        subtitle: 'Precedent stack issue',
        image: undefined as string | undefined,
        pdfTitle: 'bug.dock',
        pageId: undefined as string | undefined,
        width: 0,
        height: 0,
        highlights: [] as number[][],
        viewBox: [0, 0, 1, 1] as [number, number, number, number],
        scrollTag: 'bug',
      }
    : undefined;
}

/** Caetano has a per curiam and a two-justice concurrence. Show the page the sentence is about. */
export function caetanoPage(sentenceText: string, heard: string): string {
  // "Adopt Justice Alito's Caetano concurrence": the page is the concurrence from the first word.
  if (/Alito's (?:\S+ )?Caetano (?:concurrence|framework)/i.test(sentenceText)) return 'caetano417';
  if (/two-hundred-thousand|200,000/i.test(heard)) return 'caetano420c';
  // Time the page cut to the spoken cue inside the line (411 → 417).
  if (/concurrence|conjunctive/i.test(heard)) return 'caetano417';
  return 'caetano411';
}

function sourceOr(source: Source | undefined, id: string): Source {
  return source ?? sourceById(id)!;
}
