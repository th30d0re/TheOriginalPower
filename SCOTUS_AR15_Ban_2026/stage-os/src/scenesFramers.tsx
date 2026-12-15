import React from 'react';
import {sourceById} from './config';
import {fitText} from './fit';
import {WORKSPACE_H_QR, WORKSPACE_W} from './layout';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {phraseAt} from './scenesFeatures';
import {normalizeToken, textWords} from './timing';
import type {Interjection, Source, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

type FramerCard = {
  id: string;
  cue: string;
  speaker: string;
  role: string;
  document: string;
  date: string;
  quote: string;
  /** Phrase used to locate the quote in the narration for word lighting. */
  align: string;
  tag?: string;
  sourceId: string;
};

const CARDS: FramerCard[] = [
  {
    id: 'madison',
    cue: 'James Madison',
    speaker: 'James Madison',
    role: 'Federalist (supported ratification)',
    document: 'Federalist No. 46',
    date: '1788',
    quote: 'the advantage of being armed, which the Americans possess over the people of almost every other nation',
    align: 'the advantage of being armed',
    sourceId: 'fed46',
  },
  {
    id: 'mason',
    cue: 'George Mason',
    speaker: 'George Mason',
    role: 'Anti-Federalist (opposed ratification)',
    document: 'Virginia ratifying convention',
    date: 'June 14, 1788',
    quote:
      'the British Parliament was advised by an artful man, who was governor of Pennsylvania, to disarm the people; that it was the best and most effectual way to enslave them',
    align: 'the British Parliament was advised',
    tag: 'reporting advice given to Parliament',
    sourceId: 'mason_va_1788',
  },
  {
    id: 'henry',
    cue: 'Patrick Henry',
    speaker: 'Patrick Henry',
    role: 'Anti-Federalist',
    document: 'Virginia ratifying convention',
    date: 'June 14, 1788',
    quote: 'The great object is, that every man be armed. … Every one who is able may have a gun.',
    align: 'The great object is',
    sourceId: 'henry_va_1788',
  },
  {
    id: 'coxe',
    cue: 'Tench Coxe',
    speaker: 'Tench Coxe',
    role: 'Federalist writer',
    document: 'Federal Gazette',
    date: '1789',
    quote: 'the people are confirmed by the next article in their right to keep and bear their private arms',
    align: 'the people are confirmed by the next article',
    sourceId: 'coxe_1789',
  },
];

/** Window title (62) + window-body padding (14×2) — keeps FitText budgets inside the slot. */
const WINDOW_TITLE_H = 62;
const WINDOW_BODY_PAD_Y = 28;
const WINDOW_BODY_PAD_X = 56;
const GRID_GAP = 16;
const CARD_PAD_Y = 28;
const CARD_PAD_X = 32;
const HEAD_H = 72;
const TAG_H = 34;
/** Browser wrap is wider than the fit estimator — leave slack so the last line stays inside. */
const QUOTE_FIT_SLACK = 16;

/** Card content box for a 2×2 cell inside the full workspace window. */
function cardBox() {
  const bodyH = WORKSPACE_H_QR - WINDOW_TITLE_H - WINDOW_BODY_PAD_Y;
  const bodyW = WORKSPACE_W - WINDOW_BODY_PAD_X;
  const cardH = (bodyH - GRID_GAP) / 2;
  const cardW = (bodyW - GRID_GAP) / 2;
  return {
    width: Math.max(200, cardW - CARD_PAD_X - 24),
    height: cardH - CARD_PAD_Y,
    quoteH: cardH - CARD_PAD_Y - HEAD_H,
  };
}

/**
 * Copied from scenesSources2A SpokenLines: light each quote word as it is spoken.
 * HTML spans instead of SVG tspans so the cards stay in the Window/Cell layout.
 */
function SpokenQuote({
  quote,
  align,
  tokens,
  words,
  ms,
  size,
  lineHeight,
}: {
  quote: string;
  align: string;
  tokens: string[];
  words: WordInterval[];
  ms: number;
  size: number;
  lineHeight: number;
}) {
  const display = textWords(quote);
  const all = tokens.map(normalizeToken);
  const want = textWords(align).map(normalizeToken);
  const start = all.findIndex((_, k) => want.every((w, j) => all[k + j] === w));
  let narrated = 0;
  return (
    <p className="framer-quote" data-framer-quote="1" style={{fontSize: size, lineHeight}}>
      {display.map((word, i) => {
        // Ellipsis has no narration twin — keep it as said cream.
        if (word === '…' || word === '...') {
          return (
            <span key={i} className="framer-word said">
              {(i ? ' ' : '') + word}
            </span>
          );
        }
        const nk = start < 0 ? -1 : start + narrated;
        narrated += 1;
        const t0 = nk >= 0 ? (words[nk]?.[0] ?? Infinity) * 1000 : Infinity;
        const t1 = nk >= 0 ? (words[nk]?.[1] ?? 0) * 1000 : 0;
        const live = ms >= t0 && ms <= Math.max(t1, t0 + 250);
        const said = ms >= t0;
        const cls = live ? 'live' : said ? 'said' : 'wait';
        return (
          <span key={i} className={`framer-word ${cls}`}>
            {(i ? ' ' : '') + word}
          </span>
        );
      })}
    </p>
  );
}

function FramerCardView({
  card,
  ms,
  tokens,
  words,
  open,
  active,
}: {
  card: FramerCard;
  ms: number;
  tokens: string[];
  words: WordInterval[];
  open: boolean;
  active: boolean;
}) {
  const state = !open ? 'empty' : active ? 'active' : 'dim';
  const box = cardBox();
  const quoteBudget = Math.max(72, box.quoteH - (card.tag ? TAG_H : 0) - QUOTE_FIT_SLACK);
  const quoteLineHeight = 1.2;
  // Active card gets the largest target size; dim cards stay readable at ≥26px.
  const quoteSize = open
    ? fitText({
        scene: 'framers-quotes',
        text: card.quote,
        maxWidth: box.width,
        maxHeight: quoteBudget,
        size: active ? 38 : 30,
        minSize: 26,
        family: 'sans',
        weight: 400,
        lineHeight: quoteLineHeight,
      }).size
    : 26;

  return (
    <div className={`framer-card ${state}`} data-framer={card.id} data-framer-state={state}>
      <div className="framer-card-head">
        <FitText
          scene="framers-quotes"
          text={card.speaker}
          maxWidth={box.width + 24}
          maxHeight={32}
          size={active ? 32 : 28}
          minSize={28}
          family="sans"
          weight={700}
          lineHeight={1.05}
          maxLines={1}
          className={active ? 'ruling-heading gold' : 'ruling-heading'}
        />
        <div className="framer-meta">{`${card.document} · ${card.date}`}</div>
        {open && <div className="framer-role">{card.role}</div>}
      </div>
      {open && (
        <div className="framer-card-body">
          {card.tag && <div className="framer-tag">{card.tag}</div>}
          <SpokenQuote
            quote={card.quote}
            align={card.align}
            tokens={tokens}
            words={words}
            ms={ms}
            size={quoteSize}
            lineHeight={quoteLineHeight}
          />
        </div>
      )}
    </div>
  );
}

export function FramersQuotesScene({ms, words, tokens}: Props) {
  const opens = CARDS.map((card) => {
    const at = phraseAt(tokens, words, card.cue);
    return Number.isFinite(at) ? at : Infinity;
  });
  const activeIndex = (() => {
    let idx = -1;
    for (let i = 0; i < opens.length; i += 1) {
      if (ms >= opens[i]) idx = i;
    }
    return idx;
  })();
  const activeSource: Source | undefined =
    activeIndex >= 0 ? sourceById(CARDS[activeIndex].sourceId) : sourceById(CARDS[0].sourceId);

  return (
    <Desktop
      workspace="proofs"
      status="founding · 1788–1789"
      source={activeSource}
      footerMeta={{
        eyebrow: 'FOUNDING · RATIFICATION',
        title: activeIndex >= 0 ? CARDS[activeIndex].speaker : 'Founding voices on arms',
        detail:
          activeIndex >= 0
            ? `${CARDS[activeIndex].document} · ${CARDS[activeIndex].date}`
            : 'Federalist and Anti-Federalist lines, 1788–1789.',
      }}
    >
      {/* enterAt negative: Kit BootIn returns null at progress 0; pre-complete the boot so the
          window and empty slots are on screen at line start (0 ms). */}
      <WindowStack ms={ms}>
        <Window slot="full" title="framers.quotes" enterAt={-600} enterMode="snap" active>
          <Column gap={GRID_GAP} grow rows="1fr 1fr">
            <Row columns="1fr 1fr" gap={GRID_GAP} grow>
              <Cell id="framer-madison" grow>
                <FramerCardView
                  card={CARDS[0]}
                  ms={ms}
                  tokens={tokens}
                  words={words}
                  open={ms >= opens[0]}
                  active={activeIndex === 0}
                />
              </Cell>
              <Cell id="framer-mason" grow>
                <FramerCardView
                  card={CARDS[1]}
                  ms={ms}
                  tokens={tokens}
                  words={words}
                  open={ms >= opens[1]}
                  active={activeIndex === 1}
                />
              </Cell>
            </Row>
            <Row columns="1fr 1fr" gap={GRID_GAP} grow>
              <Cell id="framer-henry" grow>
                <FramerCardView
                  card={CARDS[2]}
                  ms={ms}
                  tokens={tokens}
                  words={words}
                  open={ms >= opens[2]}
                  active={activeIndex === 2}
                />
              </Cell>
              <Cell id="framer-coxe" grow>
                <FramerCardView
                  card={CARDS[3]}
                  ms={ms}
                  tokens={tokens}
                  words={words}
                  open={ms >= opens[3]}
                  active={activeIndex === 3}
                />
              </Cell>
            </Row>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

/** Unused import guard for Props.interjection typing at call sites. */
export type FramersQuotesProps = Props;
