import React, {useEffect, useRef, useState} from 'react';
import {CompactBorder} from '@kit/primitives/CompactBorder';
import {STAGE_HEIGHT, STAGE_WIDTH, computeStageScale} from './stageScale';

type Props = {
  kind: string;
  accent: string;
  visual?: React.ReactNode;
  children: React.ReactNode;
};

export function StageViewport({kind, accent, visual, children}: Props) {
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const update = () => setScale(computeStageScale(el.clientWidth, el.clientHeight));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Long speeches: show whole lines only and keep the spoken word in the upper half.
  useEffect(() => {
    const q = fitRef.current?.querySelector<HTMLElement>('.quote');
    if (!q) return;
    const lh = parseFloat(getComputedStyle(q).lineHeight);
    q.style.maxHeight = '';
    if (!lh || q.scrollHeight <= q.clientHeight + 2) {
      q.scrollTop = 0;
      return;
    }
    const lines = Math.floor(q.clientHeight / lh);
    q.style.maxHeight = `${lines * lh}px`;
    const word = q.querySelector<HTMLElement>('.word-active');
    if (!word) return;
    const k = q.getBoundingClientRect().height / q.offsetHeight || 1;
    const y = (word.getBoundingClientRect().top - q.getBoundingClientRect().top) / k + q.scrollTop;
    q.scrollTop = Math.max(0, Math.floor(y / lh) - Math.floor(lines * 0.4)) * lh;
  });

  const width = STAGE_WIDTH * scale;
  const height = STAGE_HEIGHT * scale;

  return (
    <div className="stage-fit" ref={fitRef}>
      <div
        className={`stage ${kind}`}
        style={
          {
            width,
            height,
            '--accent': accent,
          } as React.CSSProperties
        }
      >
        <div
          className="stage-canvas"
          style={{transform: `scale(${scale})`}}
        >
          <CompactBorder />
          <div className="stage-safe">{children}</div>
          {visual}
        </div>
      </div>
    </div>
  );
}