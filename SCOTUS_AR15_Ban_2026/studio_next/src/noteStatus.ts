// Done marks for studio notes. They live in notes_status.json, apart from project.json,
// so an open page that saves its whole project copy cannot erase them.
// scripts/notes.py reads and writes the same file with the same hash.
import type {Note} from './model';

export type NoteState = 'open' | 'done' | 'wontfix';
export type NoteMark = {status: Exclude<NoteState, 'open'>; by: string; at: string; textHash: string};
export type NoteStatusFile = {version: 1; notes: Record<string, NoteMark>};

export const emptyStatus: NoteStatusFile = {version: 1, notes: {}};

/** FNV-1a 32-bit over the UTF-8 bytes of the note text, as 8 hex digits. */
export function noteHash(text: string): string {
  let h = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) {
    h ^= byte;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** A mark counts only while the note text is the one that was marked. An edited note opens again. */
export function noteState(note: Note, file: NoteStatusFile): {state: NoteState; mark?: NoteMark; changed: boolean} {
  const mark = file.notes[note.id];
  if (!mark) return {state: 'open', changed: false};
  if (mark.textHash !== noteHash(note.text)) return {state: 'open', mark, changed: true};
  return {state: mark.status, mark, changed: false};
}

export function openCount(notes: Note[], file: NoteStatusFile): number {
  return notes.filter((n) => noteState(n, file).state === 'open').length;
}

export function validMark(v: unknown): v is NoteMark {
  if (!v || typeof v !== 'object') return false;
  const m = v as NoteMark;
  return (m.status === 'done' || m.status === 'wontfix') && typeof m.by === 'string' && m.by.length <= 2000 &&
    typeof m.at === 'string' && /^[0-9a-f]{8}$/.test(m.textHash);
}

export function validStatusFile(v: unknown): v is NoteStatusFile {
  if (!v || typeof v !== 'object') return false;
  const f = v as NoteStatusFile;
  return f.version === 1 && !!f.notes && typeof f.notes === 'object' && Object.values(f.notes).every(validMark);
}

/** One change from the page or the tool: a mark to set, or null to open the note again. */
export type StatusPatch = {id: string; mark: NoteMark | null};

export function applyPatch(file: NoteStatusFile, patch: StatusPatch): NoteStatusFile {
  const notes = {...file.notes};
  if (patch.mark) notes[patch.id] = patch.mark;
  else delete notes[patch.id];
  return {version: 1, notes};
}
