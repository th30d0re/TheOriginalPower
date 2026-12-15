export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

/** Scale factor so a 1920×1080 canvas fits inside the stage container. */
export function computeStageScale(containerWidth: number, containerHeight: number): number {
  if (containerWidth <= 0 || containerHeight <= 0) return 1;
  return Math.min(containerWidth / STAGE_WIDTH, containerHeight / STAGE_HEIGHT);
}