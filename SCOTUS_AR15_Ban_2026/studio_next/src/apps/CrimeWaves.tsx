import {type PointerEvent, useEffect, useState} from 'react';

/** Year, plotted value, and the real figure when the plotted value is a percent. */
type Point = [number, number, string?];
type Panel = {title: string; x: string; y: string; r: number; slope: number; start: number; points: [number, number, string][]};
export type CrimeChart = {
  id: string; tab: string; title: string; unit: string; note: string;
  series: {name: string; color: string; points: Point[]}[];
  bands: [number, number, string][];
  panels?: Panel[];
  bars?: [string, number][];
  sources: [string, string][];
};

const W = 960, H = 470, LEFT = 76, RIGHT = 30, TOP = 40, BOTTOM = 40;

/** Round tick steps, about five of them. */
export function ticks(max: number) {
  const raw = max / 5;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * base).find((s) => s >= raw)!;
  return Array.from({length: Math.ceil(max / step) + 1}, (_, i) => +(i * step).toFixed(6));
}

const show = (v: number) => (v >= 1000 ? v.toLocaleString() : String(v));

function LineChart({chart, presentation = false}: {chart: CrimeChart; presentation?: boolean}) {
  const [year, setYear] = useState<number | null>(null);
  const all = chart.series.flatMap((s) => s.points);
  const first = Math.min(...all.map((p) => p[0])), last = Math.max(...all.map((p) => p[0]));
  const yTicks = ticks(Math.max(...all.map((p) => p[1])));
  const top = yTicks[yTicks.length - 1];
  const x = (v: number) => LEFT + ((v - first) / (last - first)) * (W - LEFT - RIGHT);
  const y = (v: number) => H - BOTTOM - (v / top) * (H - TOP - BOTTOM);
  const gap = last - first > 90 ? 20 : last - first > 40 ? 10 : 5;
  const xTicks = Array.from({length: Math.floor(last / gap) - Math.ceil(first / gap) + 1}, (_, i) => (Math.ceil(first / gap) + i) * gap);
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (presentation) return;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse()).x;
    setYear(Math.max(first, Math.min(last, Math.round(first + ((at - LEFT) / (W - LEFT - RIGHT)) * (last - first)))));
  };
  const shownYear = presentation ? null : year;
  return (
    <>
      <div className="crime-legend" role="status">
        <strong>{shownYear ?? `${first}–${last}`}</strong>
        {chart.series.map((s) => {
          const p = shownYear === null ? undefined : s.points.find((q) => q[0] === shownYear);
          return <span key={s.name}><i style={{background: s.color}} />{s.name}{p && <b>{p[2] ?? show(p[1])}</b>}</span>;
        })}
      </div>
      <svg className="crime-canvas" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${chart.title}, ${chart.unit}`} onPointerMove={move} onPointerLeave={() => setYear(null)}>
        {chart.bands.map(([a, b, label]) => (
          <g key={label}>
            <rect x={x(a)} y={TOP} width={x(b) - x(a)} height={H - TOP - BOTTOM} className="crime-band" />
            <text x={(x(a) + x(b)) / 2} y={TOP - (label === 'Federal rifle ban' && chart.bands.length > 1 ? 22 : 6)} textAnchor="middle">{label}</text>
          </g>
        ))}
        {yTicks.map((t) => <g key={t}><path d={`M${LEFT} ${y(t)}H${W - RIGHT}`} className="crime-grid" /><text x={LEFT - 10} y={y(t) + 5} textAnchor="end">{show(t)}</text></g>)}
        {xTicks.map((t) => <text key={t} x={x(t)} y={H - 14} textAnchor="middle">{t}</text>)}
        {chart.series.map((s) => <path key={s.name} d={'M' + s.points.map((p) => `${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L')} fill="none" stroke={s.color} strokeWidth={3} strokeLinejoin="round" />)}
        {shownYear !== null && <path d={`M${x(shownYear)} ${TOP}V${H - BOTTOM}`} className="crime-cursor" />}
        {shownYear !== null && chart.series.map((s) => {
          const p = s.points.find((q) => q[0] === shownYear);
          return p && <circle key={s.name} cx={x(p[0])} cy={y(p[1])} r={6} fill={s.color} stroke="#102437" strokeWidth={2} />;
        })}
      </svg>
    </>
  );
}

function Bars({bars}: {bars: [string, number][]}) {
  const top = Math.max(...bars.map((b) => b[1]));
  return (
    <dl className="crime-bars">
      {bars.map(([name, value]) => <div key={name}><dt>{name}</dt><dd><meter min={0} max={top} value={value} /><b>{value}</b></dd></div>)}
    </dl>
  );
}

/** Each dot is a place. The line is the best fit. */
function Fits({panels}: {panels: Panel[]}) {
  return (
    <div className="crime-fits">
      {panels.map((p, i) => {
        const right = Math.max(...p.points.map((q) => q[0])), top = Math.max(...p.points.map((q) => q[1]));
        const x = (v: number) => 14 + (v / right) * 292, y = (v: number) => 178 - (v / top) * 148;
        // Draw the fit only where there are dots, and never below zero.
        const left = Math.max(Math.min(...p.points.map((q) => q[0])), p.slope > 0 ? -p.start / p.slope : 0);
        return (
          <figure key={i}>
            <figcaption><span>{p.title}</span><b>R {p.r.toFixed(2)}</b></figcaption>
            <svg viewBox="0 0 320 212" role="img" aria-label={`${p.title}: ${p.x} against ${p.y}, R ${p.r}`}>
              <path d="M14 26V178H310" className="crime-axis" />
              {p.points.map((q) => <circle key={q[2]} cx={x(q[0])} cy={y(q[1])} r={4}><title>{`${q[2]}: ${q[0]}, ${q[1]}`}</title></circle>)}
              <path d={`M${x(left)} ${y(p.start + p.slope * left)}L${x(right)} ${y(p.start + p.slope * right)}`} className="crime-fit" />
              <text x={162} y={202} textAnchor="middle">{p.x}</text>
              <text x={14} y={14}>{p.y}</text>
            </svg>
          </figure>
        );
      })}
    </div>
  );
}

function ChartTable({chart}: {chart: CrimeChart}) {
  if (chart.bars) {
    return <div className="crime-table"><table><thead><tr><th>Cause</th><th>Points</th></tr></thead>
      <tbody>{chart.bars.map(([name, value]) => <tr key={name}><th>{name}</th><td>{value}</td></tr>)}</tbody></table></div>;
  }
  if (chart.panels) {
    return <div className="crime-table"><table><thead><tr><th>Comparison</th><th>Against</th><th>R</th></tr></thead>
      <tbody>{chart.panels.map((p, i) => <tr key={i}><th>{p.title}</th><td>{p.y}</td><td>{p.r.toFixed(2)}</td></tr>)}</tbody></table></div>;
  }
  const years = [...new Set(chart.series.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
  return (
    <div className="crime-table"><table>
      <thead><tr><th>Year</th>{chart.series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
      <tbody>{years.map((year) => <tr key={year}><th>{year}</th>{chart.series.map((s) => <td key={s.name}>{((p) => p && (p[2] ?? show(p[1])))(s.points.find((q) => q[0] === year))}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

export function CrimeWavesApp({
  presentation = false,
  initialView = 'waves',
}: {
  presentation?: boolean;
  /** Chart id to open on (e.g. `fits` for the correlation panels). */
  initialView?: string;
} = {}) {
  const [charts, setCharts] = useState<CrimeChart[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [id, setId] = useState(initialView);
  const [table, setTable] = useState(false);
  useEffect(() => {
    fetch('/data/crime.json').then((r) => (r.ok ? r.json() : Promise.reject())).then(setCharts, () => setFailed(true));
  }, []);
  useEffect(() => {
    if (presentation) {
      setId(initialView);
      setTable(false);
    }
  }, [presentation, initialView]);
  const chart = charts?.find((c) => c.id === id) ?? charts?.[0];
  if (!charts || !chart) return <p className="analysis-app-shell" role="status">{failed ? 'The charts did not load.' : 'Loading the charts…'}</p>;
  return (
    <div className={`analysis-app-shell maps-app${presentation ? ' presentation' : ''}`}>
      <header className="app-heading">
        <div><p className="eyebrow">{chart.unit.toUpperCase()}</p><h1>{chart.title}</h1></div>
        {!presentation && (
          <button className="table-toggle" type="button" aria-pressed={table} onClick={() => setTable(!table)}>{table ? 'Chart' : 'Table'}</button>
        )}
      </header>
      {!presentation && (
        <div className="filter-row"><fieldset className="segmented"><legend>Chart</legend>{charts.map((c) => (
          <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setId(c.id)}>{c.tab}</button>
        ))}</fieldset></div>
      )}
      {table ? <ChartTable chart={chart} /> : chart.panels ? <Fits panels={chart.panels} /> : chart.bars ? <Bars bars={chart.bars} /> : <LineChart key={chart.id} chart={chart} presentation={presentation} />}
      <p className="maps-note crime-note">{chart.note}</p>
      <p className="maps-note">Sources: {chart.sources.map(([name, url], i) => <span key={name}>{i > 0 && ', '}<a href={url} target="_blank" rel="noreferrer">{name}</a></span>)}</p>
    </div>
  );
}
