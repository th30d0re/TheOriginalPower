export type Rect = {x: number; y: number; w: number; h: number};
export const rect = (x: number, y: number, w: number, h: number): Rect => ({x, y, w, h});

// CompactBorder inner strokes reach x=43.4 / 1876.6 and y=31.9 / 1048.1.
// Keep every visible element >= 60px inside the border on all four sides.
export const SAFE = rect(104, 92, 1712, 896);
export const TOP_BAR_H = 48;
export const ROW_GAP = 12;
export const QR_SIZE = 190;
export const LOCAL_SOURCE_H = 48;
export const TITLE_H = 62;
export const GAP = 16;

// Desktop grid allocates:
// - topbar: 48px
// - windows: remaining height (634px with 190px QR footer, 776px with 48px local-source footer)
// - sources: 190px (QR) or 48px (local text only)
export const WORKSPACE_W = SAFE.w;
export const WORKSPACE_H_QR = SAFE.h - TOP_BAR_H - QR_SIZE - ROW_GAP * 2; // 634
export const WORKSPACE_H_COMPACT = SAFE.h - TOP_BAR_H - LOCAL_SOURCE_H - ROW_GAP * 2; // 776

export type WindowSlotName =
  | 'full'
  | 'full-compact'
  | 'left-wide'
  | 'right-narrow'
  | 'left-main'
  | 'right-dock'
  | 'half-left'
  | 'half-right'
  | 'tape-back'
  | 'tape-front'
  | 'upper-full'
  | 'lower-inset'
  | 'stack-back'
  | 'stack-front';

// Named window positions relative to the Desktop "windows" grid area.
// WindowStack is the sole owner of these coordinates.
export const WINDOW_SLOTS: Record<WindowSlotName, Rect> = {
  full: rect(0, 0, WORKSPACE_W, WORKSPACE_H_QR),
  'full-compact': rect(0, 0, WORKSPACE_W, WORKSPACE_H_COMPACT),
  'left-wide': rect(0, 0, 1148, WORKSPACE_H_QR),
  'right-narrow': rect(1148 + GAP, 0, WORKSPACE_W - 1148 - GAP, WORKSPACE_H_QR),
  'left-main': rect(0, 0, 1088, WORKSPACE_H_QR),
  'right-dock': rect(1088 + GAP, 0, WORKSPACE_W - 1088 - GAP, WORKSPACE_H_QR),
  'half-left': rect(0, 0, 848, WORKSPACE_H_QR),
  'half-right': rect(848 + GAP, 0, 848, WORKSPACE_H_QR),
  // Stop-tape purposeful desktop stack: Prelogar's window starts large (1120x634) with a 420px ring;
  // Emmanuel's window stacks over its right side offset down 74px so the lower title bar and
  // Prelogar's quote + frozen ring stay visible while Emmanuel's 456px ring takes center stage.
  'tape-back': rect(0, 0, 1120, WORKSPACE_H_QR),
  'tape-front': rect(590, 74, WORKSPACE_W - 590, WORKSPACE_H_QR - 74),
  'upper-full': rect(0, 0, WORKSPACE_W, 566),
  'lower-inset': rect(0, 582, WORKSPACE_W, WORKSPACE_H_COMPACT - 582),
  // Bug-patch purposeful desktop stack: BUG-01 spans full height on the left (content fits in <=800px);
  // patch.diff opens offset down 78px with 556px height so every line of both windows is readable.
  'stack-back': rect(0, 0, 940, WORKSPACE_H_QR),
  'stack-front': rect(848, 78, WORKSPACE_W - 848, WORKSPACE_H_QR - 78),
};

export const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const contains = (a: Rect, b: Rect) =>
  b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w && b.y + b.h <= a.y + a.h;

export function windowSlotRect(slot: WindowSlotName, compactFooter = false): Rect {
  const maxH = compactFooter ? WORKSPACE_H_COMPACT : WORKSPACE_H_QR;
  const r = WINDOW_SLOTS[slot];
  if (!contains(rect(0, 0, WORKSPACE_W, maxH), r)) {
    throw new Error(`Window slot "${slot}" leaves desktop workspace bounds ${WORKSPACE_W}x${maxH}`);
  }
  return r;
}

// Verify all named slots stay inside SAFE bounds at import/test time.
export function layoutErrors(): string[] {
  const errors: string[] = [];
  for (const [name, slot] of Object.entries(WINDOW_SLOTS) as [WindowSlotName, Rect][]) {
    const compact = name === 'upper-full' || name === 'lower-inset' || name === 'full-compact';
    const maxH = compact ? WORKSPACE_H_COMPACT : WORKSPACE_H_QR;
    const abs = rect(SAFE.x + slot.x, SAFE.y + TOP_BAR_H + ROW_GAP + slot.y, slot.w, slot.h);
    const workspace = rect(SAFE.x, SAFE.y + TOP_BAR_H + ROW_GAP, WORKSPACE_W, maxH);
    if (!contains(workspace, abs)) {
      errors.push(`Window slot "${name}" leaves its workspace area`);
    }
    if (!contains(SAFE, abs)) {
      errors.push(`Window slot "${name}" leaves the safe area`);
    }
  }
  return errors;
}
