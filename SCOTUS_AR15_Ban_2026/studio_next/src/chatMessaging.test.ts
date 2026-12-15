import {describe, expect, it} from 'vitest';
import {buildChatBlocks, shouldCollapse, wordCount, searchTurnHits} from './chatMessaging';
import type {Turn} from './model';

const mk = (speaker: string, start: number, text: string): Turn => ({
  speaker,
  page_line: '1:1',
  start,
  end: start + 5,
  text,
});

describe('chatMessaging', () => {
  it('groups consecutive turns by speaker', () => {
    const turns = [mk('roberts', 0, 'a'), mk('roberts', 6, 'b'), mk('prelogar', 12, 'c')];
    const blocks = buildChatBlocks(turns, [], true);
    const groups = blocks.filter((b) => b.kind === 'group');
    expect(groups).toHaveLength(2);
    expect(groups[0].kind === 'group' && groups[0].rows).toHaveLength(2);
  });

  it('inserts lectern divider when counsel changes', () => {
    const turns = [mk('prelogar', 0, 'a'), mk('patterson', 20, 'b')];
    const blocks = buildChatBlocks(turns, [], true);
    expect(blocks.some((b) => b.kind === 'divider' && b.variant === 'lectern')).toBe(true);
  });

  it('collapses long inactive speeches only', () => {
    const long = Array(100).fill('word').join(' ');
    expect(shouldCollapse(long, false)).toBe(true);
    expect(shouldCollapse(long, true)).toBe(false);
    expect(wordCount(long)).toBe(100);
  });

  it('finds transcript search hits', () => {
    const turns = [mk('roberts', 0, 'AR-15 rifles'), mk('prelogar', 10, 'cook county')];
    expect(searchTurnHits(turns, 'ar-15')).toEqual([0]);
  });
});