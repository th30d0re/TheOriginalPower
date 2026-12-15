import { Fragment, useEffect, useMemo, useState } from 'react';
import {JUSTICE_NAMES, JUSTICES, loadDuTracker, loadLeanings, wordCount, type DuTrackerRow, type LeaningsData} from './data';
import type {HarderFor, JusticeTurn, LeaningLabel, StudioAppProps} from './types';

type LabeledRemark = { justiceTurn: JusticeTurn; a: LeaningLabel; b: LeaningLabel; agreed: boolean };

const MIN_AGREED = 8;

const LAWYER_DISPLAY: Record<string, string> = {
  patterson: 'Patterson · challengers',
  sauer: 'Sauer · United States, for the challengers',
  prelogar: 'Prelogar · for the bans',
};

function lawyerKey(to: string) {
  return to === 'rebuttal' ? 'patterson' : to;
}

export function LeaningsApp({
  turns,
  onSeek,
  presentation = false,
  highlightJustices,
}: StudioAppProps & {
  presentation?: boolean;
  /** Justice ids to emphasize (stage takeover lines name specific benches). */
  highlightJustices?: string[];
}) {
  const [data, setData] = useState<LeaningsData>({ status: 'pending' });
  const [phrases, setPhrases] = useState<DuTrackerRow[] | 'error' | null>(null);
  const [selectedJustice, setSelectedJustice] = useState(highlightJustices?.[0] ?? 'jackson');
  const [view, setView] = useState<'chart' | 'table'>('chart');

  useEffect(() => { void loadLeanings().then(setData); }, []);
  useEffect(() => { void loadDuTracker().then(setPhrases).catch(() => setPhrases('error')); }, []);
  useEffect(() => {
    if (highlightJustices?.length) setSelectedJustice(highlightJustices[0]);
  }, [highlightJustices]);

  const remarks = useMemo<LabeledRemark[]>(() => {
    if (data.status !== 'ready') return [];
    return data.justiceTurns.map((justiceTurn, index) => ({
      justiceTurn,
      a: data.labelsA[index],
      b: data.labelsB[index],
      agreed: data.labelsA[index].harder_for === data.labelsB[index].harder_for,
    }));
  }, [data]);

  const summaries = useMemo(() => JUSTICES.map((justice) => {
    const all = remarks.filter((item) => item.justiceTurn.justice === justice);
    const agreed = all.filter((item) => item.agreed);
    const counts: Record<HarderFor, number> = { challengers: 0, respondents: 0, neither: 0 };
    agreed.forEach((item) => { counts[item.a.harder_for] += 1; });
    return { justice, all: all.length, agreed: agreed.length, counts, remarks: agreed };
  }), [remarks]);

  const maximum = Math.max(1, ...summaries.flatMap((item) => [item.counts.challengers, item.counts.respondents]));
  const selected = summaries.find((item) => item.justice === selectedJustice) ?? summaries[0];

  const tones = useMemo(() => {
    const byLawyer = new Map<string, Map<string, number>>();
    remarks.forEach((item) => {
      [item.a.tone, item.b.tone].forEach((tone) => {
        const lawyer = lawyerKey(item.justiceTurn.to);
        const counter = byLawyer.get(lawyer) ?? new Map<string, number>();
        counter.set(tone || 'unspecified', (counter.get(tone || 'unspecified') ?? 0) + 1);
        byLawyer.set(lawyer, counter);
      });
    });
    return ['patterson', 'sauer', 'prelogar']
      .filter((lawyer) => byLawyer.has(lawyer))
      .map((lawyer) => ({
        lawyer,
        tones: [...(byLawyer.get(lawyer) ?? new Map())].sort((a, b) => b[1] - a[1]).slice(0, 3),
      }));
  }, [remarks]);

  const highlighted = new Set(highlightJustices ?? []);

  return (
    <div className={`app-layout leanings-app analysis-app-shell${presentation ? ' presentation' : ''}`}>
      <header className="app-heading">
        <div><p className="eyebrow">TWO-MODEL AGREEMENT</p><h1>What their questions suggest</h1></div>
        {!presentation && (
          <button className="table-toggle" type="button" aria-pressed={view === 'table'} onClick={() => setView(view === 'chart' ? 'table' : 'chart')}>
            {view === 'chart' ? 'Table view' : 'Chart view'}
          </button>
        )}
      </header>
      <p className="caution-note">Estimate from questions at argument. Justices also test the side they favor, so this does not predict votes.</p>

      {data.status !== 'ready' ? (
        <p className="labels-pending" role="status">Labels are not ready yet</p>
      ) : (
        <>
          <div className="legend" aria-label="Leaning chart legend"><span><i className="challengers" />Harder for challengers</span><span><i className="neutral" />Neither</span><span><i className="respondents" />Harder for ban defenders</span></div>

          <div className="leaning-columns">
            <section className="chart-card leaning-summary" aria-labelledby="leaning-summary-title">
              <div className="section-title"><h3 id="leaning-summary-title">Agreed labels by justice</h3><span>{presentation ? 'Highlighted for this line' : 'Click a bar for remarks'}</span></div>
              {view === 'chart' ? <div className="diverging-chart">
                {summaries.map((item) => <div className={`leaning-row${selectedJustice === item.justice ? ' selected' : ''}${highlighted.has(item.justice) ? ' stage-highlight' : ''}${presentation && highlighted.size && !highlighted.has(item.justice) ? ' stage-dim' : ''}`} key={item.justice}>
                  <div className="leaning-meta"><strong>{JUSTICE_NAMES[item.justice]}</strong><span>{item.agreed}/{item.all} agree · {item.agreed} counted</span></div>
                  {item.agreed < MIN_AGREED ? <button type="button" className="too-few" onClick={() => setSelectedJustice(item.justice)}>too few to say</button> : <div className="diverging-bar">
                    <div className="side left">
                      <span className="arm-count">{item.counts.challengers || ''}</span>
                      {item.counts.challengers > 0 && <button type="button" className="bar-arm challengers" style={{ width: `${(item.counts.challengers / maximum) * 78}%` }} onClick={() => setSelectedJustice(item.justice)} title={`${item.counts.challengers} harder for challengers`} aria-label={`${JUSTICE_NAMES[item.justice]}: ${item.counts.challengers} agreed remarks harder for challengers`} />}
                    </div>
                    <span className="neutral-count" title={`${item.counts.neither} neither`} aria-label={`${item.counts.neither} neither`}>{item.counts.neither}</span>
                    <div className="side right">
                      {item.counts.respondents > 0 && <button type="button" className="bar-arm respondents" style={{ width: `${(item.counts.respondents / maximum) * 78}%` }} onClick={() => setSelectedJustice(item.justice)} title={`${item.counts.respondents} harder for respondents`} aria-label={`${JUSTICE_NAMES[item.justice]}: ${item.counts.respondents} agreed remarks harder for respondents`} />}
                      <span className="arm-count">{item.counts.respondents || ''}</span>
                    </div>
                  </div>}
                </div>)}
              </div> : <div className="table-wrap"><table><thead><tr><th>Justice</th><th>Harder for challengers</th><th>Neither</th><th>Harder for ban defenders</th><th>Agreement</th></tr></thead>
                <tbody>{summaries.map((item) => <tr key={item.justice}><th>{JUSTICE_NAMES[item.justice]}</th><td>{item.counts.challengers}</td><td>{item.counts.neither}</td><td>{item.counts.respondents}</td><td>{item.agreed}/{item.all}{item.agreed < MIN_AGREED ? ' · too few to say' : ''}</td></tr>)}</tbody></table></div>}
            </section>

            {!presentation && (
            <div className="leaning-details">
              <section className="chart-card tone-panel" aria-labelledby="tone-title"><div className="section-title"><h3 id="tone-title">Tone toward each lawyer</h3><span>Labels from both models</span></div>
                <div className="tone-list">{tones.map(({ lawyer, tones: lawyerTones }) => <div key={lawyer}><strong>{LAWYER_DISPLAY[lawyer] ?? lawyer}</strong><p>{lawyerTones.map(([tone, count]) => `${tone} ${count}`).join(' · ')}</p></div>)}</div>
              </section>

              <section className="chart-card remark-panel" aria-labelledby="remarks-title"><div className="section-title"><h3 id="remarks-title">{JUSTICE_NAMES[selected.justice]} remarks</h3><span>{selected.agreed} agreed</span></div>
                {selected.remarks.length ? <div className="remark-list">{selected.remarks.map((item) => {
                  const turn = turns[item.justiceTurn.turn];
                  return <article className="remark" key={`${item.justiceTurn.turn}-${item.justiceTurn.page_line}`}>
                    <div className="remark-head"><span>{wordCount(item.justiceTurn.text)} words · {item.justiceTurn.page_line}</span><button type="button" onClick={() => onSeek(turn?.start ?? 0)} aria-label={`Play remark at page ${item.justiceTurn.page_line}`}>▶ Play</button></div>
                    <p>{item.justiceTurn.text}</p>
                    <dl><div><dt>Model A</dt><dd>{item.a.harder_for} · {item.a.tone} · strength {item.a.strength}</dd></div><div><dt>Model B</dt><dd>{item.b.harder_for} · {item.b.tone} · strength {item.b.strength}</dd></div></dl>
                  </article>;
                })}</div> : <p className="empty-state">Select a justice with agreed remarks to read the labeled questions.</p>}
              </section>
            </div>
            )}
          </div>
        </>
      )}
      {data.status === 'ready' && <LeanPhrasing summaries={summaries} rows={phrases} presentation={presentation} onSeek={onSeek} />}
      <DuPhrases rows={phrases} presentation={presentation} onSeek={onSeek} />
    </div>
  );
}

type LeanSummary = {justice: string; counts: Record<HarderFor, number>};

const LEAN_PHRASES: {key: string; head: string; kinds: DuTrackerRow['kind'][]}[] = [
  {key: 'and', head: 'and', kinds: ['AND']},
  {key: 'or', head: 'or', kinds: ['OR', 'ANDOR']},
  {key: 'ud', head: 'unusually dangerous', kinds: ['UD']},
];

/** Each justice's lean beside how that justice phrased Heller's test. */
function LeanPhrasing({
  summaries,
  rows,
  presentation,
  onSeek,
}: {
  summaries: LeanSummary[];
  rows: DuTrackerRow[] | 'error' | null;
  presentation: boolean;
  onSeek: (seconds: number) => void;
}) {
  const hits = Array.isArray(rows) ? rows : [];
  const most = Math.max(1, ...summaries.flatMap((item) => [item.counts.challengers, item.counts.respondents]));
  const ordered = [...summaries].sort((a, b) => (a.counts.respondents - a.counts.challengers) - (b.counts.respondents - b.counts.challengers));
  return (
    <section className="chart-card lean-phrasing" aria-labelledby="lean-phrasing-title">
      <div className="section-title"><h3 id="lean-phrasing-title">Lean vs. phrasing</h3><span>{presentation ? 'Agreed labels · phrase counts' : 'Click a count to play the first use'}</span></div>
      <div className="lean-phrasing-grid" role="table" aria-label="Lean and phrasing by justice">
        <div className="lp-row lp-head" role="row">
          <span role="columnheader">Justice</span>
          <span role="columnheader" className="lp-lean-head"><b className="lp-owners">tough on gun owners</b><b className="lp-states">tough on the States</b></span>
          {LEAN_PHRASES.map((phrase) => <span role="columnheader" key={phrase.key} className="lp-n">{phrase.head}</span>)}
        </div>
        {ordered.map((item) => {
          const mine = hits.filter((row) => row.speaker === item.justice);
          const fixed = mine.some((row) => row.kind === 'SELFFIX');
          const owners = item.counts.challengers;
          const states = item.counts.respondents;
          return (
            <div className="lp-row" role="row" key={item.justice} data-lean-justice={item.justice}>
              <strong role="cell">{JUSTICE_NAMES[item.justice]}</strong>
              <span role="cell" className="lp-lean" aria-label={`${owners} hard questions for gun owners, ${states} for the States`}>
                <span className="lp-num">{owners || ''}</span>
                <svg viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true">
                  <rect x={110 - (owners / most) * 110} width={(owners / most) * 110} height={18} rx={4} fill="#e05566" />
                  <rect x={110} width={(states / most) * 110} height={18} rx={4} fill="#2f9fc9" />
                  <line x1={110} x2={110} y1={-2} y2={20} stroke="currentColor" strokeOpacity={0.45} strokeWidth={2} />
                </svg>
                <span className="lp-num">{states || ''}</span>
              </span>
              {LEAN_PHRASES.map((phrase) => {
                const used = mine.filter((row) => phrase.kinds.includes(row.kind));
                const mark = phrase.key === 'or' && fixed ? <b className="lp-fix" title="corrected themselves toward or"> ●</b> : null;
                const label = `${JUSTICE_NAMES[item.justice]}: ${used.length} × ${phrase.head}`;
                return (
                  <span role="cell" key={phrase.key} className={`lp-n${used.length ? '' : ' zero'}`}>
                    {used.length === 0 ? '·' : presentation ? used.length : <button type="button" onClick={() => onSeek(used[0].time)} aria-label={label}>{used.length}</button>}
                    {mark}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="lp-read"><b className="lp-fix">●</b> corrected themselves toward "or": both are tough on gun owners. "Unusually dangerous" came from both sides, in questions about Cook County's test.</p>
    </section>
  );
}

const PHRASE_SPEAKERS: {id: string; name: string; group: 'justice' | 'advocate'}[] = [
  {id: 'barrett', name: 'Barrett', group: 'justice'},
  {id: 'gorsuch', name: 'Gorsuch', group: 'justice'},
  {id: 'sotomayor', name: 'Sotomayor', group: 'justice'},
  {id: 'thomas', name: 'Thomas', group: 'justice'},
  {id: 'roberts', name: 'Roberts', group: 'justice'},
  {id: 'alito', name: 'Alito', group: 'justice'},
  {id: 'kagan', name: 'Kagan', group: 'justice'},
  {id: 'kavanaugh', name: 'Kavanaugh', group: 'justice'},
  {id: 'jackson', name: 'Jackson', group: 'justice'},
  {id: 'patterson', name: 'Patterson', group: 'advocate'},
  {id: 'sauer', name: 'Sauer', group: 'advocate'},
  {id: 'prelogar', name: 'Prelogar', group: 'advocate'},
];

const PHRASE_KINDS = ['AND', 'OR', 'UD', 'ANDOR', 'SELFFIX', 'BOTH'] as const;

const PHRASE_HEADS = ['AND', 'OR', 'Unusually dangerous', 'and/or', 'Self-fix', 'Both'];

function phraseArrow(match: string) {
  const found = /^([A-Z]+)->([A-Z]+)/.exec(match);
  if (!found) return '';
  const word: Record<string, string> = {AND: 'and', OR: 'or', ANDOR: 'and/or', UD: 'unusually dangerous'};
  return `${word[found[1]] ?? found[1].toLowerCase()} → ${word[found[2]] ?? found[2].toLowerCase()}`;
}

function DuPhrases({
  rows,
  presentation,
  onSeek,
}: {
  rows: DuTrackerRow[] | 'error' | null;
  presentation: boolean;
  onSeek: (seconds: number) => void;
}) {
  return (
    <section className="chart-card du-phrases" aria-labelledby="du-phrases-title">
      <div className="section-title"><h3 id="du-phrases-title">Dangerous and unusual — how each speaker phrases the test</h3></div>
      {rows === null ? <p className="labels-pending" role="status">Loading the phrasing list</p> : rows === 'error' ? <p className="labels-pending" role="status">The phrasing list is not loaded.</p> : (
        <>
          <div className="table-wrap"><table>
            <thead><tr><th>Speaker</th>{PHRASE_HEADS.map((head) => <th key={head}>{head}</th>)}</tr></thead>
            <tbody>
              {PHRASE_SPEAKERS.map((speaker, index) => {
                const counts = {AND: 0, OR: 0, UD: 0, ANDOR: 0, SELFFIX: 0, BOTH: 0};
                rows.forEach((row) => { if (row.speaker === speaker.id) counts[row.kind] += 1; });
                const advocateBreak = speaker.group === 'advocate' && PHRASE_SPEAKERS[index - 1]?.group !== 'advocate';
                return (
                  <Fragment key={speaker.id}>
                    {advocateBreak && <tr><th colSpan={7}>Advocates</th></tr>}
                    <tr>
                      <th>{speaker.name}</th>
                      {PHRASE_KINDS.map((kind, kindIndex) => {
                        const hit = rows.find((row) => row.speaker === speaker.id && row.kind === kind) ?? null;
                        const count = counts[kind];
                        const label = `${speaker.name} ${PHRASE_HEADS[kindIndex]} at ${hit?.page_line ?? ''}`;
                        return <td key={kind}>{presentation || !hit || count === 0 ? count : <button type="button" onClick={() => onSeek(hit.time)} aria-label={label}>{count}</button>}</td>;
                      })}
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table></div>
          <h3>Self-corrections</h3>
          {rows.filter((row) => row.kind === 'SELFFIX').map((row, index) => <PhraseHit key={`fix-${row.speaker}-${row.time}-${index}`} row={row} presentation={presentation} onSeek={onSeek} />)}
          <h3>Both readings</h3>
          {rows.filter((row) => row.kind === 'BOTH').map((row, index) => <PhraseHit key={`both-${row.speaker}-${row.time}-${index}`} row={row} presentation={presentation} onSeek={onSeek} />)}
        </>
      )}
    </section>
  );
}

function PhraseHit({row, presentation, onSeek}: {row: DuTrackerRow; presentation: boolean; onSeek: (seconds: number) => void}) {
  const name = PHRASE_SPEAKERS.find((speaker) => speaker.id === row.speaker)?.name ?? row.speaker;
  const arrow = phraseArrow(row.match);
  return (
    <article className="remark">
      <div className="remark-head">
        <span>{name} · {row.page_line}{arrow ? ` · ${arrow}` : ''}</span>
        {!presentation && <button type="button" onClick={() => onSeek(row.time)} aria-label={`Play ${name} at ${row.page_line}`}>▶ Play</button>}
      </div>
      <p>{row.context.trim()}</p>
    </article>
  );
}
