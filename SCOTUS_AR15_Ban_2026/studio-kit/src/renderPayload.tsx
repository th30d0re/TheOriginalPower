import type { ReactElement } from 'react';
import type { Payload } from './schema';
import { TerminalPanel } from './components/TerminalPanel';
import { DiffBlock } from './components/DiffBlock';
import { ReviewComment } from './components/ReviewComment';
import { CheckRuns } from './components/CheckRuns';
import { LintReport } from './components/LintReport';
import { BlameView } from './components/BlameView';
import { LeanInfoview } from './components/LeanInfoview';

export function renderPayload(payload: Payload, progress: number): ReactElement {
  switch (payload.kind) {
    case 'terminal':
      return <TerminalPanel payload={payload} progress={progress} />;
    case 'diff':
      return <DiffBlock payload={payload} progress={progress} />;
    case 'review':
      return <ReviewComment payload={payload} progress={progress} />;
    case 'checks':
      return <CheckRuns payload={payload} progress={progress} />;
    case 'lint':
      return <LintReport payload={payload} progress={progress} />;
    case 'blame':
      return <BlameView payload={payload} progress={progress} />;
    case 'lean':
      return <LeanInfoview payload={payload} progress={progress} />;
    default: {
      const _exhaustive: never = payload;
      return _exhaustive;
    }
  }
}