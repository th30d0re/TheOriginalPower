import React from 'react';
import {FitText} from './primitives';
import {DU_ROWS, selfFixArrow, type DuKind} from './duScore';

/** Who said it. Colors match the speaker colors in studio_next/src/speakers.ts. */
const SIDES = [
  {id: 'owners', label: 'challengers + U.S.', color: '#4fc3e8', speakers: ['patterson', 'sauer']},
  {id: 'county', label: 'Cook County', color: '#e05252', speakers: ['prelogar']},
  {id: 'bench', label: 'justices', color: '#e8c99b', speakers: [] as string[]},
] as const;

const sideOf = (speaker: string) => SIDES.find((s) => (s.speakers as readonly string[]).includes(speaker))?.id ?? 'bench';

/** Ms. Prelogar held the lectern from her opening to Mr. Patterson's rebuttal (turns.json). */
const COUNTY_ARGUES: [number, number] = [5217.38, 8053.76];

const PHRASES: {id: string; title: string; kinds: DuKind[]}[] = [
  {id: 'and', title: 'dangerous and unusual', kinds: ['AND']},
  {id: 'ud', title: 'unusually dangerous', kinds: ['UD']},
  {id: 'or', title: 'dangerous or unusual', kinds: ['OR', 'ANDOR']},
];

const BAR = 520;
const finalTotal = (kinds: DuKind[]) => DU_ROWS.filter((r) => kinds.includes(r.kind)).length;
const SCALE = Math.max(...PHRASES.map((p) => finalTotal(p.kinds)));

function Text({text, width, size = 28, weight = 500, className = ''}: {text: string; width: number; size?: number; weight?: number; className?: string}) {
  return <FitText scene="du" text={text} maxWidth={width} maxHeight={Math.round(size * 2.3)} size={size} family="sans" weight={weight} lineHeight={1.1} className={'du-wrap ' + className} />;
}

function notesFor(id: string, said: (kinds: DuKind[]) => {speaker: string; time: number}[], hearing: number): string[] {
  if (id === 'and') return ["Heller's words"];
  if (id === 'ud') {
    const bench = said(['UD']).filter((r) => sideOf(r.speaker) === 'bench');
    const during = bench.filter((r) => r.time >= COUNTY_ARGUES[0] && r.time < COUNTY_ARGUES[1]).length;
    return ["Cook County's test", ...(bench.length ? [`justices: ${during} of ${bench.length} while she argued`] : [])];
  }
  const both = DU_ROWS.filter((r) => r.kind === 'BOTH' && r.time <= hearing).length;
  return ['the wider test: either is enough', ...(both ? [`${both} times in the same breath as "and"`] : [])];
}

/** The three ways the hearing phrased Heller's test, split by who said them. `hearing` is seconds on the argument clock. */
export function DuScoreboard({hearing}: {hearing: number}) {
  const said = (kinds: DuKind[]) => DU_ROWS.filter((r) => kinds.includes(r.kind) && r.time <= hearing);
  const fixes = DU_ROWS.filter((r) => r.kind === 'SELFFIX' && r.time <= hearing);
  const offAnd = fixes.length > 0 && fixes.every((r) => (selfFixArrow(r.match) ?? '').startsWith('and'));
  return (
    <div data-du-board="" data-du-hearing={hearing} className="du-board">
      <div className="du-legend">
        {SIDES.map((s) => (
          <div key={s.id} className="du-key">
            <i style={{background: s.color}} />
            <Text text={s.label} width={s.id === 'owners' ? 250 : 170} />
          </div>
        ))}
      </div>
      {PHRASES.map((p) => {
        const rows = said(p.kinds);
        const by = SIDES.map((s) => ({...s, n: rows.filter((r) => sideOf(r.speaker) === s.id).length}));
        return (
          <div key={p.id} className="du-phrase" data-du-phrase={p.id} data-du-total={rows.length} {...Object.fromEntries(by.map((s) => [`data-du-${s.id}`, s.n]))}>
            <div className="du-head">
              <Text text={p.title} width={440} size={30} weight={700} className="du-title" />
              <Text text={String(rows.length)} width={70} size={30} weight={700} className="du-total" />
            </div>
            <div className="du-bar" style={{width: BAR}}>
              {by.filter((s) => s.n > 0).map((s) => {
                const w = Math.max(6, (s.n / SCALE) * BAR);
                return (
                  <div key={s.id} className="du-seg" style={{width: w, background: s.color}}>
                    {w >= 40 && <Text text={String(s.n)} width={w - 8} weight={700} className="du-seg-n" />}
                  </div>
                );
              })}
            </div>
            {notesFor(p.id, said, hearing).map((n) => (
              <Text key={n} text={n} width={BAR} className="du-note" />
            ))}
          </div>
        );
      })}
      {fixes.length > 0 && (
        <div className="du-fixes" data-du-fixes={fixes.length}>
          <Text text={`${fixes.length} ${fixes.length === 1 ? 'justice' : 'justices'} corrected themselves${offAnd ? ', each away from "and"' : ''}`} width={BAR} weight={600} />
        </div>
      )}
    </div>
  );
}
