import React from 'react';
import {sourceById} from './config';
import rowsJson from './leadCities.json';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {WordInterval} from './types';

type Place = {
  place: string;
  n: number;
  rLead: number;
  rPoverty: number;
  leadAlone: number;
  povertyAlone: number;
  both: number;
  leadYears: [number, number];
  violenceYears: [number, number];
};

const PLACES = rowsJson as Place[];
const placeByName = (name: string) => PLACES.find((row) => row.place === name)!;

const LEAD = '#f0a93c';
const POVERTY = '#8fb3d1';
const PLOT_W = 884;
const ROW_H = 48;
const BAR_H = 10;
const BAR_GAP = 4;
const BAR_Y = (ROW_H - (BAR_H * 2 + BAR_GAP)) / 2;
const TIMELINE_COLUMNS = '312px 884px 440px';
const YEAR0 = 1995;
const YEAR1 = 2026;

export type LeadChart = 'lead-cities' | 'lead-both' | 'lead-dates';

type ChartProps = {mode: LeadChart; ms: number; words: WordInterval[]; tokens: string[]};

const formatR = (value: number) => (value < 0 ? `\u2212${Math.abs(value).toFixed(2)}` : value.toFixed(2));
const formatPct = (value: number) => `${Math.round(value * 100)}%`;
const grow = (ms: number, at: number) => ease((ms - at) / 700);
const openAt = (ms: number, at: number) => at === 0 || ms >= at;

function Swatch({color, label, faint = false}: {color: string; label: string; faint?: boolean}) {
  return (
    <span>
      <i style={{background: color, opacity: faint ? 0.45 : 1}} />
      {label}
    </span>
  );
}

function Frame({
  ms,
  title,
  status,
  legend,
  children,
}: React.PropsWithChildren<{ms: number; title: string; status: string; legend: React.ReactNode}>) {
  return (
    <Desktop
      workspace="tests"
      status={status}
      source={sourceById('lead_gun_cities')}
      footerMeta={{eyebrow: 'LEAD TESTS AND SHOOTINGS', title: 'Lead and gun violence', detail: '2 things that move together can have another cause.'}}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title="lead_cities.chart" enterAt={0} enterMode="scan" active>
          <Column gap={4} grow>
            <Cell id="lead-title">
              <FitText scene="crime" text={title} maxWidth={1600} maxHeight={44} size={34} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            <Cell id="lead-legend">
              <div className="crime-legend">{legend}</div>
            </Cell>
            {children}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

function Bar({name, width, height, fill, opacity = 1}: {name?: string; width: number; height: number; fill: string; opacity?: number}) {
  return (
    <svg viewBox="0 0 900 40" width="100%" height={height} preserveAspectRatio="none" aria-hidden="true">
      <rect data-bar={name} width={width} height={40} rx={4} fill={fill} fillOpacity={opacity} />
    </svg>
  );
}

const COMPARE: {place: string; phrase: string | null; red?: boolean}[] = [
  {place: 'Chicago', phrase: null},
  {place: 'Milwaukee', phrase: 'Milwaukee scores'},
  {place: 'Philadelphia', phrase: 'Philadelphia scores'},
  {place: 'Minneapolis', phrase: 'Minneapolis scores'},
  {place: 'New York City', phrase: 'New York and Detroit'},
  {place: 'Detroit', phrase: 'New York and Detroit', red: true},
  {place: 'US states', phrase: 'Across the states'},
  {place: 'US counties', phrase: 'across counties'},
];

function CompareChart({ms, words, tokens}: Omit<ChartProps, 'mode'>) {
  return (
    <Frame
      ms={ms}
      title="Lead vs poverty: how well each tracks gun violence"
      status="0 to 1"
      legend={<><Swatch color={LEAD} label="childhood lead" /><Swatch color={POVERTY} label="poverty" /></>}
    >
      {COMPARE.map((row) => {
        const at = row.phrase ? phraseAt(tokens, words, row.phrase) : 0;
        const open = openAt(ms, at);
        const scale = grow(ms, at);
        const data = placeByName(row.place);
        const leadWidth = Math.max(0, data.rLead) * 900 * scale;
        return (
          <Cell id={`lead-r-${row.place}`} key={row.place} revealAt={row.phrase ? at : undefined} ms={ms}>
            <Row columns="336px 1fr 120px 1fr 120px" gap={14} align="center">
              <span className={row.red ? 'map-label card-heading red' : 'map-label'}>{row.place}</span>
              <Bar name={open ? `${row.place} lead` : undefined} width={leadWidth} height={18} fill={LEAD} />
              <span className="map-label">{open ? formatR(data.rLead) : '\u00a0'}</span>
              <Bar name={open ? `${row.place} poverty` : undefined} width={Math.max(0, data.rPoverty) * 900 * scale} height={18} fill={POVERTY} />
              <span className="map-label">{open ? formatR(data.rPoverty) : '\u00a0'}</span>
            </Row>
          </Cell>
        );
      })}
    </Frame>
  );
}

const BOTH: {place: string; phrase: string; red?: boolean}[] = [
  {place: 'Chicago', phrase: 'In Chicago, the two explain'},
  {place: 'Milwaukee', phrase: 'In Milwaukee and New York'},
  {place: 'New York City', phrase: 'In Milwaukee and New York'},
  {place: 'Philadelphia', phrase: 'In Philadelphia and across the states'},
  {place: 'US states', phrase: 'In Philadelphia and across the states'},
  {place: 'Detroit', phrase: 'Detroit is the outlier', red: true},
];

function BothChart({ms, words, tokens}: Omit<ChartProps, 'mode'>) {
  return (
    <Frame
      ms={ms}
      title="Lead and poverty together"
      status="0 to 100%"
      legend={<><Swatch color={LEAD} label="lead alone" faint /><Swatch color={POVERTY} label="poverty alone" /><Swatch color={LEAD} label="together" /></>}
    >
      {BOTH.map((row) => {
        const at = phraseAt(tokens, words, row.phrase);
        const open = openAt(ms, at);
        const scale = grow(ms, at);
        const data = placeByName(row.place);
        return (
          <Cell id={`lead-both-${row.place}`} key={row.place} revealAt={at} ms={ms}>
            <Row columns="336px 0.75fr 96px 0.75fr 96px 1.2fr 108px" gap={12} align="center">
              <span className={row.red ? 'map-label card-heading red' : 'map-label'}>{row.place}</span>
              <Bar name={open ? `${row.place} lead` : undefined} width={data.leadAlone * 900 * scale} height={16} fill={LEAD} opacity={0.4} />
              <span className="map-label">{open ? formatPct(data.leadAlone) : '\u00a0'}</span>
              <Bar name={open ? `${row.place} poverty` : undefined} width={data.povertyAlone * 900 * scale} height={16} fill={POVERTY} />
              <span className="map-label">{open ? formatPct(data.povertyAlone) : '\u00a0'}</span>
              <Bar name={open ? `${row.place} both` : undefined} width={data.both * 900 * scale} height={32} fill={LEAD} />
              <span className="map-label">{open ? formatPct(data.both) : '\u00a0'}</span>
            </Row>
          </Cell>
        );
      })}
    </Frame>
  );
}

const WHEN: {place: string; phrase: string; red?: boolean}[] = [
  {place: 'Chicago', phrase: 'Chicago is the only city'},
  {place: 'Philadelphia', phrase: 'The other cities'},
  {place: 'New York City', phrase: 'The other cities'},
  {place: 'Milwaukee', phrase: 'The other cities'},
  {place: 'Minneapolis', phrase: 'The other cities'},
  {place: 'Detroit', phrase: "Detroit's blood tests", red: true},
];

const inset = 28;
const span = PLOT_W - inset * 2;
const xYear = (year: number) => inset + ((year - YEAR0) / (YEAR1 - YEAR0)) * span;

function band(a: number, b: number): {x: number; w: number} {
  if (a === b) {
    const yearW = xYear(a + 1) - xYear(a);
    const w = Math.max(12, yearW * 0.5);
    return {x: xYear(a) - w / 2, w};
  }
  return {x: xYear(a), w: Math.max(8, xYear(b) - xYear(a))};
}

function Axis() {
  const labels = [1995, 2000, 2005, 2010, 2015, 2020, 2026];
  const ticks = Array.from({length: YEAR1 - YEAR0 + 1}, (_, i) => YEAR0 + i);
  return (
    <Row columns={TIMELINE_COLUMNS} gap={10} align="end">
      <span />
      <svg viewBox={`0 0 ${PLOT_W} 40`} width={PLOT_W} height={40} aria-hidden="true">
        <path d={`M${xYear(YEAR0)} 8 H${xYear(YEAR1)}`} stroke="rgba(232, 201, 155, .35)" strokeWidth={2} />
        {ticks.map((year) => (
          <path key={year} d={`M${xYear(year)} 4 V12`} stroke="rgba(232, 201, 155, .45)" strokeWidth={year % 5 === 0 || year === YEAR1 ? 2 : 1} />
        ))}
        {labels.map((year) => (
          <text key={year} x={xYear(year)} y={34} textAnchor={year === YEAR0 ? 'start' : year === YEAR1 ? 'end' : 'middle'} className="crime-text">{year}</text>
        ))}
      </svg>
      <span />
    </Row>
  );
}

function DatesChart({ms, words, tokens}: Omit<ChartProps, 'mode'>) {
  return (
    <Frame
      ms={ms}
      title="When lead was measured, and when the shootings happened"
      status="1995 to 2026"
      legend={<><Swatch color={LEAD} label="childhood lead" /><Swatch color={POVERTY} label="shootings" /></>}
    >
      <Cell id="lead-axis">
        <Axis />
      </Cell>
      {WHEN.map((row) => {
        const at = phraseAt(tokens, words, row.phrase);
        const open = openAt(ms, at);
        const scale = grow(ms, at);
        const data = placeByName(row.place);
        const lead = band(data.leadYears[0], data.leadYears[1]);
        const violence = band(data.violenceYears[0], data.violenceYears[1]);
        const gap = row.place === 'Chicago';
        const xGap0 = xYear(2003);
        const xGap1 = xYear(2021);
        const gapMid = (xGap0 + xGap1) / 2;
        return (
          <Cell id={`lead-when-${row.place}`} key={row.place} revealAt={at} ms={ms}>
            <Row columns={TIMELINE_COLUMNS} gap={10} align="center">
              <span className={row.red ? 'map-label card-heading red' : 'map-label'}>{row.place}</span>
              <svg viewBox={`0 0 ${PLOT_W} ${ROW_H}`} width={PLOT_W} height={ROW_H} role="img" aria-label={row.place}>
                {gap && open && (
                  <g>
                    <path d={`M${xGap0} ${BAR_Y} V5 H${xGap1} V${BAR_Y}`} fill="none" stroke={LEAD} strokeWidth={1.5} />
                    <text x={gapMid} y={34} textAnchor="middle" className="crime-text">18-year gap</text>
                  </g>
                )}
                {row.red && open && <text x={lead.x + lead.w + 10} y={BAR_Y + BAR_H + 4} textAnchor="start" className="crime-text">2017</text>}
                <rect data-bar={open ? `${row.place} lead` : undefined} x={lead.x} y={BAR_Y} width={lead.w * scale} height={BAR_H} rx={3} fill={LEAD} />
                <rect data-bar={open ? `${row.place} shootings` : undefined} x={violence.x} y={BAR_Y + BAR_H + BAR_GAP} width={violence.w * scale} height={BAR_H} rx={3} fill={POVERTY} />
              </svg>
              {row.red && open ? (
                <FitText scene="crime" text="lead tested after the shootings" maxWidth={428} maxHeight={34} size={28} family="sans" weight={600} lineHeight={1.15} className="card-heading red" />
              ) : <span />}
            </Row>
          </Cell>
        );
      })}
    </Frame>
  );
}

export function LeadCitiesScene({mode, ms, words, tokens}: ChartProps) {
  if (mode === 'lead-dates') return <DatesChart ms={ms} words={words} tokens={tokens} />;
  if (mode === 'lead-both') return <BothChart ms={ms} words={words} tokens={tokens} />;
  return <CompareChart ms={ms} words={words} tokens={tokens} />;
}
