import {describe, expect, it} from 'vitest';
import {elementInChatViewport} from './chatFollowScroll';

type Rect = {top: number; bottom: number; left: number; right: number};

function mockEl(rect: Rect, word = false): HTMLElement {
  return {
    classList: {contains: (c: string) => word && c === 'word-span'},
    getBoundingClientRect: () => rect,
  } as HTMLElement;
}

describe('chatFollowScroll', () => {
  it('detects when an element is inside the chat viewport', () => {
    const chat = mockEl({top: 100, bottom: 500, left: 0, right: 400});
    const inside = mockEl({top: 200, bottom: 280, left: 0, right: 200});
    const outside = mockEl({top: 50, bottom: 90, left: 0, right: 200});
    expect(elementInChatViewport(chat, inside)).toBe(true);
    expect(elementInChatViewport(chat, outside)).toBe(false);
  });

  it('keeps an active word in the upper half of the chat', () => {
    const chat = mockEl({top: 100, bottom: 500, left: 0, right: 400});
    const wordHigh = mockEl({top: 180, bottom: 200, left: 0, right: 80}, true);
    const wordLow = mockEl({top: 420, bottom: 440, left: 0, right: 80}, true);
    expect(elementInChatViewport(chat, wordHigh)).toBe(true);
    expect(elementInChatViewport(chat, wordLow)).toBe(false);
  });
});