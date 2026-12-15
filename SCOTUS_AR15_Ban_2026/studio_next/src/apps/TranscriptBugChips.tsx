import index from '../../public/data/bugs.json';
import {BugIcon, LevelChip, type BugLevel} from './BugChip';

type ChipData = {hits: {id: string; bugs: string[]}[]; bugs: {id: string; short: string; icon: string; level: string}[]};

export function bugsForInterjection(id: string, data: ChipData = index) {
  const ids = new Set(data.hits.filter((hit) => hit.id === id).flatMap((hit) => hit.bugs));
  return data.bugs.filter((bug) => ids.has(bug.id));
}

export function TranscriptBugChips({id, onOpen, data = index}: {id: string; onOpen: (id: string) => void; data?: ChipData}) {
  const bugs = bugsForInterjection(id, data);
  if (!bugs.length) return null;
  return <div className="transcript-bug-chips" aria-label="Bugs discussed in this line">
    {bugs.slice(0, 3).map((bug) => <button key={bug.id} type="button" onClick={(event) => {event.stopPropagation(); onOpen(bug.id);}} aria-label={`Open ${bug.short}, ${bug.level} in Bugs`}>
      <BugIcon icon={bug.icon}/><span>{bug.short}</span><LevelChip level={bug.level as BugLevel}/>
    </button>)}
    {bugs.length > 3 && <span aria-label={`${bugs.length - 3} more bugs`}>+{bugs.length - 3}</span>}
  </div>;
}
