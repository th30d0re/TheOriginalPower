/** Allowed `position` / `z-index` / negative margin outside normal flex-grid flow. */

export type LayoutException = {pattern: RegExp; reason: string};

export const LAYOUT_EXCEPTIONS: LayoutException[] = [
  {pattern: /^body::before$/, reason: 'Viewport minimum-width guard'},
  {pattern: /\.toast\b/, reason: 'Transient status toast (global popover)'},
  {pattern: /\.du-phrase-toast\b/, reason: 'Dangerous-and-unusual phrase toast over the player'},
  {pattern: /^\.error\b/, reason: 'Error banner (global popover)'},
  {pattern: /\.modal-backdrop\b/, reason: 'Window manager modal scrim'},
  {pattern: /\.window-desktop\b/, reason: 'Window manager stack host'},
  {pattern: /\.app-window\b/, reason: 'Window manager floating window shell'},
  {pattern: /\.window-desktop .app-window\b/, reason: 'Window manager positioned shell'},
  {pattern: /\.wm-popover\b/, reason: 'Popovers owned by a window'},
  {pattern: /\.fc-selection\b/, reason: 'Fact-check text-selection popover'},
  {pattern: /\.fc-hover-preview\b/, reason: 'Fact-check mark hover popover'},
  {pattern: /\.fc-library\b/, reason: 'Fact-check library dialog window'},
  {pattern: /\.stage-fs-bar\b/, reason: 'Stage fullscreen transport overlay'},
  {pattern: /\.app-root\.stage-fs\b/, reason: 'Stage fullscreen root chrome'},
  {pattern: /\.word-span\.word-active::before/, reason: 'Word highlight layer behind glyphs'},
  {pattern: /\.stage-words\.word-active::before/, reason: 'Stage word highlight layer'},
  {pattern: /\.sq-toggle-ui::after/, reason: 'Squircle toggle knob'},
  {pattern: /\.sq-toggle input/, reason: 'Visually hidden checkbox for accessibility'},
  {pattern: /\.timeline\b/, reason: 'Timeline canvas and playhead region'},
  {pattern: /\.timeline-hover\b/, reason: 'Timeline hover label near canvas'},
  {pattern: /\.stage-visual\b/, reason: 'Stage visuals frame that fills the stage canvas'},
  {pattern: /\.stage-safe\b/, reason: 'Stage letterbox content over scaled canvas'},
  {pattern: /\.analysis-app-shell\.speaking-time-app \.timeline::after/, reason: 'Speaking-time playhead line'},
  {pattern: /\.analysis-app-shell \.diverging-bar::before/, reason: 'Leanings chart center axis'},
  {pattern: /\.analysis-app-shell \.timeline-block/, reason: 'Speaking-time timeline blocks'},
  {pattern: /\.analysis-app-shell \.timeline-axis/, reason: 'Speaking-time axis labels'},
  {pattern: /\.analysis-app-shell \.segmented legend/, reason: 'Visually hidden fieldset legend in analysis apps'},
  {pattern: /\.analysis-app-shell \.neutral-count/, reason: 'Leanings chart center count chip'},
];