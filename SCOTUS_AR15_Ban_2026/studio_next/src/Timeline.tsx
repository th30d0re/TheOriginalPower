import {useEffect, useRef, useState} from 'react';
import {clock, type Project, type Turn} from './model';
import {speakers} from './speakers';
import {type EditTimeline, supercutCutLines, type EditSegment} from './edit';

type Props = {
  turns: Turn[];
  peaks: number[];
  ixPeaks?: Record<string, number[]>;
  project: Project;
  editTime: number;
  timeline: EditTimeline | null;
  hearingDuration: number;
  seek: (editT: number) => void;
};

export function Timeline({turns, peaks, ixPeaks, project, editTime, timeline, hearingDuration, seek}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState(0);
  const [follow, setFollow] = useState(true);
  const [hover, setHover] = useState('');
  const duration = timeline?.duration ?? hearingDuration;
  const span = duration / zoom;
  const start = follow ? Math.max(0, Math.min(duration - span, editTime - span * 0.35)) : Math.min(offset, duration - span);
  const cuts = timeline?.mode === 'supercut' && timeline ? supercutCutLines(timeline.segments) : [];

  useEffect(() => {
    const el = canvas.current!;
    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = devicePixelRatio;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      const c = el.getContext('2d')!;
      c.scale(dpr, dpr);
      c.clearRect(0, 0, w, h);
      const pxT = span / w;
      const s0 = Math.round(start / pxT) * pxT;
      const x = (t: number) => (t - s0) / pxT;
      const level = (list: number[], from: number, to: number) => {
        const part = list.slice(Math.max(0, Math.floor(from)), Math.max(Math.floor(from) + 1, Math.ceil(to)));
        if (!part.length) return 0;
        // Up close a bar shows the loudest moment. Far out it shows the average, or the bars fill in solid.
        const mean = part.reduce((sum, v) => sum + v, 0) / part.length;
        const near = Math.min(1, 3 / part.length);
        return Math.max(...part) * near + mean * (1 - near);
      };
      const bar = (px: number, peak: number) => c.fillRect(px, 80 - peak * 36, 1, Math.max(1, peak * 72));
      for (let i = 0; i <= 10; i++) {
        const xx = (w * i) / 10;
        c.fillStyle = '#a8977c';
        c.font = '11px '+getComputedStyle(document.documentElement).getPropertyValue('--font-mono');
        c.fillText(clock(start + (span * i) / 10), Math.min(xx, w - 60), 14);
        c.fillStyle = '#e8c99b16';
        c.fillRect(xx, 20, 1, h - 20);
      }
      if (timeline) {
        for (const seg of timeline.segments) {
          if (seg.end < start || seg.start > start + span) continue;
          if (seg.kind === 'hearing') {
            const x0 = x(seg.start);
            const x1 = x(seg.end);
            for (const t of turns) {
              if (t.end * (seg.end - seg.start) / (seg.out - seg.in) < seg.in || t.start > seg.out) continue;
              const map = (ht: number) => seg.start + ((ht - seg.in) / (seg.out - seg.in)) * (seg.end - seg.start);
              if (t.end < seg.in || t.start > seg.out) continue;
              const a = Math.max(seg.start, map(Math.max(t.start, seg.in)));
              const b = Math.min(seg.end, map(Math.min(t.end, seg.out)));
              c.fillStyle = speakers[t.speaker]?.color ?? '#e8c99b';
              c.fillRect(x(a), 24, Math.max(1, x(b) - x(a)), 12);
            }
            c.fillStyle = '#8a6a45';
            // Each pixel is one fixed slice of time, so the bars stay still while the view scrolls.
            for (let px = 0; px < w; px++) {
              const t0 = s0 + px * pxT;
              if (t0 < seg.start || t0 >= seg.end) continue;
              const h0 = seg.in + ((t0 - seg.start) / (seg.end - seg.start)) * (seg.out - seg.in);
              bar(px, level(peaks, h0 / 0.05, (h0 + pxT) / 0.05));
            }
          } else {
            const x0 = x(seg.start);
            const x1 = x(seg.end);
            const bw = Math.max(2, x1 - x0);
            const pk = ixPeaks?.[seg.item.id];
            c.fillStyle = '#8a6a45';
            for (let px = Math.max(0, Math.ceil(x0)); pk && px < Math.min(w, x1); px++) {
              const f = ((s0 + px * pxT - seg.start) / (seg.end - seg.start)) * pk.length;
              bar(px, level(pk, f, f + (pxT / (seg.end - seg.start)) * pk.length));
            }
            c.fillStyle = speakers.emmanuel_theodore?.color ?? '#f1e6d2';
            c.fillRect(x0, 124, bw, 12);
          }
        }
        for (const cut of cuts) {
          if (cut < start || cut > start + span) continue;
          c.fillStyle = '#e0525288';
          c.fillRect(x(cut), 20, 1, h - 28);
        }
      }
      for (const s of project.slides) {
        const ht = s.in;
        if (!timeline) continue;
        let editIn = ht;
        for (const seg of timeline.segments) {
          if (seg.kind === 'hearing' && ht >= seg.in && ht <= seg.out) {
            editIn = seg.start + ((ht - seg.in) / (seg.out - seg.in)) * (seg.end - seg.start);
            break;
          }
        }
        c.strokeStyle = '#4fc3e8';
        c.beginPath();
        c.moveTo(x(editIn), 144);
        c.lineTo(x(editIn), 138);
        c.stroke();
      }
      c.fillStyle = '#f1e6d2';
      c.fillRect(x(editTime), 20, 1, h - 20);
      c.beginPath();
      c.moveTo(x(editTime) - 5, 20);
      c.lineTo(x(editTime) + 5, 20);
      c.lineTo(x(editTime), 26);
      c.fill();
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [turns, peaks, ixPeaks, project, editTime, start, span, timeline, cuts]);

  const scrub = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = start + ((e.clientX - r.left) / r.width) * span;
    // The first few pixels cover almost a minute, so they mean the very start.
    seek(start <= 0 && e.clientX - r.left < 8 ? 0 : Math.max(0, Math.min(duration, t)));
  };

  return (
    <section className="timeline">
      <div className="timeline-label">
        <span>EDIT TIMELINE · {timeline?.mode ?? 'full'}</span>
        <span className="timeline-hover">{hover}</span>
        <div>
          <button onClick={() => setZoom(Math.max(1, zoom / 2))}>−</button>
          <span>{zoom}×</span>
          <button onClick={() => setZoom(Math.min(128, zoom * 2))}>+</button>
          <button aria-pressed={follow} onClick={() => { setOffset(start); setFollow(!follow); }}>
            Follow {follow ? 'on' : 'off'}
          </button>
        </div>
      </div>
      <canvas
        ref={canvas}
        aria-label="Edit timeline"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); scrub(e); }}
        onPointerMove={(e) => {
          if (e.buttons === 1) scrub(e);
          const r = e.currentTarget.getBoundingClientRect();
          const t = start + ((e.clientX - r.left) / r.width) * span;
          const seg = timeline?.segments.find((s) => t >= s.start && t < s.end);
          if (seg?.kind === 'me') setHover(seg.item.text.slice(0, 60) + '…');
          else setHover(clock(t));
        }}
        onPointerLeave={() => setHover('')}
      />
    </section>
  );
}