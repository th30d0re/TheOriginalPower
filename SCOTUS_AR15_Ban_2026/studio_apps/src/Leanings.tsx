import { useEffect, useMemo, useState } from 'react';
import { JUSTICE_NAMES, JUSTICES, loadLeanings, wordCount, type LeaningsData } from './data';
import { GlassWindow } from './GlassWindow';
import type { AppWindowProps, HarderFor, JusticeTurn, LeaningLabel, StudioAppProps } from './types';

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

function LeaningsContent({ turns, onSeek }: StudioAppProps) {
  const [data, setData] = useState<LeaningsData>({ status: 'pending' });
  const [selectedJustice, setSelectedJustice] = useState('jackson');
  const [view, setView] = useState<'chart' | 'table'>('chart');

  useEffect(() => { void loadLeanings().then(setData); }, []);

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

  return (
    <div className="app-layout leanings-app">
      <header className="app-heading">
        <div><p className="eyebrow">TWO-MODEL AGREEMENT</p><h1>What their questions suggest</h1></div>
        <button className="table-toggle" type="button" aria-pressed={view === 'table'} onClick={() => setView(view === 'chart' ? 'table' : 'chart')}>
          {view === 'chart' ? 'Table view' : 'Chart view'}
        </button>
      </header>
      <p className="caution-note">Estimate from questions at argument. Justices also test the side they favor, so this does not predict votes.</p>

      {data.status !== 'ready' ? (
        <p className="labels-pending" role="status">Labels are not ready yet</p>
      ) : (
        <>
          <div className="legend" aria-label="Leaning chart legend"><span><i className="challengers" />Harder for challengers</span><span><i className="neutral" />Neither</span><span><i className="respondents" />Harder for ban defenders</span></div>

          <div className="leaning-columns">
            <section className="chart-card leaning-summary" aria-labelledby="leaning-summary-title">
              <div className="section-title"><h3 id="leaning-summary-title">Agreed labels by justice</h3><span>Click a bar for remarks</span></div>
              {view === 'chart' ? <div className="diverging-chart">
                {summaries.map((item) => <div className={`leaning-row ${selectedJustice === item.justice ? 'selected' : ''}`} key={item.justice}>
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
          </div>
        </>
      )}
    </div>
  );
}

export function Leanings({ onClose, ...props }: AppWindowProps) {
  return (
    <GlassWindow id="leanings" title="Leanings" initialPosition={{ x: 974, y: 82 }} width={910} height={850} onClose={onClose}>
      <LeaningsContent {...props} />
    </GlassWindow>
  );
}
