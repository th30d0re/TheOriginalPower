import {useEffect, useRef, useState} from 'react';
import {loadDuTracker, type DuTrackerRow} from './apps/data';

const NAMES: Record<string, string> = {
  barrett: 'Barrett', gorsuch: 'Gorsuch', sotomayor: 'Sotomayor', thomas: 'Thomas',
  roberts: 'Roberts', alito: 'Alito', kagan: 'Kagan', kavanaugh: 'Kavanaugh', jackson: 'Jackson',
  patterson: 'Patterson', sauer: 'Sauer', prelogar: 'Prelogar',
};

const KIND: Record<string, string> = {
  AND: 'and', OR: 'or', UD: 'unusually dangerous', ANDOR: 'and/or', BOTH: 'both',
};

function arrow(match: string) {
  const found = /^([A-Z]+)->([A-Z]+)/.exec(match);
  if (!found) return '';
  const word: Record<string, string> = {AND: 'and', OR: 'or', ANDOR: 'and/or', UD: 'unusually dangerous'};
  return `${word[found[1]] ?? found[1].toLowerCase()} → ${word[found[2]] ?? found[2].toLowerCase()}`;
}

function line(hit: DuTrackerRow, rows: DuTrackerRow[]) {
  const name = NAMES[hit.speaker] ?? hit.speaker;
  if (hit.kind === 'SELFFIX') return `${name}  ${arrow(hit.match)}`;
  const count = rows.filter((row) => row.speaker === hit.speaker && row.kind === hit.kind && row.time <= hit.time).length;
  return `${name}  ${KIND[hit.kind] ?? hit.kind}  ${count}`;
}

/** A corner note while the hearing clip is playing, each time a phrasing row's time passes. */
export function DuPhraseToast({hearingTime, playing}: {hearingTime: number; playing: boolean}) {
  const [rows, setRows] = useState<DuTrackerRow[] | null>(null);
  const [text, setText] = useState('');
  const last = useRef<number | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => { void loadDuTracker().then(setRows).catch(() => setRows([])); }, []);

  useEffect(() => {
    if (!playing || !rows) {
      last.current = hearingTime;
      return;
    }
    const prev = last.current;
    last.current = hearingTime;
    if (prev === null || hearingTime <= prev || hearingTime - prev > 1.5) return;
    const hit = rows.filter((row) => row.time > prev && row.time <= hearingTime).at(-1);
    if (!hit) return;
    setText(line(hit, rows));
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setText(''), 3000);
  }, [hearingTime, playing, rows]);

  if (!text) return null;
  return <div className="du-phrase-toast" role="status">{text}</div>;
}
