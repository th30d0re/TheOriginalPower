import {describe, expect, it} from 'vitest';
import {tokenize} from './alignBridge';
import type {Turn} from './model';
import {mapDisplayWordsForTurn, turnTokenRange, wordIndexAtTime, type WordTiming} from './words';

describe('wordIndexAtTime', () => {
  const words: WordTiming[] = [
    [0, 1],
    [1, 2],
    [2.5, 3],
  ];
  it('highlights active word', () => {
    expect(wordIndexAtTime(words, 0.5)).toBe(0);
    expect(wordIndexAtTime(words, 1.5)).toBe(1);
  });
  it('holds through short gap', () => {
    expect(wordIndexAtTime(words, 2.1)).toBe(1);
  });
});

describe('mapDisplayWordsForTurn', () => {
  const turn: Turn = {
    speaker: 'roberts',
    page_line: '1:1',
    start: 10,
    end: 20,
    text: 'hello semi-automatic -- world',
  };
  const tokens = tokenize(turn.text);
  const tokenTimes: WordTiming[] = tokens.map((_, i) => [10 + i, 10 + i + 1] as WordTiming);

  it('maps display words to token span counts', () => {
    const {start, end} = turnTokenRange([turn], 0);
    expect(end - start).toBe(tokens.length);
    const mapped = mapDisplayWordsForTurn(turn, tokenTimes, start, end);
    expect(mapped).toHaveLength(turn.text.split(/\s+/).filter(Boolean).length);
    expect(mapped[2]).toEqual([mapped[1][1], mapped[1][1]]);
  });
});