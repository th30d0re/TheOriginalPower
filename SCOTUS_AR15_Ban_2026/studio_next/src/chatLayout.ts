import {turnAt, turnIndex, type Turn} from './model';
import {type InterjectionItem} from './interjections';

export type ChatIxRow = {kind: 'ix'; item: InterjectionItem};
export type ChatTurnRow = {kind: 'turn'; index: number; turn: Turn};
export type ChatRow = ChatIxRow | ChatTurnRow;

export function buildChatRows(turns: Turn[], items: InterjectionItem[], includeMe: boolean): ChatRow[] {
  const ix = includeMe ? items.filter((it) => typeof it.duration === 'number' && it.duration > 0) : [];
  const rows: ChatRow[] = [];
  let j = 0;
  for (let i = 0; i < turns.length; i++) {
    while (j < ix.length && ix[j].at <= turns[i].start + 1e-6) {
      rows.push({kind: 'ix', item: ix[j++]});
    }
    rows.push({kind: 'turn', index: i, turn: turns[i]});
    const nextStart = turns[i + 1]?.start ?? Infinity;
    while (j < ix.length && ix[j].at >= turns[i].start && ix[j].at < nextStart) {
      rows.push({kind: 'ix', item: ix[j++]});
    }
  }
  while (j < ix.length) rows.push({kind: 'ix', item: ix[j++]});
  return rows;
}

export type ReplyQuote = {turnIndex: number; turn: Turn; excerpt: string};

/** Hearing turn active at the moment of this interjection (none if before the first turn). */
export function replyQuotedTurn(turns: Turn[], at: number): ReplyQuote | null {
  // An interjection at a turn's first moment plays before it, so it answers the turn before.
  at -= 0.02;
  if (!turns.length || at < turns[0].start) return null;
  const live = turnAt(turns, at);
  const idx = live ? turnIndex(turns, at) : turnIndex(turns, at);
  if (idx < 0) return null;
  const turn = live ?? turns[idx];
  return {turnIndex: idx, turn, excerpt: tailExcerpt(turn.text, 90)};
}

/** Last ~maxLen characters of the full turn, starting at a word boundary with a leading ellipsis. */
export function tailExcerpt(text: string, maxLen = 90): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (trimmed.length <= maxLen) return trimmed;
  const slice = trimmed.slice(-maxLen);
  const wordStart = slice.search(/\s\S/);
  const body = wordStart >= 0 ? slice.slice(wordStart + 1).trimStart() : slice;
  return `…${body}`;
}

/** Hide repeat quotes when consecutive interjections answer the same turn. */
export function shouldShowReplyQuote(rows: ChatRow[], rowIndex: number, turns: Turn[]): boolean {
  const row = rows[rowIndex];
  if (row.kind !== 'ix') return false;
  const q = replyQuotedTurn(turns, row.item.at);
  if (!q) return false;
  for (let i = rowIndex - 1; i >= 0; i--) {
    const prev = rows[i];
    if (prev.kind === 'ix') {
      const pq = replyQuotedTurn(turns, prev.item.at);
      return !pq || pq.turnIndex !== q.turnIndex;
    }
  }
  return true;
}