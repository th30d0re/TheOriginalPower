import { useCallback, useEffect, useRef, useState } from 'react';
import { renderPayload, SlideFrame } from '../src/index';
import { galleryItems } from './samples';

const STAGE_W = 1920;
const STAGE_H = 1080;

export function App() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(0.45);
  const raf = useRef(0);
  const lastT = useRef(0);

  const item = galleryItems[active];

  const stopPlay = useCallback(() => {
    setPlaying(false);
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  useEffect(() => {
    const onResize = () => {
      const pad = 48;
      const sx = (window.innerWidth - pad) / STAGE_W;
      const sy = (window.innerHeight - 180) / STAGE_H;
      setScale(Math.min(1, sx, sy));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!playing) return;
    lastT.current = performance.now();
    const step = (t: number) => {
      const dt = (t - lastT.current) / 1000;
      lastT.current = t;
      setProgress((p) => {
        const next = p + dt * 0.35;
        if (next >= 1) {
          stopPlay();
          return 1;
        }
        return next;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, stopPlay]);

  return (
    <div style={{ background: '#081018', minHeight: '100vh', color: '#f1e6d2', fontFamily: 'IBM Plex Mono' }}>
      <header style={{ padding: '16px 24px', display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <strong style={{ fontFamily: 'Archivo', fontWeight: 700 }}>studio-kit gallery</strong>
        <select
          value={active}
          onChange={(e) => {
            stopPlay();
            setActive(Number(e.target.value));
            setProgress(1);
          }}
        >
          {galleryItems.map((g, i) => (
            <option key={g.id} value={i}>
              {g.label}
            </option>
          ))}
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          progress {progress.toFixed(2)}
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={progress}
            onChange={(e) => {
              stopPlay();
              setProgress(Number(e.target.value));
            }}
            style={{ width: 200 }}
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setProgress(0);
            setPlaying(true);
          }}
        >
          play
        </button>
        <button type="button" onClick={stopPlay}>
          stop
        </button>
      </header>
      <div
        data-testid="gallery-stage"
        style={{
          display: 'flex',
          justifyContent: 'center',
          padding: 24,
          overflow: 'auto',
        }}
      >
        <SlideFrame
          kind={item.payload.kind}
          title={item.label}
          cite="25-238 oral argument"
          refs={['SCOTUS', 'code-review']}
          scale={scale}
        >
          {renderPayload(item.payload, progress)}
        </SlideFrame>
      </div>
    </div>
  );
}