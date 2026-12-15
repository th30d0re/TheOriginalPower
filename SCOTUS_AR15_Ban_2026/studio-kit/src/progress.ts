/** Map progress (0..1) to how many units (chars or items) are fully revealed. */
export function revealedCount(total: number, progress: number): number {
  if (total <= 0) return 0;
  if (progress <= 0) return 0;
  if (progress >= 1) return total;
  return Math.floor(progress * total);
}

/** Slice text to revealed prefix; empty when progress is 0 and revealable. */
export function revealedText(text: string, charIndex: number, globalRevealed: number): string {
  const start = charIndex;
  const end = charIndex + text.length;
  if (globalRevealed <= start) return '';
  if (globalRevealed >= end) return text;
  return text.slice(0, globalRevealed - start);
}

export function clampProgress(progress: number): number {
  if (progress < 0) return 0;
  if (progress > 1) return 1;
  return progress;
}