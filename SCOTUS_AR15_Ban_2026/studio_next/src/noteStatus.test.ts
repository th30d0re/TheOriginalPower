import {describe, expect, it} from 'vitest';
import {applyPatch, emptyStatus, noteHash, noteState, openCount, validStatusFile} from './noteStatus';

const note = {id: 'n1', time: 10, text: 'Show the math on screen.'};

describe('note status', () => {
  it('hashes like scripts/notes.py (FNV-1a 32 over UTF-8)', () => {
    expect(noteHash('')).toBe('811c9dc5');
    expect(noteHash('a')).toBe('e40c292c');
    expect(noteHash('é')).toMatch(/^[0-9a-f]{8}$/);
  });

  it('a note with no mark is open', () => {
    expect(noteState(note, emptyStatus).state).toBe('open');
    expect(openCount([note], emptyStatus)).toBe(1);
  });

  it('a mark closes the note while the text is the same', () => {
    const file = applyPatch(emptyStatus, {id: 'n1', mark: {status: 'done', by: 'fixed', at: '2026-12-15', textHash: noteHash(note.text)}});
    expect(validStatusFile(file)).toBe(true);
    expect(noteState(note, file).state).toBe('done');
    expect(openCount([note], file)).toBe(0);
  });

  it('an edited note opens again and says it changed', () => {
    const file = applyPatch(emptyStatus, {id: 'n1', mark: {status: 'done', by: 'fixed', at: '2026-12-15', textHash: noteHash(note.text)}});
    const s = noteState({...note, text: 'Show the math, and the ratio.'}, file);
    expect(s.state).toBe('open');
    expect(s.changed).toBe(true);
  });

  it('a null patch removes the mark', () => {
    const file = applyPatch(emptyStatus, {id: 'n1', mark: {status: 'wontfix', by: 'out of scope', at: 'x', textHash: noteHash(note.text)}});
    expect(applyPatch(file, {id: 'n1', mark: null}).notes).toEqual({});
  });

  it('rejects a bad file', () => {
    expect(validStatusFile({version: 1, notes: {a: {status: 'maybe', by: '', at: '', textHash: 'zz'}}})).toBe(false);
  });
});
