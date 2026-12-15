import {popoverPlace} from './popoverPlace';
import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';

type Claim = {
  id: number;
  verdict: string;
  summary?: string;
  sources?: {title?: string; url_or_file?: string; quote_confirmed?: string}[];
};

const labels: Record<string, string> = {
  supported: 'Supported',
  partly_supported: 'Partly supported',
  contradicted: 'Contradicted',
  unverifiable: 'Unverifiable',
  opinion: 'Opinion',
  corrected: 'Corrected',
};

function trimSummary(s?: string) {
  const t = (s ?? '').trim();
  if (t.length <= 160) return t;
  return `${t.slice(0, 157)}…`;
}

export function FactMarkHover({claims}: {claims: Claim[]}) {
  const [tip, setTip] = useState<{place: React.CSSProperties; claim: Claim; verdict: string} | null>(null);

  useEffect(() => {
    const onOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('.fc-mark') as HTMLElement | null;
      if (!el) {
        setTip(null);
        return;
      }
      const id = Number(el.dataset.claimId);
      const c = claims.find((x) => x.id === id);
      if (!c) {
        setTip(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setTip({
        place: popoverPlace(el, r, 200),
        claim: c,
        verdict: el.className.match(/fc-(?!mark)(\w+)/)?.[1] ?? c.verdict,
      });
    };
    const onOut = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('.fc-mark')) return;
      setTip(null);
    };
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);
    return () => {
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
    };
  }, [claims]);

  if (!tip) return null;
  const host = document.querySelector('.window-desktop');
  if (!host) return null;

  const src = tip.claim.sources?.[0];
  const summary = tip.verdict === 'corrected' ? 'An earlier version of this line was wrong. This wording was fixed to match the source.' : trimSummary(tip.claim.summary);

  return createPortal(
    <div className="wm-popover fc-hover-preview" style={tip.place} role="tooltip">
      <span className={`fc-verdict-pill fc-${tip.verdict}`}>{labels[tip.verdict] ?? tip.verdict}</span>
      {summary && <p className="fc-hover-summary">{summary}</p>}
      {src && <p className="fc-hover-source">{src.title || src.url_or_file}</p>}
    </div>,
    host,
  );
}