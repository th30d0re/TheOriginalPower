import React, {type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useWindowManager} from './WindowManager';

type Point = {x: number; y: number};

export type AppWindowProps = {
  id: string;
  title: string;
  open: boolean;
  onClose: () => void;
  width: number;
  height: number;
  initialPosition: Point;
  children: ReactNode;
};

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AppWindow({id, title, open, onClose, width, height, initialPosition, children}: AppWindowProps) {
  const wm = useWindowManager();
  const windowRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{pointerX: number; pointerY: number; origin: Point; scale: number}>();
  const [position, setPosition] = useState<Point>(() => {
    try {
      const saved = localStorage.getItem(`argument-studio:${id}:position`);
      return saved ? (JSON.parse(saved) as Point) : initialPosition;
    } catch {
      return initialPosition;
    }
  });

  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) wm.open(id);
    if (!open && wasOpen.current) wm.close(id);
    wasOpen.current = open;
  }, [open, id, wm]);

  const handleClose = () => {
    wm.close(id);
    onClose();
    const launcher = document.querySelector<HTMLElement>(`[data-launcher="${id}"]`);
    launcher?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const node = windowRef.current;
    const host = document.querySelector('.window-desktop');
    if (!node || !host) return;
    setPosition((point) => ({
      x: Math.max(8, Math.min(point.x, host.clientWidth - width - 8)),
      y: Math.max(8, Math.min(point.y, host.clientHeight - height - 8)),
    }));
    (node.querySelector(FOCUSABLE) as HTMLElement | null)?.focus();
  }, [open, height, width]);

  if (!open) return null;

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    wm.focus(id);
    if ((event.target as HTMLElement).closest('button')) return;
    const host = document.querySelector('.window-desktop');
    if (!host) return;
    const scale = host.clientWidth / host.getBoundingClientRect().width;
    dragRef.current = {pointerX: event.clientX, pointerY: event.clientY, origin: position, scale};
    event.currentTarget.setPointerCapture(event.pointerId);
    wm.focus(id);
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const host = document.querySelector('.window-desktop');
    if (!drag || !host) return;
    const next = {
      x: drag.origin.x + (event.clientX - drag.pointerX) * drag.scale,
      y: drag.origin.y + (event.clientY - drag.pointerY) * drag.scale,
    };
    setPosition({
      x: Math.max(8, Math.min(next.x, host.clientWidth - width - 8)),
      y: Math.max(8, Math.min(next.y, host.clientHeight - height - 8)),
    });
  };

  const endDrag = () => {
    dragRef.current = undefined;
    localStorage.setItem(`argument-studio:${id}:position`, JSON.stringify(position));
  };

  const host = typeof document !== 'undefined' ? document.querySelector('.window-desktop') : null;
  if (!host) return null;

  return createPortal(
    <section
      ref={windowRef}
      className="app-window glass-window"
      role="dialog"
      aria-labelledby={`${id}-title`}
      data-window-id={id}
      data-layout-panel=""
      onPointerDown={() => wm.focus(id)}
      style={{left: position.x, top: position.y, width, height, zIndex: wm.zIndex(id), isolation: 'isolate'}}
    >
      <div
        className="window-titlebar"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="window-lights">
          <button className="window-close" type="button" aria-label={`Close ${title}`} title="Close" onClick={handleClose}>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <circle cx="7" cy="7" r="7" />
              <path d="M4.5 4.5l5 5m0-5l-5 5" />
            </svg>
          </button>
          <i aria-hidden="true" />
          <i aria-hidden="true" />
        </div>
        <h2 id={`${id}-title`}>{title}</h2>
      </div>
      <div className="window-body">{children}</div>
    </section>,
    host,
  );
}