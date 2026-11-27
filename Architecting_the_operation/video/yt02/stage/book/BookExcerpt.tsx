import React from 'react';
import {color, cubicInOut, cubicOut, progress, useStageMs} from '@stage';
import {Img, staticFile} from 'remotion';

// A typeset passage of The Original Power, cropped from Paper/The_Original_Power.pdf by
// tools/book_excerpt.py (artifacts/book/<id>.png, copied to public/stage/YT02v2_ov/book/).
// Author rule (2026-11-26 review): when the narration quotes or states the book, show the book.
//
// The excerpt enters large at `at` so the passage is readable while it is spoken, then, when
// `dockAt` is given, shrinks into `dock` and stays as the scene's citation. Width drives the
// layout; height follows the crop's aspect ratio (`aspect` = width / height of the PNG).
// `dim` darkens the scene inside the border while the card is up (and while it is large, when it
// docks), for scenes where the card has to sit over existing content. Place the element last in the
// scene so it draws on top.

type Slot = {x: number; y: number; w: number};

export type BookExcerptProps = {
  id: string;
  aspect: number;
  cite: string;
  at: number;
  box: Slot;
  dockAt?: number;
  dock?: Slot;
  outAt?: number;
  dim?: boolean;
};

const PAPER = '#F3EEE4';

export function BookExcerpt({id, aspect, cite, at, box, dockAt, dock, outAt, dim = false}: BookExcerptProps) {
  const ms = useStageMs();
  if (ms < at || (outAt !== undefined && ms >= outAt + 400)) return null;
  const enter = cubicOut(progress(ms, at, at + 520));
  const move = dockAt !== undefined && dock ? cubicInOut(progress(ms, dockAt, dockAt + 700)) : 0;
  const leave = outAt !== undefined ? 1 - progress(ms, outAt, outAt + 400) : 1;
  const target = dock ?? box;
  const lerp = (a: number, b: number) => a + (b - a) * move;
  const x = lerp(box.x, target.x), y = lerp(box.y, target.y), w = lerp(box.w, target.w);
  // Card height = crop height at this width (aspect) + padding + cite line; data-box feeds the layout checks.
  const imgH = w / aspect;
  const citeSize = lerp(22, 16);
  const pad = lerp(26, 14);
  const card = <div data-book-excerpt={id} data-box={`${Math.round(x)} ${Math.round(y)} ${Math.round(w)} ${Math.round(imgH + pad * 2 + citeSize * 1.9)}`}
    style={{position: 'absolute', left: x, top: y + 18 * (1 - enter), width: w, opacity: enter * leave}}>
    <div style={{font: `600 ${citeSize}px "IBM Plex Mono"`, letterSpacing: 1.2, color: color('color/fill/gold'), marginBottom: citeSize * 0.5, whiteSpace: 'nowrap'}}>
      {cite}
    </div>
    <div style={{position: 'relative', background: PAPER, padding: pad, boxSizing: 'border-box', borderLeft: `${lerp(6, 4)}px solid ${color('color/fill/gold')}`,
      boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
      <Img src={staticFile(`stage/YT02v2_ov/book/${id}.png`)} style={{display: 'block', width: '100%', height: 'auto'}}/>
    </div>
  </div>;
  if (!dim) return card;
  return <>
    <div data-book-excerpt-dim={id} style={{position: 'absolute', left: 40, top: 40, right: 40, bottom: 40, background: color('color/bg/field'), opacity: 0.88 * enter * leave * (1 - move)}}/>
    {card}
  </>;
}
