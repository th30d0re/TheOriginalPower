import { type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';

type Point = { x: number; y: number };

export type GlassWindowProps = {
  id: string;
  title: string;
  initialPosition: Point;
  width: number;
  height: number;
  onClose?: () => void;
  children: ReactNode;
};

let topZ = 20;
const windowStack: { z: number; close: () => void }[] = [];
let escListenerAttached = false;

function attachEscListener() {
  if (escListenerAttached) return;
  escListenerAttached = true;
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !windowStack.length) return;
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body && !active.closest('.glass-window')) return;
    if (active?.closest('input, select, textarea, [contenteditable="true"]')) return;
    event.preventDefault();
    windowStack.reduce((top, entry) => (entry.z > top.z ? entry : top)).close();
  });
}

export function GlassWindow({ id, title, initialPosition, width, height, onClose, children }: GlassWindowProps) {
  const windowRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ pointerX: number; pointerY: number; origin: Point; scale: number }>();
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const stackEntryRef = useRef<{ z: number; close: () => void }>();
  const [zIndex, setZIndex] = useState(() => ++topZ);
  const [position, setPosition] = useState<Point>(() => {
    try {
      const saved = localStorage.getItem(`argument-studio:${id}:position`);
      return saved ? JSON.parse(saved) as Point : initialPosition;
    } catch {
      return initialPosition;
    }
  });

  const bringToFront = () => setZIndex((current) => (current === topZ ? current : ++topZ));

  useEffect(() => {
    stackEntryRef.current && (stackEntryRef.current.z = zIndex);
  }, [zIndex]);

  useEffect(() => {
    if (!onClose) return;
    attachEscListener();
    const entry = { z: zIndex, close: onClose };
    stackEntryRef.current = entry;
    windowStack.push(entry);
    return () => {
      const index = windowStack.indexOf(entry);
      if (index >= 0) windowStack.splice(index, 1);
    };
  }, [onClose]);

  useEffect(() => {
    const node = windowRef.current;
    if (!node) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const clampToParent = () => {
      const parent = node.parentElement;
      if (!parent) return;
      setPosition((point) => ({
        x: Math.max(0, Math.min(point.x, parent.clientWidth - width)),
        y: Math.max(0, Math.min(point.y, parent.clientHeight - height)),
      }));
    };
    clampToParent();
    window.addEventListener('resize', clampToParent);
    (node.querySelector<HTMLElement>('.window-body button, .window-body [href], .window-body [tabindex]')
      ?? node.querySelector<HTMLElement>('button'))?.focus();
    return () => {
      window.removeEventListener('resize', clampToParent);
      const launcher = document.querySelector<HTMLElement>(`[data-launcher="${id}"]`);
      const fallback = restoreFocusRef.current?.isConnected ? restoreFocusRef.current : null;
      (launcher ?? fallback)?.focus();
    };
  }, [height, id, width]);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    const parent = windowRef.current?.parentElement;
    if (!parent) return;
    bringToFront();
    const scale = parent.clientWidth / parent.getBoundingClientRect().width;
    dragRef.current = { pointerX: event.clientX, pointerY: event.clientY, origin: position, scale };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const parent = windowRef.current?.parentElement;
    if (!drag || !parent) return;
    const next = {
      x: drag.origin.x + (event.clientX - drag.pointerX) * drag.scale,
      y: drag.origin.y + (event.clientY - drag.pointerY) * drag.scale,
    };
    setPosition({
      x: Math.max(0, Math.min(next.x, parent.clientWidth - width)),
      y: Math.max(0, Math.min(next.y, parent.clientHeight - height)),
    });
  };

  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = undefined;
    localStorage.setItem(`argument-studio:${id}:position`, JSON.stringify(position));
  };

  return (
    <section
      ref={windowRef}
      className="glass-window"
      role="dialog"
      aria-modal="false"
      aria-labelledby={`${id}-title`}
      data-window={id}
      onPointerDown={bringToFront}
      style={{ left: position.x, top: position.y, width, height, zIndex }}
    >
      <div className="window-titlebar" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
        <span className="window-lights" aria-hidden="true"><i /><i /><i /></span>
        <h2 id={`${id}-title`}>{title}</h2>
        {onClose && <button className="close-button" type="button" aria-label={`Close ${title}`} onClick={onClose}>×</button>}
      </div>
      <div className="window-body">{children}</div>
    </section>
  );
}
