import React, {useEffect, useRef, useState} from 'react';
import {filterSimilarClaims} from './fcSimilar';
import {formatSpeakerCitation, quoteSelection} from './citation';
import './FactCheck.css';

type Source = {title: string; url_or_file: string; exact_quote: string; quote_confirmed: string};
type Claim = {
  id: number;
  text: string;
  verdict: string;
  summary: string;
  corrected_wording: string;
  checked_at: string;
  checker: string;
  review_state: string;
  sources?: Source[];
};

export type Selection = {text: string; speaker: string; page_line?: string; context?: string};

const labels: Record<string, string> = {
  supported: 'Supported',
  partly_supported: 'Partly supported',
  contradicted: 'Contradicted',
  unverifiable: 'Unverifiable',
  opinion: 'Opinion',
};

export function FactCheck({selection}: {selection: Selection}) {
  const [hit, setHit] = useState<Claim | null>(null);
  const [near, setNear] = useState<Claim[]>([]);
  const [job, setJob] = useState<any>(null);
  const [shown, setShown] = useState<Claim | null>(null);
  const [library, setLibrary] = useState(false);
  const [all, setAll] = useState<any>({claims: [], requests: []});
  const [query, setQuery] = useState('');
  const key = useRef('');

  useEffect(() => {
    const k = key.current = selection.text;
    setHit(null);
    setShown(null);
    setJob(null);
    fetch('/api/factcheck/lookup', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        text: k,
        occurrence: {
          speaker: formatSpeakerCitation(selection.speaker, selection.page_line),
          page_line: selection.page_line,
          selected_text: k,
        },
      }),
    })
      .then((r) => r.json())
      .then((x) => {
        if (key.current === k) {
          setHit(x.exact);
          setNear(filterSimilarClaims(k, x.similar || []));
        }
      });
  }, [selection]);

  useEffect(() => {
    if (!job) return;
    const started = Date.now();
    const id = setInterval(() => {
      setJob((j: any) => (j ? {...j, elapsed: Math.floor((Date.now() - started) / 1000)} : j));
      fetch('/api/factcheck/list')
        .then((r) => r.json())
        .then((x) => {
          const r = x.requests.find((z: any) => z.id === job.id);
          if (!r || !['done', 'failed'].includes(r.state)) return;
          clearInterval(id);
          setJob({...r, elapsed: Math.floor((Date.now() - started) / 1000)});
          if (r.state === 'done') window.dispatchEvent(new Event('factcheck:claims-updated'));
          if (r.state === 'done' && key.current === job.text) {
            setHit(x.claims.find((c: Claim) => c.id === r.claim) || null);
          }
        });
    }, 1000);
    return () => clearInterval(id);
  }, [job?.id]);

  const start = async (recheck = false) => {
    const r = await fetch('/api/factcheck/request', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        text: selection.text,
        context: selection.context || '',
        origin: 'local',
        replace_claim: recheck ? hit?.id : null,
      }),
    });
    const x = await r.json();
    setJob({id: x.id, text: selection.text, elapsed: 0});
  };

  const load = () => {
    setLibrary(true);
    fetch('/api/factcheck/list').then((r) => r.json()).then(setAll);
  };

  const current = shown || hit;
  const needsResearch =
    current?.verdict === 'unverifiable' && !(current.sources || []).some((s) => s.quote_confirmed === 'yes');

  return (
    <>
      <p className="fc-citation">{formatSpeakerCitation(selection.speaker, selection.page_line)}</p>
      <p className="fc-claim">{quoteSelection(selection.text)}</p>
      {job && job.text === selection.text && (
        <p className="fc-status">
          {job.state === 'failed' ? `Research failed: ${job.error}` : `Researching… ${job.elapsed}s`}
          {job.state === 'failed' && (
            <button type="button" className="os-btn" onClick={() => start(Boolean(hit))}>
              Retry
            </button>
          )}
        </p>
      )}
      {current ? (
        <>
          <Result claim={current} similar={Boolean(shown && !hit)} />
          {needsResearch && (
            <button type="button" className="os-btn primary" onClick={() => start()}>
              Research this
            </button>
          )}
          <div className="fc-actions">
            <button type="button" className="os-btn" onClick={() => start(true)}>
              Re-check
            </button>
            <button type="button" className="os-btn" onClick={() => navigator.clipboard?.writeText(current.corrected_wording || '')}>
              Copy corrected wording
            </button>
            <button type="button" className="os-btn" onClick={load}>
              Claims &amp; queue
            </button>
          </div>
        </>
      ) : (
        <>
          <p>{near.length ? 'Similar findings require a separate check.' : 'No exact finding yet.'}</p>
          <button type="button" className="os-btn primary" onClick={() => start()}>
            Research this
          </button>
          {near.map((x) => (
            <button type="button" className="fc-similar os-btn" key={x.id} onClick={() => setShown(x)}>
              Already checked, similar: {x.text}
            </button>
          ))}
        </>
      )}
      {library && <LibraryPanel all={all} query={query} setQuery={setQuery} onClose={() => setLibrary(false)} />}
    </>
  );
}

function LibraryPanel({all, query, setQuery, onClose}: {all: any; query: string; setQuery: (v: string) => void; onClose: () => void}) {
  return (
    <div className="fc-library-panel">
      <div className="fc-library-head">
        <h3>Claims and requests</h3>
        <button type="button" className="os-btn icon-only" onClick={onClose} aria-label="Close library">
          ×
        </button>
      </div>
      <input aria-label="Search claims" value={query} onChange={(e) => setQuery(e.target.value)} />
      <p>{all.requests.filter((x: any) => x.state === 'running').length} running</p>
      {all.claims
        .filter((x: Claim) => x.text.toLowerCase().includes(query.toLowerCase()))
        .map((x: Claim) => (
          <p key={x.id}>
            {labels[x.verdict]} · {x.text}
          </p>
        ))}
    </div>
  );
}

function Result({claim, similar}: {claim: Claim; similar: boolean}) {
  const notChecked =
    claim.verdict === 'unverifiable' && !(claim.sources || []).some((s) => s.quote_confirmed === 'yes');
  return (
    <article className={'fc-result ' + claim.verdict}>
      {similar && <p>Similar claim, not the exact words.</p>}
      <strong>{notChecked ? 'Not checked yet' : labels[claim.verdict]}</strong>
      <p>{claim.summary}</p>
      {claim.sources?.map((s, i) => (
        <p key={i}>
          {/^https?:/.test(s.url_or_file) ? (
            <a href={s.url_or_file} target="_blank" rel="noreferrer">
              {s.title || s.url_or_file}
            </a>
          ) : (
            s.url_or_file
          )}
          {s.exact_quote && ` — ${s.exact_quote}`}
          {s.quote_confirmed === 'yes' && ' · quote confirmed'}
        </p>
      ))}
      {claim.corrected_wording && <p>{claim.corrected_wording}</p>}
      <small>
        {claim.checked_at} · {claim.checker}
      </small>
    </article>
  );
}