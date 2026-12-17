import {useCallback, useEffect, useState} from 'react';
import {emptyStatus, noteHash, validStatusFile, type NoteMark, type NoteStatusFile} from './noteStatus';
import type {Note} from './model';

/** Loads notes_status.json and sends one mark at a time, so marks from the page and from scripts/notes.py merge. */
export function useNoteStatus() {
  const [status, setStatus] = useState<NoteStatusFile>(emptyStatus);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const r = await fetch('/api/note-status');
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const v: unknown = await r.json();
      if (validStatusFile(v)) {
        setStatus(v);
        setError(null);
      }
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    void reload();
    // Pick up marks that tools/notes.py wrote while the page was open.
    const onFocus = () => void reload();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [reload]);

  const setMark = useCallback(async (note: Note, mark: Omit<NoteMark, 'textHash' | 'at'> | null) => {
    const body = {id: note.id, mark: mark && {...mark, at: new Date().toISOString(), textHash: noteHash(note.text)}};
    try {
      const r = await fetch('/api/note-status', {method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const v: unknown = await r.json();
      if (validStatusFile(v)) setStatus(v);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  return {status, setMark, error, reload};
}
