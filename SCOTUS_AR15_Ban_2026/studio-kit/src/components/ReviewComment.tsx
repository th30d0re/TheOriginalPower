import type { Payload } from '../schema';
import { highlightLogic } from '../highlightLogic';
import { markdownLite } from '../markdownLite';
import { clampProgress, revealedCount, revealedText } from '../progress';

type ReviewPayload = Extract<Payload, { kind: 'review' }>;

export interface ReviewCommentProps {
  payload: ReviewPayload;
  progress: number;
}

function monogram(author: string): string {
  const parts = author.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return author.slice(0, 2).toUpperCase();
}

export function ReviewComment({ payload, progress }: ReviewCommentProps) {
  const p = clampProgress(progress);
  const revealable = payload.body + (payload.code ?? '');
  const total = revealable.length;
  const globalRevealed = revealedCount(total, p);
  const bodyShown = revealedText(payload.body, 0, globalRevealed);
  const codeStart = payload.body.length;
  const codeShown = payload.code
    ? revealedText(payload.code, codeStart, globalRevealed)
    : '';

  return (
    <div className="sk-panel sk-review">
      <div className="sk-review-header">
        <div className="sk-avatar">{monogram(payload.author)}</div>
        <div>
          <div style={{ fontWeight: 600, color: 'var(--sk-text)' }}>{payload.author}</div>
          <div className="sk-review-path">
            {payload.path}:{payload.line}
          </div>
        </div>
        <span className={`sk-severity sk-severity--${payload.severity}`}>{payload.severity}</span>
      </div>
      <div className="sk-review-body">{bodyShown ? markdownLite(bodyShown) : null}</div>
      {payload.code && codeShown ? (
        <pre className="sk-review-code">{highlightLogic(codeShown)}</pre>
      ) : null}
      {payload.verdict && p >= 1 ? (
        <span
          className={`sk-verdict sk-verdict--${payload.verdict === 'fail' ? 'fail' : 'pass'}`}
        >
          {payload.verdict === 'fail' ? '✗ FAILS' : '✓ PASSES'}
        </span>
      ) : null}
    </div>
  );
}