import {describe, expect, it} from 'vitest';
import {clientHref, clientView, isClientMode} from './clientMode';
import {empty} from './model';

describe('client mode', () => {
  it('turns on only with client=1 or client=true', () => {
    expect(isClientMode('?client=1')).toBe(true);
    expect(isClientMode('?t=40&client=true')).toBe(true);
    expect(isClientMode('?client=0')).toBe(false);
    expect(isClientMode('')).toBe(false);
  });
  it('removes notes and slides and keeps the rest', () => {
    const p = {...empty, notes: [{id: 'a', time: 1, text: 'raw'}], slides: [{id: 's'}]} as never;
    const v = clientView(p);
    expect(v.notes).toEqual([]);
    expect(v.slides).toEqual([]);
    expect((p as {notes: unknown[]}).notes).toHaveLength(1);
  });
  it('keeps the playhead in the client link', () => {
    expect(clientHref('http://127.0.0.1:5198/?t=120')).toBe('http://127.0.0.1:5198/?t=120&client=1');
  });
});
