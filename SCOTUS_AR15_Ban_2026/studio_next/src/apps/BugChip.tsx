import type {SVGProps} from 'react';
import index from '../../public/data/bugs.json';
import './bugs.css';

export type BugLevel = 'P0' | 'P1' | 'P2';

export function BugIcon({icon, ...props}: SVGProps<SVGSVGElement> & {icon: string}) {
  return <svg width={18} height={18} {...props} className={`bug-icon ${props.className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={icon}/></svg>;
}

export function LevelChip({level, svg = false}: {level: BugLevel; svg?: boolean}) {
  const info = index.levels[level];
  if (svg) return <g className={`level-chip-svg level-${level}`}>
    <title>{`${level}: ${info.name} — ${info.means}`}</title>
    <rect width={56} height={24} rx={5}/>
    <BugIcon icon={info.icon} x={4} y={4} width={16} height={16}/>
    <text x={24} y={17}>{level}</text>
  </g>;
  return <span className={`level-chip level-${level}`} title={`${info.name} — ${info.means}`}><BugIcon icon={info.icon}/>{level}</span>;
}
