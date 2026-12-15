import {type PointerEvent, useEffect, useRef, useState} from 'react';
import us from './usCities.json';

export type CityMap = {
  city: string;
  width: number;
  height: number;
  survey: string;
  unit: string;
  source: [string, string];
  /** C and D areas against the rest: [times as many, low, high] with a 95% range. */
  model: Record<'alone' | 'poverty' | 'race', [number, number, number]>;
  years: number[];
  areas: {grade: string; label: string; d: string}[];
  tracts: {d: string; poverty: number | null; black: number | null}[];
  shootings: [number, number, number, string][];
  population: Record<string, number>;
  /** Children's blood lead tests, shown under the shootings 22 years later. */
  lead?: {
    tested: [number, number];
    years: number[];
    groups: {label: string; lead: number; count: number; rate: number}[];
    /** Times as many shootings for every 10 more children in 100 with high lead. */
    model: CityMap['model'];
    areas: {name: string; lead: number; d: string}[];
  };
};

// The survey's green, blue, yellow and red, tuned for the dark theme.
const GRADES = [
  {id: 'A', name: 'A · Best', color: '#76a865'},
  {id: 'B', name: 'B · Still desirable', color: '#7cb5bd'},
  {id: 'C', name: 'C · Declining', color: '#f2d34f'},
  {id: 'D', name: 'D · Hazardous', color: '#e0545c'},
];
const color = (grade: string) => GRADES.find((g) => g.id === grade)?.color ?? '#8b98a3';
const CITIES = {chicago: 'Chicago', boston: 'Boston', new_york: 'New York', philadelphia: 'Philadelphia', baltimore: 'Baltimore'} as const;
const LAYERS = {redlining: 'Redlining', lead: 'Child lead', poverty: 'Poverty today', black: 'Black residents today', none: 'Plain map'} as const;
type Layer = keyof typeof LAYERS;

/** Shootings per 10,000 residents per year. Grades A and B are joined: A alone holds only five shootings. */
export function shootingRates(map: CityMap, year: number | null) {
  const years = year ? 1 : map.years.length;
  return [['A', 'B'], ['C'], ['D']].map((grades) => {
    const count = map.shootings.filter((s) => grades.includes(s[3]) && (!year || s[2] === year)).length;
    const people = grades.reduce((sum, g) => sum + map.population[g], 0);
    return {grade: grades.join('+'), color: color(grades[0]), count, rate: (count / people / years) * 10000};
  });
}

/** What the numbers say once today's poverty, and then race, are counted. */
export function finding(map: CityMap, layer: string = 'redlining') {
  if (layer === 'lead' && map.lead) {
    const m = map.lead.model;
    return `For every 10 more children in 100 who tested high, there are ${m.alone[0].toFixed(1)} times the shootings 22 years later. At the same poverty and share of Black residents, it is still ${m.race[0].toFixed(1)} times. This is a link. It can't prove the cause.`;
  }
  const gap = ([times, low]: [number, number, number]) => (low > 1 ? `${times.toFixed(1)} times the shootings` : 'no clear difference');
  return `At the same poverty level today, C and D areas have ${gap(map.model.poverty)}. At the same poverty and the same share of Black residents: ${gap(map.model.race)}.`;
}

type City = keyof typeof CITIES;
// Four of the cities sit close together, so each label gets its own line at the side.
const LABELS: Record<City, {x: number; y: number}> = {
  chicago: {x: 560, y: 130}, boston: {x: 1010, y: 130}, new_york: {x: 1010, y: 200}, philadelphia: {x: 1010, y: 270}, baltimore: {x: 1010, y: 340},
};

function CityPicker({onPick}: {onPick: (city: City) => void}) {
  return (
    <div className="analysis-app-shell maps-app">
      <header className="app-heading"><div><p className="eyebrow">CLICK A CITY</p><h1>Redlining and gun violence</h1></div></header>
      <svg className="maps-us" viewBox={`0 0 1290 ${us.height}`} role="group" aria-label="Choose a city">
        <path d={us.land} className="maps-us-land" />
        <path d={us.states} className="maps-us-states" />
        {(Object.keys(CITIES) as City[]).map((id) => {
          const {x, y, d} = us.cities[id];
          const label = LABELS[id];
          return (
            <g key={id} className="maps-us-city" role="button" tabIndex={0} aria-label={CITIES[id]} onClick={() => onPick(id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(id); } }}>
              <path d={`M${x} ${y}L${label.x - 8} ${label.y}`} className="maps-us-line" />
              <circle cx={x} cy={y} r={id === 'chicago' ? 22 : 12} />
              <path d={d} className="maps-us-area" />
              <rect x={label.x - 8} y={label.y - 26} width={CITIES[id].length * 19 + 34} height={52} rx={12} />
              <text x={label.x + 8} y={label.y + 9}>{CITIES[id]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Opens the city named in the line that is playing. A click still picks any city until another one is named. */
export function MapsApp({said = ''}: {said?: string}) {
  const [city, setCity] = useState<City | null>(null);
  const named = (Object.keys(CITIES) as City[]).filter((id) => said.includes(CITIES[id])).sort((a, b) => said.indexOf(CITIES[a]) - said.indexOf(CITIES[b]))[0];
  useEffect(() => { if (named) setCity(named); }, [named, said]);
  return city ? <CityView key={city} city={city} onBack={() => setCity(null)} /> : <CityPicker onPick={setCity} />;
}

function CityView({city, onBack}: {city: City; onBack: () => void}) {
  const [map, setMap] = useState<CityMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [layer, setLayer] = useState<Layer>('redlining');
  const [strength, setStrength] = useState(85);
  const [shots, setShots] = useState(true);
  const [year, setYear] = useState<number | null>(null);
  const [view, setView] = useState({x: 0, y: 0, zoom: 1});
  const drag = useRef<{x: number; y: number; from: typeof view; scale: number} | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/data/map_${city}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then(
      (next: CityMap) => { if (live) setMap(next); },
      () => { if (live) setFailed(true); },
    );
    return () => { live = false; };
  }, [city]);
  if (!map) return <p className="analysis-app-shell" role="status">{failed ? 'The map data did not load.' : 'Loading the map…'}</p>;

  const zoomTo = (zoom: number) => setView((v) => {
    const next = Math.max(1, Math.min(8, zoom));
    const w = map.width, h = map.height;
    return clamp({x: v.x + w / v.zoom / 2 - w / next / 2, y: v.y + h / v.zoom / 2 - h / next / 2, zoom: next});
  });
  const clamp = (v: typeof view) => ({
    zoom: v.zoom,
    x: Math.max(0, Math.min(map.width * (1 - 1 / v.zoom), v.x)),
    y: Math.max(0, Math.min(map.height * (1 - 1 / v.zoom), v.y)),
  });
  const down = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    drag.current = {x: e.clientX, y: e.clientY, from: view, scale: map.width / view.zoom / box.width};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (d) setView(clamp({...d.from, x: d.from.x - (e.clientX - d.x) * d.scale, y: d.from.y - (e.clientY - d.y) * d.scale}));
  };
  const up = () => { drag.current = null; };

  const lead = layer === 'lead' ? map.lead : undefined;
  const years = lead?.years ?? map.years;
  const rates = lead
    ? lead.groups.map((g, i) => ({grade: ['Low', 'Mid', 'High'][i], color: '#f0a93c', count: g.count, rate: g.rate}))
    : shootingRates(map, year);
  const top = Math.max(...rates.map((r) => r.rate));
  const shown = map.shootings.filter((s) => (year ? s[2] === year : years.includes(s[2])));
  const opacity = strength / 100;
  // Thousands of dots go into 40 see-through groups, so places with more shootings look brighter.
  const many = shown.length > 2500;
  const dots: string[] = Array(many ? 40 : 1).fill('');
  shown.forEach(([x, y], i) => { dots[i % dots.length] += `M${x} ${y}h0`; });

  return (
    <div className="analysis-app-shell maps-app">
      <header className="app-heading">
        <div><p className="eyebrow">{lead ? `${lead.tested[0]}–${lead.tested[1]} LEAD TESTS` : `${map.survey} REDLINING SURVEY`} · {years[0]}–{years[years.length - 1]} SHOOTINGS</p><h1>{map.city}</h1></div>
      </header>
      <div className="filter-row" aria-label="Map controls">
        <button type="button" className="table-toggle" onClick={onBack}>‹ All cities</button>
        <fieldset className="segmented"><legend>Map layer</legend>{(Object.keys(LAYERS) as Layer[]).filter((id) => id !== 'lead' || map.lead).map((id) => (
          <button key={id} type="button" aria-pressed={layer === id} onClick={() => { setLayer(id); setYear(null); }}>{LAYERS[id]}</button>
        ))}</fieldset>
        <fieldset className="segmented"><legend>Shootings</legend>
          <button type="button" aria-pressed={shots} onClick={() => setShots(!shots)}>Shootings</button>
        </fieldset>
      </div>
      <div className="maps-body">
        <svg
          className="maps-canvas"
          viewBox={`${view.x} ${view.y} ${map.width / view.zoom} ${map.height / view.zoom}`}
          role="img"
          aria-label={`Map of ${map.city}: ${LAYERS[layer]}${shots ? `, with ${shown.length} shootings` : ''}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          onWheel={(e) => zoomTo(view.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))}
        >
          {map.tracts.map((t, i) => {
            const value = layer === 'poverty' ? t.poverty : layer === 'black' ? t.black : null;
            return <path key={i} d={t.d} fill={value === null ? '#1b3347' : '#f0a93c'} fillOpacity={value === null ? 1 : Math.min(1, value * (layer === 'poverty' ? 2 : 1.2)) * opacity} stroke="#33506a" strokeWidth={1 / view.zoom} />;
          })}
          {layer === 'redlining' && map.areas.map((a, i) => (
            <path key={i} d={a.d} fill={color(a.grade)} fillOpacity={opacity} stroke="#07131f" strokeWidth={1.5 / view.zoom}><title>{a.label}</title></path>
          ))}
          {lead?.areas.map((a) => (
            <path key={a.name} d={a.d} fill="#f0a93c" fillOpacity={Math.min(1, a.lead * 4.5) * opacity} stroke="#33506a" strokeWidth={1.5 / view.zoom}><title>{`${a.name}: ${Math.round(a.lead * 100)} in 100 children tested high`}</title></path>
          ))}
          {shots && <path d={dots.join('')} stroke="#07131f" strokeOpacity={many ? 0.55 : 1} strokeWidth={(many ? 5.5 : 10) / Math.sqrt(view.zoom)} strokeLinecap="round" />}
          {shots && dots.map((d, i) => <path key={i} d={d} stroke="#ffffff" strokeOpacity={many ? 0.4 : 1} strokeWidth={(many ? 3.4 : 6) / Math.sqrt(view.zoom)} strokeLinecap="round" />)}
        </svg>
        <div className="maps-side">
          <div className="maps-zoom">
            <button type="button" className="table-toggle" aria-label="Zoom out" onClick={() => zoomTo(view.zoom / 1.5)}>−</button>
            <button type="button" className="table-toggle" aria-label="Zoom in" onClick={() => zoomTo(view.zoom * 1.5)}>+</button>
            <button type="button" className="table-toggle" onClick={() => setView({x: 0, y: 0, zoom: 1})}>Whole city</button>
          </div>
          <label className="maps-field">Layer strength<input type="range" min={10} max={100} value={strength} disabled={layer === 'none'} onChange={(e) => setStrength(Number(e.target.value))} /></label>
          {!lead && <label className="maps-field">Year<select value={year ?? ''} onChange={(e) => setYear(e.target.value ? Number(e.target.value) : null)}>
            <option value="">All years</option>{years.map((y) => <option key={y}>{y}</option>)}
          </select></label>}
          {layer === 'redlining' && <ul className="maps-key">{GRADES.map((g) => <li key={g.id}><i style={{background: g.color}} />{g.name}</li>)}<li><i style={{background: color('')}} />Not graded</li></ul>}
          {(layer === 'poverty' || layer === 'black') && <p className="maps-note">Brighter means a higher share of residents.</p>}
          {lead && <p className="maps-note">Brighter means more children tested high for lead. Neighborhoods are split into three equal groups below.</p>}
          <section className="chart-card" aria-label="Shooting rates">
            <div className="section-title"><h3>Shootings per 10,000 people a year</h3></div>
            {rates.map((r) => (
              <div className="maps-rate" key={r.grade} title={`${r.count} shootings`}>
                <span>{r.grade}</span><div><i style={{background: r.color, width: `${(r.rate / top) * 100}%`}} /></div><strong>{r.rate.toFixed(r.rate < 10 ? 2 : 1)}</strong>
              </div>
            ))}
          </section>
          <p className="maps-note">{finding(map, layer)}</p>
          <p className="maps-note">Counts {map.unit}. Sources: <a href={map.source[1]} target="_blank" rel="noreferrer">{map.source[0]}</a>, {lead
            ? <a href="https://data.cityofchicago.org/d/v2z5-jyrq" target="_blank" rel="noreferrer">Chicago lead tests</a>
            : <a href="https://dsl.richmond.edu/panorama/redlining/" target="_blank" rel="noreferrer">Mapping Inequality</a>}, Census.</p>
        </div>
      </div>
    </div>
  );
}
