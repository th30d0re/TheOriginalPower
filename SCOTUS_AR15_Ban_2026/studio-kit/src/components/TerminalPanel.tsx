import type { Payload } from '../schema';
import { highlightLogic } from '../highlightLogic';
import { clampProgress, revealedCount, revealedText } from '../progress';

type TerminalPayload = Extract<Payload, { kind: 'terminal' }>;

export interface TerminalPanelProps {
  payload: TerminalPayload;
  progress: number;
}

function lineClass(kind: TerminalPayload['lines'][number]['kind']): string {
  switch (kind) {
    case 'cmd':
      return 'sk-term-line sk-term-line--cmd';
    case 'ok':
      return 'sk-term-line sk-term-line--ok';
    case 'err':
      return 'sk-term-line sk-term-line--err';
    case 'warn':
      return 'sk-term-line sk-term-line--warn';
    case 'dim':
      return 'sk-term-line sk-term-line--dim';
    default:
      return 'sk-term-line';
  }
}

export function TerminalPanel({ payload, progress }: TerminalPanelProps) {
  const p = clampProgress(progress);
  const totalChars = payload.lines.reduce((n, line) => n + line.text.length, 0);
  const globalRevealed = revealedCount(totalChars, p);
  let charOffset = 0;
  let caretAfterGlobal = globalRevealed;

  const rows = payload.lines.map((line, idx) => {
    const slice = revealedText(line.text, charOffset, globalRevealed);
    const lineStart = charOffset;
    charOffset += line.text.length;
    const showCaret =
      caretAfterGlobal > lineStart &&
      caretAfterGlobal <= lineStart + line.text.length &&
      p < 1 &&
      slice.length > 0;

    return (
      <div key={idx} className={lineClass(line.kind)}>
        {highlightLogic(slice)}
        {showCaret ? <span className="sk-caret" aria-hidden /> : null}
      </div>
    );
  });

  return (
    <div className="sk-panel sk-mono">
      <div className="sk-window-chrome">
        <div className="sk-dots" aria-hidden>
          <span className="sk-dot sk-dot--red" />
          <span className="sk-dot sk-dot--yellow" />
          <span className="sk-dot sk-dot--green" />
        </div>
        <span className="sk-chrome-title">{payload.title ?? 'Terminal'}</span>
      </div>
      <div style={{ padding: '16px 20px' }}>{rows}</div>
    </div>
  );
}