import {describe, expect, it} from 'vitest';
import {buildChatRows, replyQuotedTurn, shouldShowReplyQuote, tailExcerpt} from './chatLayout';
import {type Turn} from './model';

describe('buildChatRows', () => {
  const turns = [
    {start: 0, end: 10, speaker: 'a', text: 'one', page_line: '1:1'},
    {start: 100, end: 110, speaker: 'b', text: 'two', page_line: '2:1'},
  ] as Turn[];
  it('places interjection at anchor', () => {
    const rows = buildChatRows(turns, [{id: 'x', file: 'a.wav', at: 50, text: 'hi', duration: 1}], true);
    expect(rows.some((r) => r.kind === 'ix' && r.item.id === 'x')).toBe(true);
  });
});

describe('replyQuotedTurn', () => {
  const turns: Turn[] = [
    {start: 10, end: 40, speaker: 'sauer', text: 'First point. The ban is broad.', page_line: '5:3'},
    {start: 100, end: 120, speaker: 'prelogar', text: 'We disagree.', page_line: '6:1'},
  ];
  it('returns null before first turn', () => {
    expect(replyQuotedTurn(turns, 0)).toBeNull();
    expect(replyQuotedTurn(turns, 9.9)).toBeNull();
  });
  it('quotes turn active at interjection time with tail excerpt', () => {
    const q = replyQuotedTurn(turns, 25);
    expect(q?.turnIndex).toBe(0);
    expect(q?.excerpt).toBe('First point. The ban is broad.');
  });
  it('tailExcerpt uses leading ellipsis on long text', () => {
    const long = 'alpha ' + 'beta '.repeat(30);
    const ex = tailExcerpt(long, 40);
    expect(ex.startsWith('…')).toBe(true);
    expect(ex.length).toBeLessThanOrEqual(43);
  });
});

describe('shouldShowReplyQuote', () => {
  const turns: Turn[] = [
    {start: 10, end: 40, speaker: 'a', text: 'One two three.', page_line: '1:1'},
    {start: 100, end: 120, speaker: 'b', text: 'Other.', page_line: '2:1'},
  ];
  it('shows quote only on first consecutive ix for same turn', () => {
    const rows = buildChatRows(
      turns,
      [
        {id: 'a', file: '1.wav', at: 20, text: 'ix1', duration: 1},
        {id: 'b', file: '2.wav', at: 22, text: 'ix2', duration: 1},
        {id: 'c', file: '3.wav', at: 110, text: 'ix3', duration: 1},
      ],
      true,
    );
    const i0 = rows.findIndex((r) => r.kind === 'ix' && r.item.id === 'a');
    const i1 = rows.findIndex((r) => r.kind === 'ix' && r.item.id === 'b');
    const i2 = rows.findIndex((r) => r.kind === 'ix' && r.item.id === 'c');
    expect(shouldShowReplyQuote(rows, i0, turns)).toBe(true);
    expect(shouldShowReplyQuote(rows, i1, turns)).toBe(false);
    expect(shouldShowReplyQuote(rows, i2, turns)).toBe(true);
  });
});