import React from 'react';
import {Cell, Column, Desktop, FitText, RulingPage, Window, WindowStack} from './primitives';
import {sourceById} from './config';
import {phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

const HOLD_MS = 9000;
const PHOTO_SRC = `${import.meta.env.BASE_URL}assets/photos/scotus_police_scar.webp`;
const CAPTION_TITLE = 'U.S. Supreme Court Police, outside the Court';
const CAPTION_BODY =
  'FN SCAR-pattern rifle: pistol grip, folding stock, flash hider, detachable magazine — the features feature-based bans list.';
const CREDIT = 'Photo: UPI';

/**
 * Timed still on the common-use / sidearms line. Opens at "Court marshals",
 * holds ~9 s, then StageOS falls back to the line's ordinary scene.
 */
export function policeScarStart(
  interjection: Interjection,
  tokens: string[],
  words: WordInterval[],
  ms: number,
): number | null {
  if (!interjection.text.startsWith('We keep running into the common-use bug from Roberts')) return null;
  const from = phraseAt(tokens, words, 'Court marshals');
  if (!Number.isFinite(from)) return null;
  return ms >= from && ms < from + HOLD_MS ? from : null;
}

export function PoliceScarScene({ms, enterAt = 0}: Props & {enterAt?: number}) {
  return (
    <Desktop
      workspace="tape"
      status="Photo: UPI"
      footerMeta={{
        eyebrow: 'STILL · UPI',
        title: CAPTION_TITLE,
        detail: 'Court police with an FN SCAR-pattern rifle outside the Supreme Court.',
      }}
    >
      <WindowStack ms={ms}>
        <Window slot="half-left" title="scotus_police.jpg" enterAt={enterAt} enterMode="snap" active>
          <Cell id="scar-photo" grow align="center" justify="center" revealAt={enterAt} ms={ms} fadeDuration={400}>
            <img
              className="photo-still"
              src={PHOTO_SRC}
              alt="U.S. Supreme Court Police outside the Court with an FN SCAR-pattern rifle"
              width={650}
              height={895}
              data-photo="scotus-police-scar"
            />
          </Cell>
        </Window>
        <Window slot="half-right" title="caption.txt" enterAt={enterAt} enterMode="snap" active>
          <Column gap={22} grow justify="center">
            <Cell id="scar-caption-title" revealAt={enterAt} ms={ms} fadeDuration={400}>
              <FitText
                scene="police-scar"
                text={CAPTION_TITLE}
                maxWidth={780}
                maxHeight={120}
                size={36}
                family="sans"
                weight={700}
                lineHeight={1.2}
                className="ruling-heading gold"
              />
            </Cell>
            <Cell id="scar-caption-body" revealAt={enterAt + 120} ms={ms} fadeDuration={400} grow>
              <FitText
                scene="police-scar"
                text={CAPTION_BODY}
                maxWidth={780}
                maxHeight={320}
                size={30}
                family="sans"
                weight={400}
                lineHeight={1.35}
                className="body-copy"
              />
            </Cell>
            <Cell id="scar-credit" revealAt={enterAt + 200} ms={ms} fadeDuration={400}>
              <FitText
                scene="police-scar"
                text={CREDIT}
                maxWidth={780}
                maxHeight={40}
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

const TAYLOR_SRC = `${import.meta.env.BASE_URL}assets/photos/dexter_taylor.webp`;
const TAYLOR_TITLE = 'Dexter Taylor';
const TAYLOR_BODY =
  'Software engineer, Bushwick, Brooklyn. Built eight rifles and five pistols at home. Nobody was hurt. Sentenced to ten years in state prison in 2024; appealing.';
const TAYLOR_CREDIT = 'Photo: GiveSendGo · with permission';

/** Opens at "Dexter Taylor shows" on the first Taylor line and holds ~9 s. */
export function taylorPhotoStart(
  interjection: Interjection,
  tokens: string[],
  words: WordInterval[],
  ms: number,
): number | null {
  if (!interjection.text.startsWith('Dexter Taylor shows where a possession-only rule leads')) return null;
  const from = phraseAt(tokens, words, 'Dexter Taylor shows');
  if (!Number.isFinite(from)) return null;
  return ms >= from && ms < from + HOLD_MS ? from : null;
}

export function TaylorPhotoScene({ms, enterAt = 0}: Props & {enterAt?: number}) {
  return (
    <Desktop
      workspace="tape"
      status={TAYLOR_CREDIT}
      footerMeta={{eyebrow: 'STILL', title: TAYLOR_TITLE, detail: 'Convicted of possession. No victim.'}}
    >
      <WindowStack ms={ms}>
        <Window slot="half-left" title="dexter_taylor.jpg" enterAt={enterAt} enterMode="snap" active>
          <Cell id="taylor-photo" grow align="center" justify="center" revealAt={enterAt} ms={ms} fadeDuration={400}>
            <img className="photo-still" src={TAYLOR_SRC} alt="Dexter Taylor" width={820} height={461} data-photo="dexter-taylor" />
          </Cell>
        </Window>
        <Window slot="half-right" title="caption.txt" enterAt={enterAt} enterMode="snap" active>
          <Column gap={22} grow justify="center">
            <Cell id="taylor-caption-title" revealAt={enterAt} ms={ms} fadeDuration={400}>
              <FitText scene="taylor-photo" text={TAYLOR_TITLE} maxWidth={780} maxHeight={120} size={44} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            <Cell id="taylor-caption-body" revealAt={enterAt + 120} ms={ms} fadeDuration={400} grow>
              <FitText scene="taylor-photo" text={TAYLOR_BODY} maxWidth={780} maxHeight={320} size={30} family="sans" weight={400} lineHeight={1.35} className="body-copy" />
            </Cell>
            <Cell id="taylor-credit" revealAt={enterAt + 200} ms={ms} fadeDuration={400}>
              <FitText scene="taylor-photo" text={TAYLOR_CREDIT} maxWidth={780} maxHeight={40} size={28} family="mono" weight={400} lineHeight={1.2} className="dock-subtitle" />
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

// Top half of the Dunlap broadside, 2969 x 1800 px. National Archives 301682, public domain.
const DECLARATION_SRC = `${import.meta.env.BASE_URL}assets/photos/declaration_dunlap.webp`;
const DECLARATION_W = 2969;
const DECLARATION_H = 1800;
const DECLARATION_VIEW: [number, number, number, number] = [300, 880, 2380, 760];
const DECLARATION_CREDIT = 'Dunlap broadside, July 4, 1776 · National Archives';
const box = (x1: number, y1: number, x2: number, y2: number) => [
  x1 / DECLARATION_W,
  y1 / DECLARATION_H,
  x2 / DECLARATION_W,
  y2 / DECLARATION_H,
];
/** "when a long Train of Abuses and Usurpations, pursu-" / "ing invariably ... such Government," */
const DECLARATION_LINE_1 = box(1864, 1216, 2652, 1252);
const DECLARATION_LINE_2 = box(332, 1252, 2652, 1289);

/** The page he quotes from. Opens when he names it and stays until the quote ends. */
export function declarationStart(
  interjection: Interjection,
  tokens: string[],
  words: WordInterval[],
  ms: number,
): number | null {
  if (!interjection.text.startsWith('We keep running into the common-use bug from Roberts')) return null;
  const from = phraseAt(tokens, words, 'The Declaration of Independence sets');
  const to = phraseAt(tokens, words, 'If these rifles are rarely fired');
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
  return ms >= from && ms < to ? from : null;
}

export function DeclarationScene({ms, words, tokens, enterAt = 0}: Props & {enterAt?: number}) {
  const first = phraseAt(tokens, words, 'when a long train');
  const second = phraseAt(tokens, words, 'invariably the same');
  const end = phraseAt(tokens, words, 'If these rifles are rarely fired');
  return (
    <Desktop
      workspace="tape"
      status="National Archives"
      source={sourceById('declaration')}
      footerMeta={{
        eyebrow: 'DOCUMENT · 1776',
        title: 'The Declaration of Independence',
        detail: DECLARATION_CREDIT,
      }}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title="declaration_1776.jpg" enterAt={enterAt} enterMode="snap" active>
          <Cell id="declaration-page" grow align="center" justify="center" revealAt={enterAt} ms={ms} fadeDuration={400}>
            <RulingPage
              src={DECLARATION_SRC}
              alt="Dunlap broadside of the Declaration of Independence, National Archives"
              pageWidth={DECLARATION_W}
              pageHeight={DECLARATION_H}
              viewBox={DECLARATION_VIEW}
              ms={ms}
              bands={[
                {rects: [DECLARATION_LINE_1], at: first, fill: 'rgba(232, 173, 66, 0.42)', sweepMs: second - first},
                {rects: [DECLARATION_LINE_2], at: second, fill: 'rgba(232, 173, 66, 0.42)', sweepMs: end - second},
              ]}
            />
          </Cell>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
