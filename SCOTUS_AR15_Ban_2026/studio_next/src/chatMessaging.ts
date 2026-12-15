import {clock, type Turn} from './model';
import {speakers} from './speakers';
import {buildChatRows, type ChatRow, type ChatTurnRow} from './chatLayout';

export const COLLAPSE_WORDS = 90;
export const COLLAPSE_LINES = 6;

export function wordCount(text: string): number {
  const m = text.match(/\S+/g);
  return m ? m.length : 0;
}

export function shouldCollapse(text: string, active: boolean): boolean {
  return !active && wordCount(text) > COLLAPSE_WORDS;
}

export type ChatDivider = {
  kind: 'divider';
  id: string;
  variant: 'lectern' | 'time';
  label: string;
  time: number;
};

export type ChatTurnGroup = {
  kind: 'group';
  id: string;
  speaker: string;
  rows: ChatTurnRow[];
  start: number;
  pageLine: string;
};

export type ChatIxBlock = {kind: 'ix'; row: Extract<ChatRow, {kind: 'ix'}>};

export type ChatBlock = ChatDivider | ChatTurnGroup | ChatIxBlock;

const TIME_SLICE = 600;
const counselSides = new Set(['challengers', 'united-states', 'respondents']);

export function buildChatBlocks(turns: Turn[], ixItems: Parameters<typeof buildChatRows>[1], ixEnabled: boolean): ChatBlock[] {
  const rows = buildChatRows(turns, ixItems, ixEnabled);
  const flat: (ChatDivider | ChatTurnRow | Extract<ChatRow, {kind: 'ix'}>)[] = [];
  let lastCounsel: string | null = null;
  let lastTime = rows.length ? -TIME_SLICE : 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.kind === 'turn') {
      const sp = speakers[row.turn.speaker];
      if (sp && counselSides.has(sp.side) && row.turn.speaker !== lastCounsel) {
        flat.push({
          kind: 'divider',
          id: `lec-${i}`,
          variant: 'lectern',
          label: sp.display,
          time: row.turn.start,
        });
        lastCounsel = row.turn.speaker;
      }
      if (row.turn.start - lastTime >= TIME_SLICE) {
        flat.push({
          kind: 'divider',
          id: `time-${i}`,
          variant: 'time',
          label: clock(row.turn.start),
          time: row.turn.start,
        });
        lastTime = row.turn.start;
      }
      flat.push(row);
    } else {
      flat.push(row);
    }
  }

  const blocks: ChatBlock[] = [];
  let buf: ChatTurnRow[] = [];
  const flush = () => {
    if (!buf.length) return;
    const first = buf[0];
    blocks.push({
      kind: 'group',
      id: `g-${first.index}`,
      speaker: first.turn.speaker,
      rows: buf,
      start: first.turn.start,
      pageLine: first.turn.page_line,
    });
    buf = [];
  };

  for (const item of flat) {
    if (item.kind === 'divider') {
      flush();
      blocks.push(item);
    } else if (item.kind === 'ix') {
      flush();
      blocks.push({kind: 'ix', row: item});
    } else {
      if (buf.length && buf[buf.length - 1].turn.speaker !== item.turn.speaker) flush();
      buf.push(item);
    }
  }
  flush();
  return blocks;
}

export function searchTurnHits(turns: Turn[], query: string): number[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out: number[] = [];
  turns.forEach((t, i) => {
    if (t.text.toLowerCase().includes(q)) out.push(i);
  });
  return out;
}