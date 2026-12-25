import React from 'react';
import cards from './bugCards.json';
import lineBugs from './lineBugs.json';

export const COLOR: Record<string, string> = {P0: '#ff7a85', P1: '#f2ba54', P2: '#5cc3ea'};
export const levelOf = (id: string) => cards.levels[id as keyof typeof cards.levels];

export type StageBug = (typeof cards.bugs)[number];

/** The bugs a spoken line is about. The chat chips use the same list. */
export function bugsForLine(id: string): StageBug[] {
  const ids = (lineBugs as Record<string, string[]>)[id] ?? [];
  return cards.bugs.filter((bug) => ids.includes(bug.id));
}

/** Set by StageOS, read by the footer card. */
export const LineBugs = React.createContext<StageBug[]>([]);

export function Icon({d, size, color}: {d: string; size: number; color: string}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export function BugFooterCard({bugs}: {bugs: StageBug[]}) {
  return (
    <div className={`source-slot source-meta-card bug-footer bugs-${bugs.length}`} data-source-id="context-meta">
      <div className="source-meta-eyebrow">{bugs.length === 1 ? `OPEN BUG · ${bugs[0].id}` : `${bugs.length} OPEN BUGS`}</div>
      <div className="bug-footer-rows">{bugs.map((bug) => (
        <div className="bug-footer-row" key={bug.id} data-bug={bug.id}>
          <Icon d={bug.icon} size={34} color={COLOR[bug.level]} />
          <span className="source-meta-title">{bug.short}</span>
          <span className="bug-footer-level" style={{background: COLOR[bug.level]}}><Icon d={levelOf(bug.level).icon} size={24} color="#0b1826" />{bug.level}</span>
        </div>
      ))}</div>
      {bugs.length === 1 && <div className="source-meta-detail">{levelOf(bugs[0].level).name}: {levelOf(bugs[0].level).means.toLowerCase()}</div>}
    </div>
  );
}
