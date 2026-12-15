import type {EditTimeline} from './edit';

export function hearingInSupercut(timeline: EditTimeline, hearingSec: number): boolean {
  return timeline.segments.some(
    (s) => s.kind === 'hearing' && hearingSec >= s.in - 1e-9 && hearingSec <= s.out + 1e-9,
  );
}