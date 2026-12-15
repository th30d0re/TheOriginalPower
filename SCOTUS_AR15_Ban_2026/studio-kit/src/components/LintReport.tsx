import type { Payload } from '../schema';
import { highlightLogic } from '../highlightLogic';
import { clampProgress, revealedCount } from '../progress';

type LintPayload = Extract<Payload, { kind: 'lint' }>;

export interface LintReportProps {
  payload: LintPayload;
  progress: number;
}

export function LintReport({ payload, progress }: LintReportProps) {
  const p = clampProgress(progress);
  const shown = revealedCount(payload.items.length, p);

  let errors = 0;
  let warnings = 0;
  let infos = 0;
  payload.items.forEach((item, i) => {
    if (i >= shown) return;
    if (item.level === 'error') errors++;
    else if (item.level === 'warning') warnings++;
    else infos++;
  });

  return (
    <div className="sk-panel sk-lint">
      <div className="sk-lint-file">{payload.file}</div>
      {payload.items.map((item, i) => {
        if (i >= shown) return null;
        return (
          <div key={`${item.loc}-${item.rule}-${i}`} className="sk-lint-item">
            <span className="sk-blame-gutter">{item.loc}</span>
            <span className={`sk-lint-level--${item.level}`}>{item.level}</span>
            <span>{highlightLogic(item.message)}</span>
            <span style={{ color: 'var(--sk-muted)' }}>[{item.rule}]</span>
            {item.speaker ? (
              <span style={{ color: 'var(--sk-cyan)' }}>({item.speaker})</span>
            ) : null}
          </div>
        );
      })}
      {p >= 1 ? (
        <div className="sk-lint-tally">
          ✖ {errors} error{errors === 1 ? '' : 's'}
          {warnings ? `, ${warnings} warning${warnings === 1 ? '' : 's'}` : ''}
          {infos ? `, ${infos} info` : ''}
        </div>
      ) : null}
    </div>
  );
}