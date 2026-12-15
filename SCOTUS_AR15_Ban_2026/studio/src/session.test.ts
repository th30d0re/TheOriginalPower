import {describe, expect, it} from 'vitest';
import type {Turn} from './model';
import {
  canPersistSession,
  emptySession,
  parseSessionFile,
  resolveRestoreTime,
  sessionTurnFields,
  sessionWriteAccepted,
  validSession,
  type Session,
} from './session';

const base: Session = {
  ...emptySession(new Date().toISOString()),
  t: 6150,
  playing: true,
  turn_index: 3,
  speaker: 'roberts',
  page_line: '1:1',
  tab_id: 'tab-a',
  interacted_at: '2026-12-02T12:00:00.000Z',
};

describe('validSession', () => {
  it('accepts a valid session', () => {
    expect(validSession(base)).toBe(true);
  });
  it('rejects negative t', () => {
    expect(validSession({...base, t: -1})).toBe(false);
  });
  it('rejects NaN t', () => {
    expect(validSession({...base, t: Number.NaN})).toBe(false);
  });
  it('rejects empty tab_id', () => {
    expect(validSession({...base, tab_id: ''})).toBe(false);
  });
});

describe('parseSessionFile', () => {
  it('returns defaults for missing or invalid file body', () => {
    expect(parseSessionFile(null).t).toBe(0);
    expect(parseSessionFile({version: 2, t: 5}).t).toBe(0);
  });
  it('maps legacy loaded_at to interacted_at', () => {
    expect(parseSessionFile({version: 1, t: 1, loaded_at: '2026-01-01T00:00:00.000Z'}).interacted_at).toBe(
      '2026-01-01T00:00:00.000Z',
    );
  });
});

describe('canPersistSession', () => {
  it('untouched tab never writes', () => {
    expect(canPersistSession(false)).toBe(false);
    expect(canPersistSession(true)).toBe(true);
  });
});

describe('sessionWriteAccepted', () => {
  it('rejects stale tab with older interacted_at', () => {
    const author = {...base, tab_id: 'tab-author', interacted_at: '2026-12-02T20:00:00.000Z'};
    const peek = {...base, tab_id: 'tab-peek', interacted_at: '2026-12-02T10:00:00.000Z', t: 300};
    expect(sessionWriteAccepted(peek, author)).toBe(false);
  });
  it('accepts same tab_id', () => {
    const author = {...base, tab_id: 'tab-author', interacted_at: '2026-12-02T20:00:00.000Z'};
    const stale = {...base, tab_id: 'tab-author', interacted_at: '2026-12-02T10:00:00.000Z'};
    expect(sessionWriteAccepted(stale, author)).toBe(true);
  });
  it('accepts when disk interacted_at is missing or unparsable', () => {
    const incoming = {...base, tab_id: 'tab-b', interacted_at: '2026-12-02T10:00:00.000Z'};
    const disk = {...emptySession(), tab_id: '', interacted_at: 'not-a-date'};
    expect(sessionWriteAccepted(incoming, disk)).toBe(true);
  });
  it('author re-interacts after peek tab and wins over peek autosave', () => {
    const tA1 = '2026-12-02T10:00:00.000Z';
    const tB = '2026-12-02T11:00:00.000Z';
    const tA2 = '2026-12-02T12:00:00.000Z';
    const tabA = 'tab-author';
    const tabB = 'tab-peek';
    let onDisk: Session = {...base, tab_id: tabA, interacted_at: tA1, t: 5205};
    expect(sessionWriteAccepted({...onDisk, tab_id: tabB, interacted_at: tB, t: 300}, onDisk)).toBe(true);
    onDisk = {...onDisk, tab_id: tabB, interacted_at: tB, t: 300};
    expect(sessionWriteAccepted({...onDisk, tab_id: tabA, interacted_at: tA2, t: 5250}, onDisk)).toBe(true);
    onDisk = {...onDisk, tab_id: tabA, interacted_at: tA2, t: 5250};
    const peekAutosave = {...onDisk, tab_id: tabB, interacted_at: tB, t: 300};
    expect(sessionWriteAccepted(peekAutosave, onDisk)).toBe(false);
  });
});

describe('sessionTurnFields', () => {
  const turns: Turn[] = [
    {speaker: 'prelogar', page_line: '105:1', start: 5200, end: 5210, text: 'A'},
    {speaker: 'sauer', page_line: '105:7', start: 5218, end: 5230, text: 'B'},
  ];
  it('fills speaker in a gap at pause-tape t', () => {
    const f = sessionTurnFields(turns, 5217);
    expect(f.turn_index).toBe(0);
    expect(f.speaker).toBe('prelogar');
    expect(f.page_line).toBe('105:1');
  });
});

describe('resolveRestoreTime', () => {
  it('prefers ?t= over session and localStorage', () => {
    expect(resolveRestoreTime('100', {ok: true, t: 6150}, 50)).toBe(100);
  });
  it('uses session when URL has no t', () => {
    expect(resolveRestoreTime(null, {ok: true, t: 6150}, 50)).toBe(6150);
  });
  it('uses localStorage when API failed', () => {
    expect(resolveRestoreTime(null, {ok: false}, 440)).toBe(440);
  });
  it('falls back to 0', () => {
    expect(resolveRestoreTime(null, {ok: false})).toBe(0);
  });
});
it('never saves before the saved place is restored', () => {
  expect(canPersistSession(true, false)).toBe(false);
  expect(canPersistSession(true, true)).toBe(true);
});
