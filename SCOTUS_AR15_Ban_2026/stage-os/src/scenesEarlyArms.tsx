import React from 'react';
import {Cell, Column, Desktop, FitText, Window, WindowStack} from './primitives';
import {phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

const BASE = `${import.meta.env.BASE_URL}assets/photos/`;
// Images from Emmanuel's meme folder (Memes/2A/Facts), resized; the second has its Facebook header cropped off.
// Puckle's patent: London, 15 May 1718. The Second Amendment was ratified in 1791.
const IMAGES = [
  {id: 'puckle', file: 'puckle_1718.jpg', title: 'puckle_1718.jpg', w: 900, h: 900, alt: 'The Puckle gun, a tripod-mounted flintlock gun with a revolving cylinder, patented in 1718', caption: 'Puckle gun · patented 1718 · 73 years before 1791'},
  {id: 'repeaters', file: 'early_repeaters.jpg', title: 'early_repeaters.jpg', w: 900, h: 897, alt: 'Multi-shot and multi-barrel arms dated 1597 to 1780', caption: 'Multi-shot arms · 1597 to 1780'},
] as const;

/** Timed stills on the Colt-revolver line: from "Every major advance" until "The patch bounds". */
export function earlyArmsStart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): number | null {
  if (!interjection.text.startsWith('Gorsuch pressed Prelogar on the Colt revolver')) return null;
  const from = phraseAt(tokens, words, 'Every major advance');
  const to = phraseAt(tokens, words, 'The patch bounds');
  if (!Number.isFinite(from)) return null;
  return ms >= from && ms < to ? from : null;
}

export function EarlyArmsScene({ms, enterAt = 0}: Props & {enterAt?: number}) {
  return (
    <Desktop
      workspace="tape"
      status="before 1791"
      footerMeta={{eyebrow: 'MULTI-SHOT ARMS BEFORE 1791', title: 'Every advance looked unusual when it arrived', detail: 'Images: meme collection. The Puckle patent is dated 1718.'}}
    >
      <WindowStack ms={ms}>
        {IMAGES.map((img, i) => (
          <Window key={img.id} slot={i === 0 ? 'half-left' : 'half-right'} title={img.title} enterAt={enterAt + i * 700} enterMode="snap" active={i === 1 ? ms >= enterAt + 700 : ms < enterAt + 700}>
            <Column gap={12} grow>
              <Cell id={'early-' + img.id} grow align="center" justify="center" revealAt={enterAt + i * 700} ms={ms} fadeDuration={400}>
                <img className="photo-still" src={BASE + img.file} alt={img.alt} width={img.w} height={img.h} data-photo={img.id} />
              </Cell>
              <Cell id={'early-caption-' + img.id} revealAt={enterAt + i * 700 + 200} ms={ms} fadeDuration={400}>
                <FitText scene="early-arms" text={img.caption} maxWidth={760} maxHeight={44} size={30} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
            </Column>
          </Window>
        ))}
      </WindowStack>
    </Desktop>
  );
}
