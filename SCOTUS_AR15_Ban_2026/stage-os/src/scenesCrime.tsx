import React from 'react';
import {sourceById} from './config';
import chartsJson from './crimeCharts.json';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import {LeadCitiesScene, type LeadChart} from './scenesLeadCities';
import type {Interjection, WordInterval} from './types';

type Series = {name: string; color: string; points: (number | string)[][]};
type Chart = {id: string; title: string; unit: string; series: Series[]; bands: (number | string)[][]; panels?: {title: string; r: number}[]; bars?: [string, number][]};
const charts = chartsJson as unknown as Chart[];

// The first words of each line, and the chart it talks over. A second chart takes over at its phrase.
const LINES: {match: string; chart: string; then?: [string, string]}[] = [
  {match: 'Justice Kavanaugh just mentioned the murders', chart: 'waves'},
  {match: 'Why did homicide surge in both eras', chart: 'waves'},
  {match: "Let's look at who paid the heaviest price", chart: 'youth'},
  {match: 'Street markets hit that generation', chart: 'lead'},
  {match: 'So what tracks gun violence best', chart: 'fits'},
  {match: "Let's take that gun-law question", chart: 'levitt'},
  {match: "Now let's step away from street markets", chart: 'partners', then: ['The relationship mattered', 'relationship']},
  {match: 'Here is the strongest reply', chart: 'weapon'},
  {match: 'Chicago is one city', chart: 'lead-cities'},
  {match: "Let's put lead and poverty together", chart: 'lead-both', then: ["Let's look at the dates", 'lead-dates']},
];
const FIT_PHRASES = ['childhood lead scores', 'poverty scores point seven nine', 'Redlining counts areas', 'Poverty scores point seven two', 'Weak gun laws score'];

const LEVITT_PHRASES = ['Gun control laws got zero', 'Concealed carry laws', 'more prison', 'legal abortion', 'the end of the crack', 'more police'];

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

function Lines({chart, drawn}: {chart: Chart; drawn: number}) {
  const W = 1640, H = 400, x0 = 110, x1 = W - 60, y0 = 48, y1 = H - 50;
  const all = chart.series.flatMap((s) => s.points as [number, number][]);
  const first = Math.min(...all.map((p) => p[0])), last = Math.max(...all.map((p) => p[0]));
  const top = Math.max(...all.map((p) => p[1])) * 1.05;
  const x = (v: number) => x0 + ((v - first) / (last - first)) * (x1 - x0);
  const y = (v: number) => y1 - (v / top) * (y1 - y0);
  const gap = last - first > 90 ? 20 : last - first > 40 ? 10 : 5;
  const years = Array.from({length: Math.floor(last / gap) - Math.ceil(first / gap) + 1}, (_, i) => (Math.ceil(first / gap) + i) * gap);
  const unit = 10 ** Math.floor(Math.log10(top / 2));
  const half = Math.floor(top / 2 / unit) * unit;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={chart.title}>
      <clipPath id="crime-drawn"><rect x={0} y={0} width={x0 + (x1 - x0) * drawn + 4} height={H} /></clipPath>
      {chart.bands.map(([a, b, label], i) => (
        <g key={String(label)}>
          <rect x={x(Number(a))} y={y0} width={x(Number(b)) - x(Number(a))} height={y1 - y0} fill="rgba(232, 201, 155, .13)" />
          <text x={x(Number(a)) + (i === 2 ? 8 : 0)} y={i === 2 ? y0 - 8 : i === 1 ? y0 - 8 : y0 - 8} textAnchor={i === 1 ? 'end' : 'start'} className="crime-text">{label}</text>
        </g>
      ))}
      {[0, half, half * 2].map((t) => <g key={t}><path d={`M${x0} ${y(t)}H${x1}`} stroke="rgba(232, 201, 155, .2)" /><text x={x0 - 14} y={y(t) + 10} textAnchor="end" className="crime-text">{t.toLocaleString()}</text></g>)}
      {years.map((t) => <text key={t} x={x(t)} y={H - 10} textAnchor="middle" className="crime-text">{t}</text>)}
      <g clipPath="url(#crime-drawn)">
        {chart.series.map((s) => <path key={s.name} d={'M' + (s.points as [number, number][]).map((p) => `${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L')} fill="none" stroke={s.color} strokeWidth={6} strokeLinejoin="round" />)}
      </g>
    </svg>
  );
}

const LEAD_CHARTS = new Set<string>(['lead-cities', 'lead-both', 'lead-dates']);

export function CrimeScene({interjection, ms, words, tokens}: Props) {
  const line = LINES.find((l) => interjection.text.startsWith(l.match)) ?? LINES[0];
  const switchAt = line.then ? phraseAt(tokens, words, line.then[0]) : Infinity;
  const chartId = ms >= switchAt ? line.then![1] : line.chart;
  if (LEAD_CHARTS.has(chartId)) return <LeadCitiesScene mode={chartId as LeadChart} ms={ms} words={words} tokens={tokens} />;
  const chart = charts.find((c) => c.id === chartId)!;
  // Every row is a label, a bar from 0 to 1, and the number beside it.
  const rows = chart.panels?.map((p, i) => ({title: p.title, size: p.r, label: p.r.toFixed(2), phrase: FIT_PHRASES[i], red: i === 4}))
    ?? chart.bars?.map(([title, v], i) => ({title, size: v / 12, label: String(v), phrase: LEVITT_PHRASES[i], red: false}));
  const drawn = ease((ms - (ms >= switchAt ? switchAt : 0) - 400) / (switchAt === Infinity ? 9000 : 5000));
  return (
    <Desktop workspace="tests" status={chart.bars ? 'one study' : chart.unit.length < 24 ? chart.unit : 'official data'} source={sourceById(chart.id === 'lead' ? 'usgs_lead' : chart.id === 'fits' ? 'chicago_lead' : chart.id === 'levitt' ? 'levitt2004' : 'bjs')}
      footerMeta={chart.bars ? {eyebrow: 'LEVITT 2004, TABLE 5', title: 'Why crime fell', detail: "One economist's estimates, in points of the 43."} : {eyebrow: 'OFFICIAL TABLES', title: 'Crime waves', detail: '2 things that move together can have another cause.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="crime_waves.chart" enterAt={0} enterMode="scan" active>
          <Column gap={10} grow>
            <Cell id="crime-title">
              <FitText scene="crime" text={chart.title} maxWidth={1600} maxHeight={56} size={42} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            {rows
              ? rows.map((p, i) => {
                const at = phraseAt(tokens, words, p.phrase);
                return (
                  <Cell id={`crime-fit-${i}`} key={i} revealAt={at} ms={ms}>
                    <Row columns="560px 1fr 110px" gap={20} align="center">
                      <span className="map-label">{p.title}</span>
                      <svg data-bar={ms >= at ? p.title : undefined} viewBox="0 0 900 44" width="100%" height={44} preserveAspectRatio="none" aria-hidden="true">
                        <rect width={p.size * 900 * ease((ms - at) / 700)} height={44} rx={6} fill={p.red ? '#e05566' : '#f0a93c'} />
                      </svg>
                      <span className="map-label">{p.label}</span>
                    </Row>
                  </Cell>
                );
              })
              : (
                <>
                  <Cell id="crime-legend">
                    <div className="crime-legend">{chart.series.map((s) => <span key={s.name}><i style={{background: s.color}} />{s.name}</span>)}</div>
                  </Cell>
                  <Cell id="crime-lines"><Lines chart={chart} drawn={drawn} /></Cell>
                </>
              )}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}

// FBI, Officers Killed and Assaulted in the Line of Duty, 2025: Figure 11, firearms used on victim officers, 2021 to 2025.
const OFFICER_GUNS = [
  {title: 'Handguns', count: 82, say: 'eighty-two handguns', color: '#f0a93c'},
  {title: 'Rifles', count: 34, say: 'thirty-four rifles', color: '#f0a93c'},
  {title: 'Shotguns', count: 3, say: 'thirty-four rifles', color: '#f0a93c'},
  {title: 'Type unknown', count: 70, say: 'seventy firearms', color: '#7d8b99'},
];

/** The start time of the FBI chart while he reads its numbers, or null. */
export function officersStart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): number | null {
  if (!interjection.text.startsWith('Justice Jackson, I disagree respectfully')) return null;
  const from = phraseAt(tokens, words, 'In FBI data');
  return ms >= from && ms < phraseAt(tokens, words, 'Our proof showed') ? from : null;
}

export function OfficersScene({ms, words, tokens, enterAt}: Props & {enterAt: number}) {
  return (
    <Desktop workspace="tests" status="2021 to 2025" source={sourceById('fbi_officers')}
      footerMeta={{eyebrow: 'FBI, 2025 REPORT, FIGURE 11', title: 'Firearms, not officers', detail: 'One firearm can be used on more than one officer.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="officers_killed.chart" enterAt={enterAt} enterMode="scan" active>
          <Column gap={32} grow>
            <Cell id="officers-title">
              <FitText scene="crime" text="Guns used to kill police officers" maxWidth={1600} maxHeight={56} size={42} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
            </Cell>
            {OFFICER_GUNS.map((g, i) => {
              const at = phraseAt(tokens, words, g.say);
              return (
                <Cell id={`officers-${i}`} key={g.title} revealAt={enterAt + 500 + i * 450} ms={ms}>
                  <Row columns="320px 1fr 110px" gap={20} align="center">
                    <span className="map-label">{g.title}</span>
                    <svg data-bar={ms >= at ? g.title : undefined} viewBox="0 0 900 80" width="100%" height={80} preserveAspectRatio="none" aria-hidden="true">
                      <rect width={(g.count / 82) * 900 * ease((ms - at) / 700)} height={80} rx={6} fill={g.color} />
                    </svg>
                    <span className="map-label">{ms >= at ? g.count : '\u00a0'}</span>
                  </Row>
                </Cell>
              );
            })}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
