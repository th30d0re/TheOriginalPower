import React, {useId, useMemo} from 'react';
import {perceptualVoiceEnergy} from './audioLevel';
import type {WordInterval} from './types';
import './VoiceRing.css';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tau = Math.PI * 2;

export type VoiceRingTheme = 'emmanuel' | 'prelogar';

export type VoiceRingProps = {
  ms: number;
  /** Peak envelope (50 ms buckets unless `bucketMs` overrides). */
  levels?: number[];
  bucketMs?: number;
  /** Offset into `levels` (hearing clock). */
  offsetMs?: number;
  words?: WordInterval[];
  size?: number;
  theme?: VoiceRingTheme;
  /** Timestamp (in same clock as `ms`) when this ring pauses and freezes smoothly. */
  pauseAtMs?: number;
  paused?: boolean;
  /** 0–1: ring winding down after pause (if pauseAtMs is not supplied). */
  windDown?: number;
  /** 0–1: ring waking when speaker starts. */
  wake?: number;
  portraitSrc?: string;
  initials?: string;
  showPausedBadge?: boolean;
};

type Palette = {
  primary: string;
  secondary: string;
  tertiary: string;
  glowInner: string;
  glowMid: string;
  sparkA: string;
  sparkB: string;
  ringRim: string;
  frozenPrimary: string;
  frozenSecondary: string;
  frozenGlow: string;
};

const PALETTES: Record<VoiceRingTheme, Palette> = {
  emmanuel: {
    primary: '#4de2ff',
    secondary: '#f2ba54',
    tertiary: '#2889ff',
    glowInner: '#4de2ff',
    glowMid: '#f2ba54',
    sparkA: '#ffe291',
    sparkB: '#7ef1ff',
    ringRim: '#f2ba54',
    frozenPrimary: '#6d879b',
    frozenSecondary: '#8695a3',
    frozenGlow: '#526b7f',
  },
  prelogar: {
    primary: '#ff6b82',
    secondary: '#ffa463',
    tertiary: '#c94173',
    glowInner: '#ff6b82',
    glowMid: '#ffa463',
    sparkA: '#ffd29d',
    sparkB: '#ff96a8',
    ringRim: '#ff8a9b',
    frozenPrimary: '#8a7a88',
    frozenSecondary: '#736c7a',
    frozenGlow: '#615666',
  },
};

function seededHash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Convert a closed loop of (x, y) points into a C1-smooth Catmull-Rom cubic Bezier SVG path. */
function closedLiquidPath(pts: [number, number][]): string {
  const n = pts.length;
  if (n < 3) return '';
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + ' Z';
}

function buildLiquidRing(opts: {
  center: number;
  count: number;
  baseR: number;
  ampR: number;
  rot: number;
  tSec: number;
  harmonics: [number, number, number][]; // [freq, weight, phaseSpeed]
  seedOffset: number;
}): {path: string; radii: number[]} {
  const {center, count, baseR, ampR, rot, tSec, harmonics, seedOffset} = opts;
  const pts: [number, number][] = [];
  const radii: number[] = [];
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * tau;
    let disp = 0;
    for (let h = 0; h < harmonics.length; h++) {
      const [m, w, speed] = harmonics[h];
      disp += w * Math.sin(m * (theta - rot) + tSec * speed + seedOffset + h * 1.37);
    }
    const r = Math.max(baseR * 0.72, baseR + ampR * disp);
    radii.push(r);
    pts.push([center + Math.cos(theta) * r, center + Math.sin(theta) * r]);
  }
  return {path: closedLiquidPath(pts), radii};
}

export function VoiceRing({
  ms,
  levels,
  bucketMs = 50,
  offsetMs = 0,
  words = [],
  size = 440,
  theme,
  pauseAtMs,
  paused = false,
  windDown = 1,
  wake = 1,
  portraitSrc,
  initials = 'ET',
  showPausedBadge = false,
}: VoiceRingProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const resolvedTheme: VoiceRingTheme = theme ?? (portraitSrc ? 'prelogar' : 'emmanuel');
  const palette = PALETTES[resolvedTheme];
  const seed = resolvedTheme === 'prelogar' ? 2.1 : 0.4;

  // Smooth deceleration into a complete freeze when paused.
  // Once ms >= pauseAtMs + freezeRampMs, motionMs locks forever so the liquid shape holds still.
  const freezeRampMs = 550;
  let freezeProgress = 0;
  let motionMs = ms;
  if (pauseAtMs !== undefined && ms >= pauseAtMs) {
    const dt = Math.min(ms - pauseAtMs, freezeRampMs);
    freezeProgress = smoothstep(dt / freezeRampMs);
    // Integral of (1 - u/T) from 0..dt: starts at velocity 1, reaches velocity 0 at dt = T
    const decel = dt - (dt * dt) / (2 * freezeRampMs);
    motionMs = pauseAtMs + decel;
  } else if (paused) {
    freezeProgress = 1;
  } else if (windDown < 1) {
    freezeProgress = clamp01(1 - windDown);
  }

  const isFrozen = freezeProgress > 0.75 || paused;
  const activeGain = clamp01(wake) * (1 - freezeProgress * 0.48);
  const tSec = motionMs / 1000;

  const {energy, bass, mid, high, stress} = perceptualVoiceEnergy(
    motionMs,
    levels,
    words,
    bucketMs,
    offsetMs,
    seed,
  );

  // Swell visibly on speech + stressed words while keeping frozen rings sculpted in place
  const liveEnergy = clamp01(lerp(0.14, 0.28 + energy * 0.72, clamp01(wake)));
  const swell = (liveEnergy * 0.68 + stress * 0.32) * (1 - freezeProgress * 0.28);

  const center = size / 2;
  const portraitR = size * 0.172;

  // Three liquid rings turning at different speeds & directions
  const rotOuter = tSec * 0.62;
  const rotMid = -tSec * 0.94 + 0.55;
  const rotCore = tSec * 0.44 - 0.35;

  const outerBaseR = size * (0.315 + swell * 0.088);
  const midBaseR = size * (0.285 + (bass * 0.5 + swell * 0.5) * 0.082);
  const coreBaseR = size * (0.242 + (mid * 0.55 + swell * 0.45) * 0.068);

  const ampScale = size * (0.022 + liveEnergy * 0.056) * (1 - freezeProgress * 0.22);

  const outerRing = useMemo(
    () =>
      buildLiquidRing({
        center,
        count: 36,
        baseR: outerBaseR,
        ampR: ampScale * 1.15,
        rot: rotOuter,
        tSec,
        harmonics: [
          [3, 0.52, 2.3],
          [5, 0.31, -3.1],
          [7, 0.17, 4.2],
        ],
        seedOffset: seed,
      }),
    [ampScale, center, outerBaseR, rotOuter, seed, tSec],
  );

  const midRing = useMemo(
    () =>
      buildLiquidRing({
        center,
        count: 40,
        baseR: midBaseR,
        ampR: ampScale * 1.02,
        rot: rotMid,
        tSec,
        harmonics: [
          [4, 0.48, -2.7],
          [6, 0.34, 3.6],
          [8, 0.18, -4.5],
        ],
        seedOffset: seed + 1.9,
      }),
    [ampScale, center, midBaseR, rotMid, seed, tSec],
  );

  const coreRing = useMemo(
    () =>
      buildLiquidRing({
        center,
        count: 48,
        baseR: coreBaseR,
        ampR: ampScale * 0.88,
        rot: rotCore,
        tSec,
        harmonics: [
          [2, 0.35, 1.9],
          [5, 0.38, 3.4],
          [8, 0.27, -4.1],
        ],
        seedOffset: seed + 3.7,
      }),
    [ampScale, center, coreBaseR, rotCore, seed, tSec],
  );

  // Subtle acoustic filaments riding the core wave crests
  const filaments = useMemo(() => {
    const out: {x0: number; y0: number; x1: number; y1: number; op: number; w: number}[] = [];
    const n = coreRing.radii.length;
    for (let i = 0; i < n; i++) {
      const theta = (i / n) * tau;
      const rCore = coreRing.radii[i];
      const crest = clamp01((rCore - coreBaseR) / Math.max(4, ampScale) + 0.5);
      const len = (6 + crest * (14 + high * 22)) * activeGain;
      const x0 = center + Math.cos(theta) * (rCore - 3);
      const y0 = center + Math.sin(theta) * (rCore - 3);
      const x1 = center + Math.cos(theta) * (rCore + len);
      const y1 = center + Math.sin(theta) * (rCore + len);
      const op = (0.16 + crest * 0.58) * (1 - freezeProgress * 0.65) * clamp01(wake);
      out.push({x0, y0, x1, y1, op, w: 1.5 + crest * 1.6});
    }
    return out;
  }, [activeGain, ampScale, center, coreBaseR, coreRing.radii, freezeProgress, high, wake]);

  // Deterministic sparks thrown off during loud syllables / peaks
  const sparks = useMemo(() => {
    if (freezeProgress > 0.85 || wake < 0.15) return [];
    const out: {x: number; y: number; tx: number; ty: number; r: number; op: number; color: string}[] = [];
    const slotMs = 110;
    const lifeMs = 780;
    const currentSlot = Math.floor(motionMs / slotMs);
    const lookbackSlots = Math.ceil(lifeMs / slotMs);

    for (let s = currentSlot - lookbackSlots; s <= currentSlot; s++) {
      if (s < 0) continue;
      const emitMs = s * slotMs;
      const age = motionMs - emitMs;
      if (age < 0 || age > lifeMs) continue;

      const sample = perceptualVoiceEnergy(emitMs, levels, words, bucketMs, offsetMs, seed);
      const intensity = sample.energy * 0.72 + sample.stress * 0.28;
      if (intensity < 0.44) continue;

      const sparkCount = intensity > 0.7 ? 3 : 2;
      const lifeP = age / lifeMs;
      const easeFlight = 1 - Math.pow(1 - lifeP, 2.2);
      const fadeSpark = Math.sin(lifeP * Math.PI) * (1 - freezeProgress) * clamp01(wake);

      for (let k = 0; k < sparkCount; k++) {
        const h1 = seededHash(s * 13.7 + k * 7.3 + seed * 19);
        const h2 = seededHash(s * 29.1 + k * 11.9 + seed * 5);
        const baseAngle = h1 * tau + emitMs * 0.0007;
        const swirlAngle = baseAngle + (h2 - 0.5) * 0.42 * easeFlight;
        const startR = size * (0.31 + intensity * 0.05);
        const travel = size * (0.08 + intensity * 0.085 + h2 * 0.035);
        const rNow = Math.min(size * 0.485, startR + travel * easeFlight);
        const rTail = Math.max(startR, rNow - size * 0.028 * (1 - lifeP * 0.5));

        out.push({
          x: center + Math.cos(swirlAngle) * rNow,
          y: center + Math.sin(swirlAngle) * rNow,
          tx: center + Math.cos(swirlAngle - 0.04) * rTail,
          ty: center + Math.sin(swirlAngle - 0.04) * rTail,
          r: (2.2 + intensity * 3.1) * (1 - lifeP * 0.55),
          op: clamp01(fadeSpark * (0.55 + intensity * 0.45)),
          color: k % 2 === 0 ? palette.sparkA : palette.sparkB,
        });
      }
    }
    return out;
  }, [bucketMs, center, freezeProgress, levels, motionMs, offsetMs, palette.sparkA, palette.sparkB, seed, size, wake, words]);

  // Colors & glow smoothly dim when frozen
  const primaryStroke = isFrozen ? palette.frozenPrimary : palette.primary;
  const secondaryStroke = isFrozen ? palette.frozenSecondary : palette.secondary;
  const tertiaryStroke = isFrozen ? palette.frozenSecondary : palette.tertiary;
  const glowColor = isFrozen ? palette.frozenGlow : palette.glowInner;

  const glowRadius = size * (0.40 + swell * 0.095);
  const glowOpacity = (0.20 + swell * 0.46) * (1 - freezeProgress * 0.68) * clamp01(wake);
  const outerOp = (0.58 + swell * 0.34) * (1 - freezeProgress * 0.56);
  const midOp = (0.72 + swell * 0.26) * (1 - freezeProgress * 0.54);
  const coreOp = (0.86 + swell * 0.14) * (1 - freezeProgress * 0.48);

  const initialsSize = Math.max(30, Math.round(size * 0.115));
  const pauseBarW = Math.max(10, Math.round(portraitR * 0.17));
  const pauseBarH = Math.max(34, Math.round(portraitR * 0.54));
  const pauseGap = Math.max(10, Math.round(portraitR * 0.16));

  return (
    <div
      className="voice-ring"
      data-voice-ring="1"
      data-ring-theme={resolvedTheme}
      data-ring-state={isFrozen ? 'paused' : 'live'}
      data-ring-size={size}
      data-ring-energy={swell.toFixed(3)}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={portraitSrc ? 'Speaker voice ring' : `${initials} voice ring`}>
        <defs>
          <clipPath id={`vr-clip-${uid}`}>
            <circle cx={center} cy={center} r={portraitR - 2} />
          </clipPath>
          <radialGradient id={`vr-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glowColor} stopOpacity={glowOpacity * 0.92} />
            <stop offset="52%" stopColor={isFrozen ? palette.frozenGlow : palette.glowMid} stopOpacity={glowOpacity * 0.34} />
            <stop offset="100%" stopColor={glowColor} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`vr-medallion-${uid}`} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#17314d" />
            <stop offset="100%" stopColor="#071321" />
          </radialGradient>
          <linearGradient id={`vr-outer-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryStroke} stopOpacity={0.28 * (1 - freezeProgress * 0.5)} />
            <stop offset="100%" stopColor={tertiaryStroke} stopOpacity={0.14 * (1 - freezeProgress * 0.5)} />
          </linearGradient>
          <linearGradient id={`vr-mid-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={secondaryStroke} stopOpacity={0.22 * (1 - freezeProgress * 0.55)} />
            <stop offset="100%" stopColor={primaryStroke} stopOpacity={0.10 * (1 - freezeProgress * 0.55)} />
          </linearGradient>
        </defs>

        {/* 1. Breathing soft aura glow */}
        <circle cx={center} cy={center} r={glowRadius} fill={`url(#vr-glow-${uid})`} />

        {/* 2. Subtle outer orbit halo */}
        <circle
          cx={center}
          cy={center}
          r={outerBaseR + ampScale * 0.72}
          fill="none"
          stroke={primaryStroke}
          strokeOpacity={0.14 * (1 - freezeProgress * 0.6)}
          strokeWidth={1.5}
          strokeDasharray="6 10"
        />

        {/* 3. Outer liquid harmonic layer */}
        <path
          d={outerRing.path}
          fill={`url(#vr-outer-${uid})`}
          stroke={tertiaryStroke}
          strokeOpacity={outerOp}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />

        {/* 4. Mid counter-rotating liquid ribbon */}
        <path
          d={midRing.path}
          fill={`url(#vr-mid-${uid})`}
          stroke={secondaryStroke}
          strokeOpacity={midOp}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />

        {/* 5. Acoustic crest filaments */}
        <g data-rotates="1">
          {filaments.map((f, i) => (
            <line
              key={i}
              x1={f.x0.toFixed(1)}
              y1={f.y0.toFixed(1)}
              x2={f.x1.toFixed(1)}
              y2={f.y1.toFixed(1)}
              stroke={i % 3 === 0 ? secondaryStroke : primaryStroke}
              strokeOpacity={f.op.toFixed(3)}
              strokeWidth={f.w.toFixed(2)}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* 6. Core luminous voice wave */}
        <path
          d={coreRing.path}
          fill="none"
          stroke={primaryStroke}
          strokeOpacity={coreOp}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path
          d={coreRing.path}
          fill="none"
          stroke="#fff8eb"
          strokeOpacity={coreOp * (isFrozen ? 0.16 : 0.42)}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />

        {/* 7. Loud-word sparks */}
        {sparks.map((sp, i) => (
          <g key={i} opacity={sp.op.toFixed(3)}>
            <line
              x1={sp.tx.toFixed(1)}
              y1={sp.ty.toFixed(1)}
              x2={sp.x.toFixed(1)}
              y2={sp.y.toFixed(1)}
              stroke={sp.color}
              strokeWidth={Math.max(1.2, sp.r * 0.65).toFixed(2)}
              strokeLinecap="round"
              strokeOpacity={0.55}
            />
            <circle cx={sp.x.toFixed(1)} cy={sp.y.toFixed(1)} r={sp.r.toFixed(2)} fill={sp.color} />
          </g>
        ))}

        {/* 8. Center speaker medallion (photo or initials) */}
        <circle
          cx={center}
          cy={center}
          r={portraitR + 5}
          fill={`url(#vr-medallion-${uid})`}
          stroke={isFrozen ? '#f2ba54' : palette.ringRim}
          strokeOpacity={isFrozen ? 0.72 : 0.7 + swell * 0.3}
          strokeWidth={3}
        />

        {portraitSrc ? (
          <image
            href={portraitSrc}
            x={center - portraitR}
            y={center - portraitR}
            width={portraitR * 2}
            height={portraitR * 2}
            clipPath={`url(#vr-clip-${uid})`}
            preserveAspectRatio="xMidYMid slice"
            opacity={1 - freezeProgress * 0.18}
          />
        ) : (
          <text
            x={center}
            y={center + initialsSize * 0.34}
            textAnchor="middle"
            fill="#f1e6d2"
            fontFamily="IBM Plex Mono, monospace"
            fontSize={initialsSize}
            fontWeight={700}
            letterSpacing="0.06em"
          >
            {initials}
          </text>
        )}

        {/* 9. Clear frozen pause mark overlay */}
        {freezeProgress > 0.1 && (
          <g opacity={freezeProgress.toFixed(3)} data-pause-mark="1">
            <circle
              cx={center}
              cy={center}
              r={portraitR - 2}
              fill="rgba(7, 17, 29, 0.38)"
            />
            <rect
              x={center - pauseGap / 2 - pauseBarW}
              y={center - pauseBarH / 2}
              width={pauseBarW}
              height={pauseBarH}
              rx={4}
              fill="#f2ba54"
              stroke="#07111c"
              strokeWidth={2}
            />
            <rect
              x={center + pauseGap / 2}
              y={center - pauseBarH / 2}
              width={pauseBarW}
              height={pauseBarH}
              rx={4}
              fill="#f2ba54"
              stroke="#07111c"
              strokeWidth={2}
            />
          </g>
        )}
      </svg>
      {showPausedBadge && (
        <span className={'voice-ring-status ' + (isFrozen ? 'paused' : 'live')}>
          {isFrozen ? 'Ⅱ PAUSED' : '● LIVE'}
        </span>
      )}
    </div>
  );
}
