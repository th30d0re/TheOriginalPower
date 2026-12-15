import type { Payload } from '../schema';
import { clampProgress, revealedCount } from '../progress';

type ChecksPayload = Extract<Payload, { kind: 'checks' }>;

export interface CheckRunsProps {
  payload: ChecksPayload;
  progress: number;
}

function StatusIcon({ status, resolved }: { status: ChecksPayload['checks'][number]['status']; resolved: boolean }) {
  if (!resolved) {
    return (
      <svg className="sk-check-icon" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--sk-muted)" strokeWidth="2" strokeDasharray="4 3" />
      </svg>
    );
  }
  if (status === 'pass') {
    return (
      <svg className="sk-check-icon" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="10" fill="var(--sk-ok)" opacity="0.25" />
        <path d="M7 12.5l3 3 7-7" fill="none" stroke="var(--sk-ok)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (status === 'fail') {
    return (
      <svg className="sk-check-icon" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="10" fill="var(--sk-red)" opacity="0.2" />
        <path d="M8 8l8 8M16 8l-8 8" stroke="var(--sk-red)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (status === 'skipped') {
    return (
      <svg className="sk-check-icon" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="10" fill="none" stroke="var(--sk-muted)" strokeWidth="2" />
        <path d="M8 12h8" stroke="var(--sk-muted)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className="sk-check-icon" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--sk-amber)" strokeWidth="2" strokeDasharray="5 4" />
    </svg>
  );
}

export function CheckRuns({ payload, progress }: CheckRunsProps) {
  const p = clampProgress(progress);
  const total = payload.checks.length;
  const resolvedThrough = revealedCount(total, p);

  let passed = 0;
  let failing = 0;
  let pending = 0;
  let skipped = 0;

  payload.checks.forEach((c, i) => {
    if (i >= resolvedThrough) {
      pending++;
      return;
    }
    if (c.status === 'pass') passed++;
    else if (c.status === 'fail') failing++;
    else if (c.status === 'skipped') skipped++;
    else pending++;
  });

  const summaryParts: string[] = [];
  if (passed) summaryParts.push(`${passed} passed`);
  if (failing) summaryParts.push(`${failing} failing`);
  if (pending) summaryParts.push(`${pending} pending`);
  if (skipped) summaryParts.push(`${skipped} skipped`);

  return (
    <div className="sk-panel sk-checks">
      {payload.title ? (
        <div className="sk-chrome-title" style={{ marginBottom: 12, fontSize: 16 }}>
          {payload.title}
        </div>
      ) : null}
      {payload.checks.map((check, i) => {
        if (i >= resolvedThrough && p < 1) return null;
        const resolved = i < resolvedThrough || p >= 1;
        const displayStatus = resolved ? check.status : 'pending';
        return (
          <div key={check.name} className="sk-check-row">
            <StatusIcon status={displayStatus} resolved={resolved} />
            <div>
              <div style={{ color: 'var(--sk-text)', fontWeight: 500 }}>{check.name}</div>
              {check.detail && resolved ? (
                <div style={{ color: 'var(--sk-muted)', fontSize: 15, marginTop: 4 }}>{check.detail}</div>
              ) : null}
            </div>
          </div>
        );
      })}
      <div className="sk-check-summary">
        {p >= 1 ? summaryParts.join(', ') : '…'}
      </div>
    </div>
  );
}