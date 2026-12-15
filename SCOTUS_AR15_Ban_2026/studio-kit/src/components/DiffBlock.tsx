import type { Payload } from '../schema';
import { highlightLogic } from '../highlightLogic';
import { clampProgress, revealedCount } from '../progress';

type DiffPayload = Extract<Payload, { kind: 'diff' }>;

export interface DiffBlockProps {
  payload: DiffPayload;
  progress: number;
}

export function DiffBlock({ payload, progress }: DiffBlockProps) {
  const p = clampProgress(progress);
  const flatLines = payload.hunks.flatMap((h) => h.lines);
  const total = flatLines.length;
  const shown = revealedCount(total, p);
  let lineIndex = 0;
  let oldNum = 553;
  let newNum = 553;

  return (
    <div className="sk-panel">
      <div className="sk-diff-file">{payload.file}</div>
      {payload.hunks.map((hunk, hi) => (
        <div key={hi}>
          <div className="sk-diff-hunk">{hunk.header}</div>
          {hunk.lines.map((line, li) => {
            const globalIdx = lineIndex++;
            const visible = globalIdx < shown;
            let displayNum = 0;
            if (line.op === ' ') {
              oldNum++;
              newNum++;
              displayNum = newNum;
            } else if (line.op === '-') {
              oldNum++;
              displayNum = oldNum;
            } else {
              newNum++;
              displayNum = newNum;
            }
            const rowClass =
              line.op === '+'
                ? 'sk-diff-row sk-diff-row--add'
                : line.op === '-'
                  ? 'sk-diff-row sk-diff-row--del'
                  : 'sk-diff-row';

            if (!visible) {
              return (
                <div key={li} className="sk-diff-row" style={{ opacity: 0, height: 0, overflow: 'hidden' }} aria-hidden />
              );
            }

            return (
              <div key={li} className={rowClass}>
                <span className="sk-diff-gutter-num">{displayNum}</span>
                <span
                  className={
                    line.op === '+'
                      ? 'sk-diff-op sk-diff-op--add'
                      : line.op === '-'
                        ? 'sk-diff-op sk-diff-op--del'
                        : 'sk-diff-op'
                  }
                >
                  {line.op === ' ' ? '' : line.op}
                </span>
                <span>{highlightLogic(line.text)}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}