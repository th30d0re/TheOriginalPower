import type {WordInterval} from './types';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/** Linear interpolate `levels` (fixed-width buckets, default 50 ms). */
export function sampleLevels(
  levels: number[] | undefined,
  ms: number,
  bucketMs = 50,
  offsetMs = 0,
): number {
  if (!levels?.length) return 0;
  const t = Math.max(0, offsetMs + ms);
  const idx = t / bucketMs;
  const i0 = Math.min(levels.length - 1, Math.floor(idx));
  const i1 = Math.min(levels.length - 1, i0 + 1);
  const frac = idx - Math.floor(idx);
  const a = levels[i0] ?? 0;
  const b = levels[i1] ?? a;
  return clamp01(a + (b - a) * frac);
}

/** Deterministic fallback when no peaks array is supplied — word timings add energy. */
export function syntheticVoiceLevel(ms: number, words: WordInterval[], seed = 0): number {
  const phase = ms * 0.0065 + seed * 0.31;
  let envelope =
    0.34 +
    0.28 * Math.sin(phase) +
    0.16 * Math.sin(phase * 1.73 + 0.6) +
    0.12 * Math.sin(phase * 2.41 + 1.1);
  for (const [start, end] of words) {
    const s = start * 1000;
    const e = end * 1000;
    if (ms >= s - 60 && ms <= e + 90) {
      const mid = (s + e) * 0.5;
      const dist = Math.abs(ms - mid) / Math.max(80, e - s + 120);
      envelope += smoothstep(1 - dist) * 0.38;
    }
  }
  return clamp01(envelope);
}

/** Word-level stress pulse (0..1) that swells on stressed/longer words. */
export function wordStressLevel(ms: number, words: WordInterval[]): number {
  if (!words.length) return 0;
  let peak = 0;
  for (let i = 0; i < words.length; i++) {
    const [start, end] = words[i];
    const s = start * 1000;
    const e = end * 1000;
    if (ms < s - 70 || ms > e + 110) continue;
    const dur = Math.max(90, e - s);
    const mid = s + dur * 0.42;
    const half = Math.max(90, dur * 0.65);
    const shape = smoothstep(1 - Math.abs(ms - mid) / half);
    // Longer words and rhythmic emphasis accents carry stronger swell
    const emphasis = Math.min(1, 0.58 + Math.min(0.32, (dur - 180) / 480) + (i % 3 === 0 ? 0.12 : 0));
    peak = Math.max(peak, shape * emphasis);
  }
  return clamp01(peak);
}

/**
 * Perceptual speech envelope (0..1) smoothed for 60fps animation.
 * Compresses real peak arrays (whose speech average is ~0.16..0.20) into a lively
 * dynamic range while preserving quiet valleys and loud word peaks.
 */
export function perceptualVoiceEnergy(
  ms: number,
  levels: number[] | undefined,
  words: WordInterval[] = [],
  bucketMs = 50,
  offsetMs = 0,
  seed = 0,
): {
  energy: number;
  bass: number;
  mid: number;
  high: number;
  stress: number;
} {
  const rawAt = (t: number) =>
    levels?.length
      ? sampleLevels(levels, t, bucketMs, offsetMs)
      : syntheticVoiceLevel(t, words, seed);

  // Smooth multi-tap filter prevents 50ms bucket stair-stepping at 60fps
  const r0 = rawAt(ms);
  const r1 = rawAt(ms - 35);
  const r2 = rawAt(ms - 75);
  const r3 = rawAt(ms - 130);
  const rNext = rawAt(ms + 25);

  const smoothRaw = r0 * 0.38 + r1 * 0.24 + rNext * 0.18 + r2 * 0.12 + r3 * 0.08;
  const slowRaw = (r0 + r1 + r2 + r3) * 0.25;
  const transient = clamp01((r0 - r2) * 2.4);

  // Perceptual compression lifts normal speech peaks (0.15..0.48) into 0.45..0.95
  const compress = (v: number) => (v <= 0.002 ? 0 : Math.pow(clamp01(v / 0.56), 0.58));

  const baseEnergy = compress(smoothRaw);
  const stress = wordStressLevel(ms, words);
  const energy = clamp01(baseEnergy * 0.78 + stress * 0.34 + transient * 0.16);
  const bass = clamp01(compress(slowRaw) * 0.75 + stress * 0.3);
  const mid = clamp01(compress((r0 + r1) * 0.5) * 0.85 + 0.15 * Math.sin(ms * 0.009 + seed) * 0.5 + 0.08);
  const high = clamp01(compress(Math.max(r0, rNext)) * 0.7 + transient * 0.42);

  return {energy, bass, mid, high, stress};
}
