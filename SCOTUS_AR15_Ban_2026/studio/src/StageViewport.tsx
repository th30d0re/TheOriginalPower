import React, {useEffect, useRef, useState} from 'react';
import {CompactBorder} from '@kit/primitives/CompactBorder';
import {STAGE_HEIGHT, STAGE_WIDTH, computeStageScale} from './stageScale';

type Props = {
  kind: string;
  accent: string;
  children: React.ReactNode;
};

export function StageViewport({kind, accent, children}: Props) {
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
        </div>
      </div>
    </div>
  );
}