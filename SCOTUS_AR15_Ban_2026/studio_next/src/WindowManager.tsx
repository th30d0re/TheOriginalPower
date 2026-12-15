import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';

type Ctx = {
  open: (id: string) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  isOpen: (id: string) => boolean;
  zIndex: (id: string) => number;
  frontId: string | null;
};

const WindowCtx = createContext<Ctx | null>(null);

export function useWindowManager() {
  const c = useContext(WindowCtx);
  if (!c) throw new Error('WindowManager missing');
  return c;
}

export function WindowManager({
  children,
  onRequestClose,
}: {
  children: React.ReactNode;
  onRequestClose?: (id: string) => void;
}) {
  const [stack, setStack] = useState<string[]>([]);

  const focus = useCallback((id: string) => {
    setStack((s) => [...s.filter((x) => x !== id), id]);
  }, []);

  const open = useCallback(
    (id: string) => {
      focus(id);
    },
    [focus],
  );

  const close = useCallback((id: string) => {
    setStack((s) => s.filter((x) => x !== id));
  }, []);

  const frontId = stack.length ? stack[stack.length - 1] : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !frontId) return;
      if ((e.target as HTMLElement)?.closest('textarea,input,[contenteditable]')) return;
      e.preventDefault();
      onRequestClose?.(frontId);
      close(frontId);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [frontId, close, onRequestClose]);

  const value = useMemo(
    (): Ctx => ({
      open,
      close,
      focus,
      isOpen: (id) => stack.includes(id),
      zIndex: (id) => {
        const i = stack.indexOf(id);
        return i < 0 ? 50 : 50 + i;
      },
      frontId,
    }),
    [open, close, focus, stack, frontId],
  );

  return (
    <WindowCtx.Provider value={value}>
      {children}
      <div className="window-desktop" aria-hidden={false} />
    </WindowCtx.Provider>
  );
}