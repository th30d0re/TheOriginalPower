export type {
  TermLine,
  Payload,
  SlideKind,
  Slide,
} from './schema';

export { LOGIC_GLYPHS, highlightLogic } from './highlightLogic';
export { markdownLite } from './markdownLite';
export { clampProgress, revealedCount, revealedText } from './progress';

export { TerminalPanel } from './components/TerminalPanel';
export type { TerminalPanelProps } from './components/TerminalPanel';

export { DiffBlock } from './components/DiffBlock';
export type { DiffBlockProps } from './components/DiffBlock';

export { ReviewComment } from './components/ReviewComment';
export type { ReviewCommentProps } from './components/ReviewComment';

export { CheckRuns } from './components/CheckRuns';
export type { CheckRunsProps } from './components/CheckRuns';

export { LintReport } from './components/LintReport';
export type { LintReportProps } from './components/LintReport';

export { BlameView } from './components/BlameView';
export type { BlameViewProps } from './components/BlameView';

export { LeanInfoview } from './components/LeanInfoview';
export type { LeanInfoviewProps } from './components/LeanInfoview';

export { SlideFrame } from './components/SlideFrame';
export type { SlideFrameProps } from './components/SlideFrame';

export { renderPayload } from './renderPayload';

import './theme.css';