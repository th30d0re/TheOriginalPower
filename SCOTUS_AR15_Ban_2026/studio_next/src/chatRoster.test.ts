import {describe, expect, it} from 'vitest';
import {
  BENCH_SEATING,
  COUNSEL_IDS,
  MEMBER_COUNT,
  messageCounts,
  rosterShortName,
  speakingLabel,
} from './groupChatMembers';
import type {Turn} from './model';

describe('chatRoster', () => {
  it('lists thirteen members in court seating order for the bench', () => {
    expect(MEMBER_COUNT).toBe(13);
    expect(BENCH_SEATING).toHaveLength(9);
    expect(BENCH_SEATING).toEqual([
      'barrett',
      'gorsuch',
      'sotomayor',
      'thomas',
      'roberts',
      'alito',
      'kagan',
      'kavanaugh',
      'jackson',
    ]);
    expect(COUNSEL_IDS).toEqual(['patterson', 'sauer', 'prelogar']);
  });

  it('counts messages per speaker', () => {
    const turns: Turn[] = [
      {speaker: 'kagan', page_line: '1:1', start: 0, end: 2, text: 'a'},
      {speaker: 'kagan', page_line: '1:2', start: 3, end: 5, text: 'b'},
      {speaker: 'roberts', page_line: '1:3', start: 6, end: 8, text: 'c'},
    ];
    const counts = messageCounts(turns, [], false);
    expect(counts.kagan).toBe(2);
    expect(counts.roberts).toBe(1);
  });

  it('formats speaking labels', () => {
    expect(speakingLabel('kagan')).toBe('Justice Kagan');
    expect(speakingLabel(null)).toBe('Court in session');
  });

  it('uses short roster labels without truncation', () => {
    for (const id of [...BENCH_SEATING, ...COUNSEL_IDS, 'emmanuel_theodore']) {
      const label = rosterShortName(id);
      expect(label.endsWith('…')).toBe(false);
      expect(label.length).toBeLessThan(16);
    }
  });
});