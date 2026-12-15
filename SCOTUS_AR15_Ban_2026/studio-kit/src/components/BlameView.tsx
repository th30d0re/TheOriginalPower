import type { Payload } from '../schema';
import { highlightLogic } from '../highlightLogic';
import { clampProgress, revealedCount } from '../progress';

type BlamePayload = Extract<Payload, { kind: 'blame' }>;

export interface BlameViewProps {
  payload: BlamePayload;
  progress: number;
}

export function BlameView({ payload, progress }: BlameViewProps) {
  const p = clampProgress(progress);
  const shown = revealedCount(payload.rows.length, p);

  return (
    <div className="sk-panel" style={{ padding: '8px 0' }}>
      {payload.rows.map((row, i) => {
        if (i >= shown) return null;
        return (
          <div key={`${row.ref}-${i}`} className="sk-blame-row">
            <span className="sk-blame-gutter">{row.ref}</span>
            <span className="sk-blame-speaker">{row.speaker}</span>
            <span className="sk-blame-time">{row.time}</span>
            <span className="sk-blame-text">{highlightLogic(row.text)}</span>
          </div>
        );
      })}
    </div>
  );
}