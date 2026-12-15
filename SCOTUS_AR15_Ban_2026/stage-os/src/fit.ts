export const MIN_FONT_PX = 28;

export type FontFamily = 'sans' | 'mono';

export type FitSpec = {
  scene: string;
  text: string;
  maxWidth: number;
  maxHeight: number;
  size: number;
  minSize?: number;
  family?: FontFamily;
  weight?: number;
  lineHeight?: number;
  maxLines?: number;
};

export type FitResult = {
  size: number;
  lines: string[];
  width: number;
  height: number;
};

// Measured advance ratios (width / fontSize) from Chromium IBM Plex Sans 600,
// used with a small conservative safety factor so fitted text never clips.
const SANS_ADVANCE: Record<string, number> = {
  '0': 0.60, '1': 0.60, '2': 0.60, '3': 0.60, '4': 0.60,
  '5': 0.60, '6': 0.60, '7': 0.60, '8': 0.60, '9': 0.60,
  A: 0.672, B: 0.663, C: 0.642, D: 0.689, E: 0.600, F: 0.577, G: 0.712,
  H: 0.719, I: 0.423, J: 0.545, K: 0.678, L: 0.521, M: 0.816, N: 0.719,
  O: 0.712, P: 0.641, Q: 0.712, R: 0.664, S: 0.611, T: 0.580, U: 0.690,
  V: 0.638, W: 0.949, X: 0.655, Y: 0.632, Z: 0.599,
  a: 0.559, b: 0.600, c: 0.513, d: 0.600, e: 0.558, f: 0.350, g: 0.545,
  h: 0.588, i: 0.276, j: 0.276, k: 0.562, l: 0.294, m: 0.888, n: 0.588,
  o: 0.563, p: 0.600, q: 0.600, r: 0.393, s: 0.499, t: 0.374, u: 0.588,
  v: 0.524, w: 0.819, x: 0.544, y: 0.524, z: 0.502,
  '.': 0.298, ',': 0.298, ':': 0.318, ';': 0.318, '!': 0.309, '?': 0.493,
  '(': 0.337, ')': 0.337, '-': 0.402, '—': 0.780, '–': 0.588, '−': 0.600,
  "'": 0.260, '’': 0.260, '"': 0.471, '“': 0.471, '”': 0.471, '/': 0.437,
  '@': 0.899, '#': 0.656, '$': 0.600, '*': 0.500, '·': 0.320, ' ': 0.245,
};

const MONO_ADVANCE = 0.605;

export function measureLineWidth(text: string, size: number, family: FontFamily = 'sans', weight = 400): number {
  if (family === 'mono') {
    return [...text].length * MONO_ADVANCE * size;
  }
  const weightScale = weight >= 700 ? 1.05 : weight >= 600 ? 1.02 : 0.98;
  let units = 0;
  for (const ch of text) {
    units += SANS_ADVANCE[ch] ?? 0.58;
  }
  return units * size * weightScale;
}

export function wrapLines(
  text: string,
  size: number,
  maxWidth: number,
  family: FontFamily = 'sans',
  weight = 400,
): {lines: string[]; width: number} {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const leadingSpaces = paragraph.match(/^ +/)?.[0] ?? '';
    const trimmed = paragraph.slice(leadingSpaces.length);
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/).filter(Boolean);
    let current = leadingSpaces;
    for (const word of words) {
      const candidate = current === leadingSpaces ? current + word : `${current} ${word}`;
      if (current !== leadingSpaces && measureLineWidth(candidate, size, family, weight) > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    lines.push(current);
  }
  const width = Math.max(0, ...lines.map((line) => measureLineWidth(line, size, family, weight)));
  return {lines, width};
}

export function fitText(spec: FitSpec): FitResult {
  const {
    scene,
    text,
    maxWidth,
    maxHeight,
    size: preferredSize,
    minSize = MIN_FONT_PX,
    family = 'sans',
    weight = 400,
    lineHeight = 1.3,
    maxLines,
  } = spec;

  const start = Math.max(minSize, Math.round(preferredSize));
  for (let size = start; size >= minSize; size -= 1) {
    const {lines, width} = wrapLines(text, size, maxWidth, family, weight);
    const height = Math.ceil(lines.length * size * lineHeight);
    const linesOk = maxLines === undefined || lines.length <= maxLines;
    if (width <= maxWidth + 0.5 && height <= maxHeight + 0.5 && linesOk) {
      return {size, lines, width, height};
    }
  }

  const fallback = wrapLines(text, minSize, maxWidth, family, weight);
  const neededH = Math.ceil(fallback.lines.length * minSize * lineHeight);
  throw new Error(
    `FitText overflow in scene "${scene}": "${text.replace(/\s+/g, ' ').slice(0, 90)}" ` +
      `needs ${Math.ceil(fallback.width)}x${neededH}px (${fallback.lines.length} lines) at min ${minSize}px, ` +
      `exceeds cell ${Math.floor(maxWidth)}x${Math.floor(maxHeight)}px`,
  );
}
