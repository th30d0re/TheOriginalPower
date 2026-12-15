import React from 'react';
import {Cell, Column, Desktop, FitText, Window, WindowStack} from './primitives';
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
