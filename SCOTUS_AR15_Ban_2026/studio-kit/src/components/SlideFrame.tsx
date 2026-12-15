import type { ReactNode } from 'react';
import type { SlideKind } from '../schema';

export interface SlideFrameProps {
  kind?: SlideKind;
  title?: string;
  cite?: string;
  refs?: string[];
  scale?: number;
  children: ReactNode;
}

export function SlideFrame({
  kind,
  title,
  cite,
  refs = [],
  scale = 1,
  children,
}: SlideFrameProps) {
  const transform = scale !== 1 ? `scale(${scale})` : undefined;

  return (
    <div className="sk-frame-scale-host" style={{ transform, width: 1920 * scale, height: 1080 * scale }}>
      <div className="sk-frame">
        {(kind || title) && (
          <header className="sk-frame-titlebar">
            {kind ? <span className="sk-frame-kind">{kind}</span> : null}
            {title ? <h1 className="sk-frame-title">{title}</h1> : null}
          </header>
        )}
        <main className="sk-frame-content">{children}</main>
        {(cite || refs.length > 0) && (
          <footer className="sk-frame-footer">
            <span>{cite ?? ''}</span>
            <span className="sk-frame-refs">
              {refs.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}