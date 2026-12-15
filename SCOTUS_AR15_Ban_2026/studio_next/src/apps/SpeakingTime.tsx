import { type CSSProperties, useMemo, useState } from 'react';
import {JUSTICE_NAMES, JUSTICES, LAWYERS, lecternForIndex, safeDuration, speakingStats, type Measure} from './data';
import type {StudioAppProps} from './types';

const MEASURE_LABELS: Record<Measure, string> = { minutes: 'Minutes', words: 'Words', questions: 'Questions asked' };
const SPLITS = ['patterson', 'sauer', 'prelogar', 'rebuttal'] as const;
const ALL_MEASURES = Object.keys(MEASURE_LABELS) as Measure[];

function formatValue(value: number, measure: Measure) {
  return measure === 'minutes' ? value.toFixed(1) : Math.round(value).toLocaleString();
}

function formatClock(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = hours ? String(minutes).padStart(2, '0') : String(minutes);
  return `${hours ? `${hours}:` : ''}${mm}:${String(secs).padStart(2, '0')}`;
}

function Ranking({
  measure,
  turns,
  until,
  currentTime,
}: {
  measure: Measure;
  turns: StudioAppProps['turns'];
  until: number;
  currentTime: number;
}) {
  const stats = useMemo(() => speakingStats(turns, measure, until), [measure, turns, until]);
  const max = Math.max(1, ...stats.map((item) => item.total));
  return (
    <section className="chart-card" aria-labelledby={`speaking-ranking-${measure}`}>
      <div className="section-title">
        <h3 id={`speaking-ranking-${measure}`}>{MEASURE_LABELS[measure]} by justice</h3>
        <span>{Number.isFinite(until) ? `Through ${formatClock(currentTime)}` : 'Full hearing'}</span>
      </div>
      <div className="ranked-bars">
        {stats.map((item) => (
          <div className="ranked-row" key={item.justice}>
            <span className="row-label">{JUSTICE_NAMES[item.justice]}</span>
            <div className="bar-track" style={{ width: `${Math.max(3, (item.total / max) * 100)}%` }}>
              {SPLITS.map((split) => item.splits[split] > 0 && (
                <button
                  className={`bar-segment ${split}`}
                  key={split}
                  type="button"
                  style={{ width: `${(item.splits[split] / item.total) * 100}%` }}
                  title={`${JUSTICE_NAMES[item.justice]} · ${LAWYERS[split]} · ${formatValue(item.splits[split], measure)} ${MEASURE_LABELS[measure].toLowerCase()}`}
                  aria-label={`${JUSTICE_NAMES[item.justice]}, ${LAWYERS[split]}, ${formatValue(item.splits[split], measure)} ${MEASURE_LABELS[measure].toLowerCase()}`}
                />
              ))}
            </div>
            <strong>{formatValue(item.total, measure)}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SpeakingTimeApp({
  turns,
  currentTime,
  onSeek,
  presentation = false,
}: StudioAppProps & {presentation?: boolean}) {
  const [measure, setMeasure] = useState<Measure>('minutes');
  const [scope, setScope] = useState<'whole' | 'playhead'>('whole');
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const until = presentation || scope === 'whole' ? Number.POSITIVE_INFINITY : Math.max(0, currentTime);
  const stats = useMemo(() => speakingStats(turns, measure, until), [measure, turns, until]);
  const max = Math.max(1, ...stats.map((item) => item.total));
  const hearingEnd = Math.max(1, ...turns.map((turn) => turn.end));
  const playheadFraction = Math.min(1, Math.max(0, currentTime / hearingEnd));
  const axisStops = [0, 0.25, 0.5, 0.75, 1].map((fraction) => ({ fraction, label: formatClock(fraction * hearingEnd) }));

  return (
    <div className={`app-layout speaking-time-app analysis-app-shell${presentation ? ' presentation' : ''}`}>
      <header className="app-heading">
        <div><p className="eyebrow">ORAL ARGUMENT · {Math.floor(hearingEnd / 3600)}H {Math.floor((hearingEnd % 3600) / 60)}M</p><h1>Who spoke, and when</h1></div>
        {!presentation && (
          <button className="table-toggle" type="button" aria-pressed={view === 'table'} onClick={() => setView(view === 'chart' ? 'table' : 'chart')}>
            {view === 'chart' ? 'Table view' : 'Chart view'}
          </button>
        )}
      </header>

      {!presentation && (
        <div className="filter-row" aria-label="Speaking time controls">
          <fieldset className="segmented"><legend>Measure</legend>{ALL_MEASURES.map((item) => (
            <button key={item} type="button" aria-pressed={measure === item} onClick={() => setMeasure(item)}>{MEASURE_LABELS[item]}</button>
          ))}</fieldset>
          <fieldset className="segmented"><legend>Range</legend>
            <button type="button" aria-pressed={scope === 'whole'} onClick={() => setScope('whole')}>Whole argument</button>
            <button type="button" aria-pressed={scope === 'playhead'} onClick={() => setScope('playhead')}>To playhead</button>
          </fieldset>
        </div>
      )}

      <div className="legend" aria-label="Lectern legend">
        <span><i className="challengers" />Patterson</span><span><i className="united-states" />Sauer (U.S.)</span>
        <span><i className="respondents" />Prelogar (for the bans)</span><span><i className="rebuttal" />Rebuttal</span>
      </div>

      {presentation ? (
        <div className="presentation-measures">
          {ALL_MEASURES.map((item) => (
            <Ranking key={item} measure={item} turns={turns} until={until} currentTime={currentTime} />
          ))}
        </div>
      ) : (
        <section className="chart-card" aria-labelledby="speaking-ranking-title">
          <div className="section-title"><h3 id="speaking-ranking-title">{MEASURE_LABELS[measure]} by justice</h3><span>{scope === 'whole' ? 'Full hearing' : `Through ${formatClock(currentTime)}`}</span></div>
          {view === 'chart' ? (
            <div className="ranked-bars">
              {stats.map((item) => (
                <div className="ranked-row" key={item.justice}>
                  <span className="row-label">{JUSTICE_NAMES[item.justice]}</span>
                  <div className="bar-track" style={{ width: `${Math.max(3, (item.total / max) * 100)}%` }}>
                    {SPLITS.map((split) => item.splits[split] > 0 && (
                      <button
                        className={`bar-segment ${split}`}
                        key={split}
                        type="button"
                        style={{ width: `${(item.splits[split] / item.total) * 100}%` }}
                        title={`${JUSTICE_NAMES[item.justice]} · ${LAWYERS[split]} · ${formatValue(item.splits[split], measure)} ${MEASURE_LABELS[measure].toLowerCase()}`}
                        aria-label={`${JUSTICE_NAMES[item.justice]}, ${LAWYERS[split]}, ${formatValue(item.splits[split], measure)} ${MEASURE_LABELS[measure].toLowerCase()}`}
                      />
                    ))}
                  </div>
                  <strong>{formatValue(item.total, measure)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="table-wrap"><table><thead><tr><th>Justice</th>{SPLITS.map((split) => <th key={split}>{LAWYERS[split]}</th>)}<th>Total</th></tr></thead>
              <tbody>{stats.map((item) => <tr key={item.justice}><th>{JUSTICE_NAMES[item.justice]}</th>{SPLITS.map((split) => <td key={split}>{formatValue(item.splits[split], measure)}</td>)}<td>{formatValue(item.total, measure)}</td></tr>)}</tbody>
            </table></div>
          )}
        </section>
      )}

      {!presentation && (
      <section className="chart-card timeline-card" aria-labelledby="timeline-title">
        <div className="section-title"><h3 id="timeline-title">When each justice spoke</h3><span>Click a block to play</span></div>
        {view === 'chart' ? (
          <div className="timeline" style={{ '--playhead-f': playheadFraction } as CSSProperties}>
            <div className="timeline-axis">{axisStops.map((stop) => <span key={stop.fraction}>{stop.label}</span>)}</div>
            {JUSTICES.map((justice) => <div className="timeline-row" key={justice}>
              <span>{JUSTICE_NAMES[justice]}</span><div className="timeline-track">
                {turns.map((turn, index) => turn.speaker === justice && turn.start <= until && safeDuration(turn, until) > 0 ? (
                  <button key={index} type="button" className={`timeline-block ${lecternForIndex(index)}`} style={{ left: `${(turn.start / hearingEnd) * 100}%`, width: `${Math.max(.22, (safeDuration(turn, until) / hearingEnd) * 100)}%` }} onClick={() => onSeek(turn.start)} title={`${JUSTICE_NAMES[justice]} at ${formatClock(turn.start)} · ${turn.page_line}`} aria-label={`Play ${JUSTICE_NAMES[justice]} at ${formatClock(turn.start)}, page ${turn.page_line}`} />
                ) : null)}
              </div>
            </div>)}
          </div>
        ) : <p className="table-note">The table above contains every plotted value. Timeline blocks remain available in chart view.</p>}
      </section>
      )}
    </div>
  );
}
