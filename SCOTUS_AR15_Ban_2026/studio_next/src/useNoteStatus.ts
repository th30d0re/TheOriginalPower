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
        // Keep the same object when nothing changed, so the page does not draw again for no reason.
        setStatus((old) => (JSON.stringify(old) === JSON.stringify(v) ? old : v));
        setError(null);
      }
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    void reload();
    // Pick up marks that scripts/notes.py wrote while the page was open.
    // Focus events are rare in an embedded pane, so a visible page also checks on a timer.
    const check = () => {
      if (!document.hidden) void reload();
    };
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    const timer = window.setInterval(check, 10_000);
    return () => {
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
      window.clearInterval(timer);
    };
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
