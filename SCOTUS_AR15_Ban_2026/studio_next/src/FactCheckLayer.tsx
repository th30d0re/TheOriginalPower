import {toSpoken, useShown} from './screenText';
import {popoverPlace} from './popoverPlace';
import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {type Selection} from './FactCheck';
import {expandSelectionToWords} from './selectionWords';
import type {Note} from './model';

/** The highlighted words and the line they stand in (`turn-12`, or `ix-` and a line id). */
export type NotePick = Selection & {lineId: string};

type Props = {
  open: boolean;
  onOpen: (selection: Selection) => void;
  onBubble: (at: {x: number; y: number} | null) => void;
  spokenLine: (id: string) => string | undefined;
  /** Open notes, nearest to the playhead first. Leave out to hide the note buttons. */
  notes?: {note: Note; clock: string}[];
  onNewNote?: (pick: NotePick) => void;
  onAddToNote?: (pick: NotePick, id: string) => void;
};

export function FactCheckLayer({open, onOpen, onBubble, spokenLine, notes, onNewNote, onAddToNote}: Props) {
  const [pick, setPick] = useState<NotePick | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [at, setAt] = useState<React.CSSProperties | null>(null);
  const last = useRef<HTMLElement | null>(null);
  const shown = useShown();

  useEffect(() => {
    const close = () => {
      setPick(null);
      setChoosing(false);
      setAt(null);
      onBubble(null);
    };
    const place = () => {
      const s = window.getSelection();
      if (!s || s.isCollapsed) return;
      const r = s.getRangeAt(0).getBoundingClientRect();
      if (!r.width && !r.height) return;
      const pos = popoverPlace(s.anchorNode?.parentElement ?? null, r, 48);
      setAt((old) => (old ? pos : old));
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest?.('.fc-selection')) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const select = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.('.fc-selection')) return;
      const s = window.getSelection();
      if (!s || s.isCollapsed) return;
      const n = s.anchorNode?.parentElement?.closest('[data-fc-text]') as HTMLElement | null;
      if (!n) return;
      const picked = expandSelectionToWords();
      if (!picked) return;
      const id = n.dataset.fcId?.replace(/^ix-/, '') ?? '';
      const spoken = spokenLine(id);
      const text = spoken ? toSpoken(spoken, shown[id], picked) : picked;
      last.current = document.activeElement as HTMLElement;
      const selection: NotePick = {
        lineId: n.dataset.fcId ?? '',
        text,
        speaker: n.dataset.fcSpeaker || 'Unknown',
        page_line: n.dataset.fcPage,
        context: n.textContent || '',
      };
      setChoosing(false);
      setPick(selection);
      const r = s.getRangeAt(0).getBoundingClientRect();
      const pos = {x: Math.min(innerWidth - 120, Math.max(8, r.left)), y: Math.max(8, r.top - 44)};
      setAt(popoverPlace(n, r, 48));
      onBubble(pos);
    };
    const req = (e: Event) => {
      const d = (e as CustomEvent).detail as Selection;
      if (!d?.text) return;
      setPick({...d, lineId: ''});
      onOpen(d);
    };
    window.addEventListener('mouseup', select);
    // Scrolling moves the button with the text. Only a click elsewhere or Escape closes it.
    window.addEventListener('scroll', place, true);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('studio:factcheck', req);
    return () => {
      window.removeEventListener('mouseup', select);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('studio:factcheck', req);
    };
  }, [onOpen, onBubble, spokenLine, shown]);

  useEffect(() => {
    if (open) {
      setAt(null);
      onBubble(null);
    }
  }, [open, onBubble]);

  if (!pick || open || !at) return null;
  const done = () => {
    setPick(null);
    setChoosing(false);
    setAt(null);
    onBubble(null);
    window.getSelection()?.removeAllRanges();
  };
  const host = document.querySelector('.window-desktop');
  if (!host) return null;

  return createPortal(
    <div className="wm-popover fc-selection" style={at}>
      <button
        type="button"
        className="os-btn primary"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          onOpen(pick);
          setAt(null);
          onBubble(null);
        }}
      >
        Fact-check
      </button>
      {onNewNote && (
        <button type="button" className="os-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => (onNewNote(pick), done())}>
          New note
        </button>
      )}
      {onAddToNote && notes && notes.length > 0 && (
        <button type="button" className="os-btn" aria-expanded={choosing} onMouseDown={(e) => e.preventDefault()} onClick={() => setChoosing((c) => !c)}>
          Add to a note
        </button>
      )}
      {choosing && onAddToNote && (
        <ul className="fc-note-list" aria-label="Open notes">
          {notes?.map(({note, clock}) => (
            <li key={note.id}>
              <button type="button" className="os-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => (onAddToNote(pick, note.id), done())}>
                <b>{clock}</b> {note.text.slice(0, 90)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>,
    host,
  );
}