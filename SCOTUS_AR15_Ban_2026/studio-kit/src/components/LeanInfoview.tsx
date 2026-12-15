import type { Payload } from '../schema';
import { highlightLogic } from '../highlightLogic';
import { clampProgress, revealedCount, revealedText } from '../progress';

type LeanPayload = Extract<Payload, { kind: 'lean' }>;

export interface LeanInfoviewProps {
  payload: LeanPayload;
  progress: number;
}

export function LeanInfoview({ payload, progress }: LeanInfoviewProps) {
  const p = clampProgress(progress);
  const hyps = payload.hyps;
  const hypTexts = hyps.map((h) => `${h.name} : ${h.type}`);
  const goalText = payload.goal;
  const totalChars = hypTexts.reduce((n, t) => n + t.length, 0) + goalText.length;
  const globalRevealed = revealedCount(totalChars, p);
  const hypsRevealed = revealedCount(hyps.length, p);

  let offset = 0;
  const hypRows = hyps.map((h, i) => {
    const text = hypTexts[i];
    const slice = revealedText(text, offset, globalRevealed);
    offset += text.length;
    const visible = i < hypsRevealed;
    const highlight = payload.highlight === i;

    if (!visible) return null;

    return (
      <div
        key={h.name}
        className={highlight ? 'sk-lean-hyp sk-lean-hyp--highlight' : 'sk-lean-hyp'}
      >
        {highlightLogic(slice || (p >= 1 ? text : ''))}
      </div>
    );
  });

  const goalSlice = revealedText(goalText, offset, globalRevealed);

  return (
    <div className="sk-panel sk-lean">
      <div className="sk-lean-theorem">{payload.theorem}</div>
      {hypRows}
      <div className="sk-lean-divider" />
      <div>
        <span className="sk-lean-goal-label">⊢</span>
        {highlightLogic(p >= 1 ? goalText : goalSlice)}
      </div>
    </div>
  );
}