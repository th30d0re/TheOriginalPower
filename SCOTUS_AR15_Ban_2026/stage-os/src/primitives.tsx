import React, {createContext, useContext} from 'react';
import {BugFooterCard, LineBugs} from './bugChip';
import {BootIn as KitBootIn} from '@scriptcast-kit/motion/variants/argon/BootIn';
import {CompactBorder, FitBox, Flicker, QRCode} from '@scriptcast-stage';
import {QR_SIZE} from './layout';
import {fitText, MIN_FONT_PX, type FontFamily} from './fit';
import {overlaps, windowSlotRect, type WindowSlotName} from './layout';
import type {SceneRule, Source} from './types';

const frame = (ms: number) => Math.round((ms * 30) / 1000);

function wrapSourceLabel(text: string, maxLines = 3, softWidth = 36): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > softWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && current) lines.push(current);
  if (lines.length > maxLines) return lines.slice(0, maxLines);
  const used = lines.join(' ').split(/\s+/).length;
  if (used < words.length && lines.length === maxLines) {
    lines[maxLines - 1] = `${lines[maxLines - 1]} …`;
  }
  return lines;
}

function sourceHost(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'primary source';
  }
}

export function SourceCitation({label, url, compact = false}: {label: string; url: string; compact?: boolean}) {
  const lines = wrapSourceLabel(label, 3, compact ? 34 : 44);
  const host = sourceHost(url);
  return (
    <div className="source-citation" data-source-citation="1">
      <div className="source-qr" data-qr-size={QR_SIZE}>
        <QRCode url={url} size={QR_SIZE} />
      </div>
      <div className="source-citation-text">
        <div className="source-citation-eyebrow">PRIMARY SOURCE · {host}</div>
        <div className="source-citation-title">
          {lines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const fade = (ms: number, at: number, duration = 260) => clamp01((ms - at) / duration);
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

function assertNoTextInLayer(node: React.ReactNode, kind: string): void {
  React.Children.forEach(node, (child) => {
    if (typeof child === 'string' && child.trim().length > 0) {
      throw new Error(`Layer("${kind}") may not contain text: "${child.trim().slice(0, 40)}"`);
    }
    if (typeof child === 'number') {
      throw new Error(`Layer("${kind}") may not contain numeric text: "${child}"`);
    }
    if (React.isValidElement<{children?: React.ReactNode}>(child)) {
      if (child.type === 'text' || child.type === 'tspan') {
        throw new Error(`Layer("${kind}") may not contain SVG <${String(child.type)}>`);
      }
      if (child.props.children) {
        assertNoTextInLayer(child.props.children, kind);
      }
    }
  });
}

export type LayerKind = 'world-map' | 'border' | 'highlighter';

export function Layer({
  kind,
  children,
}: React.PropsWithChildren<{
  kind: LayerKind;
}>) {
  assertNoTextInLayer(children, kind);
  if (kind === 'world-map') {
    return <div className="layer layer-world-map" data-layer="world-map" aria-hidden="true" />;
  }
  if (kind === 'border') {
    return (
      <div className="layer layer-border" data-layer="border" aria-hidden="true">
        <CompactBorder />
      </div>
    );
  }
  return (
    <div className="layer layer-highlighter" data-layer="highlighter" aria-hidden="true">
      {children}
    </div>
  );
}

export type FooterMeta = {
  eyebrow: string;
  title: string;
  detail: string;
};

export function Desktop({
  workspace,
  status,
  alert = false,
  source,
  footerMeta,
  localSource,
  localMeta,
  legend,
  children,
}: React.PropsWithChildren<{
  workspace: SceneRule['workspace'];
  status: string;
  alert?: boolean;
  source?: Source | Source[];
  footerMeta?: FooterMeta;
  localSource?: string;
  localMeta?: string;
  legend?: React.ReactNode;
}>) {
  const tabs: SceneRule['workspace'][] = ['tape', 'rulings', 'tests', 'proofs', 'bugs'];
  const sources = source ? (Array.isArray(source) ? source : [source]) : [];
  const compactFooter = sources.length === 0;
  const bugs = React.useContext(LineBugs);
  // A bug chip replaces the general case card. A card that credits a chart or a photo stays.
  const showBugs = bugs.length > 0 && (!footerMeta || footerMeta.eyebrow.startsWith('LIVE TRANSCRIPT'));
  const resolvedMeta: FooterMeta = footerMeta ?? {
    eyebrow: 'DOCKET · NO. 25-238',
    title: 'Khaya v. Cook County',
    detail: 'U.S. Supreme Court · primary record',
  };

  return (
    <div className={'desktop-root ' + (compactFooter ? 'footer-compact' : 'footer-qr') + (legend ? ' footer-legend' : '')}>
      <Layer kind="world-map" />
      <div className="desktop-grid" data-desktop-grid="1">
        <header className="desktop-topbar">
          <div className="workspace-tabs" data-topbar-item="workspaces">
            {tabs.map((tab) => (
              <span key={tab} data-workspace={tab} className={workspace === tab ? 'active' : ''}>
                {tab}
              </span>
            ))}
          </div>
          <div className="case-chip" data-topbar-item="case">
            Khaya v. Cook County
          </div>
          <div className={'status-chip ' + (alert ? 'alert' : '')} data-topbar-item="status">
            {status}
          </div>
        </header>

        <main className="desktop-windows">{children}</main>

        <footer className="desktop-sources">
          {sources.length === 1 && (
            <div className="source-bar-grid source-bar-single">
              <div key={sources[0].id} className="source-slot source-card" data-source-id={sources[0].id}>
                <SourceCitation label={sources[0].label} url={sources[0].url} />
              </div>
              {showBugs ? <BugFooterCard bugs={bugs} /> : <div className="source-slot source-meta-card" data-source-id="context-meta">
                <div className="source-meta-eyebrow">{resolvedMeta.eyebrow}</div>
                <div className="source-meta-title">{resolvedMeta.title}</div>
                <div className="source-meta-detail">{resolvedMeta.detail}</div>
              </div>}
            </div>
          )}
          {sources.length > 1 && (
            <div
              className="source-bar-grid"
              style={{gridTemplateColumns: `repeat(${sources.length}, minmax(0, 1fr))`}}
            >
              {sources.map((item) => (
                <div key={item.id} className="source-slot source-card" data-source-id={item.id}>
                  <SourceCitation label={item.label} url={item.url} compact />
                </div>
              ))}
            </div>
          )}
          {localSource && (
            <div className="local-source" data-source-id="local">
              <div className="local-source-text">{localSource}</div>
              {localMeta && <div className="local-source-meta">{localMeta}</div>}
            </div>
          )}
          {legend}
        </footer>
      </div>
      <Layer kind="border" />
    </div>
  );
}

type WindowMeta = {
  stackOrder: number;
  isActive: boolean;
  isStackedOver: boolean;
  isBehind: boolean;
  slot: WindowSlotName;
};

const WindowMetaContext = createContext<WindowMeta | null>(null);

export type WindowProps = React.PropsWithChildren<{
  slot: WindowSlotName;
  title: string;
  active?: boolean;
  enterAt?: number;
  enterMode?: 'snap' | 'scan' | 'glitch';
  seed?: number;
}>;

export function Window({
  slot,
  title,
  active = false,
  children,
}: WindowProps) {
  const meta = useContext(WindowMetaContext);
  const isActive = meta ? meta.isActive : active;
  const isStackedOver = meta ? meta.isStackedOver : false;
  const isBehind = meta ? meta.isBehind : false;
  const stackOrder = meta ? meta.stackOrder : 0;

  return (
    <section
      className={
        'glass-window' +
        (isActive ? ' focused' : '') +
        (isStackedOver ? ' stacked-over' : '') +
        (isBehind ? ' behind-window' : '')
      }
      data-window={title}
      data-window-slot={slot}
      data-stack-order={stackOrder}
      data-window-active={isActive ? '1' : '0'}
      data-stacked-over={isStackedOver ? '1' : '0'}
      data-window-behind={isBehind ? '1' : '0'}
    >
      <header className="window-title">
        <span className="dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="window-title-text">{title}</span>
      </header>
      <div className="window-body">{children}</div>
    </section>
  );
}

export function WindowStack({
  ms,
  compactFooter = false,
  footerInset = 0,
  children,
}: React.PropsWithChildren<{
  ms: number;
  compactFooter?: boolean;
  footerInset?: number;
}>) {
  const elements = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<WindowProps> => React.isValidElement(child),
  );

  const visible = elements
    .map((el, index) => {
      const enterAt = el.props.enterAt ?? 0;
      const slotRect = windowSlotRect(el.props.slot, compactFooter);
      const rect = footerInset > 0 ? {...slotRect, h: slotRect.h - footerInset} : slotRect;
      return {el, index, enterAt, rect, active: Boolean(el.props.active)};
    })
    .filter((entry) => ms >= entry.enterAt);

  // Active window sits on top of inactive ones; ties preserve declaration order.
  const ordered = [...visible].sort((a, b) => {
    if (a.active !== b.active) return a.active ? 1 : -1;
    return a.index - b.index;
  });

  const durationFrames = 15;
  const durationMs = (durationFrames / 30) * 1000;

  return (
    <div className="window-stack" data-window-stack="1">
      {ordered.map((entry, stackOrder) => {
        const isStackedOver = ordered.slice(0, stackOrder).some((below) => overlaps(below.rect, entry.rect));
        const isBehind = ordered.slice(stackOrder + 1).some((above) => overlaps(above.rect, entry.rect));
        const booting = ms >= entry.enterAt && ms < entry.enterAt + durationMs + 50;
        const mode = entry.el.props.enterMode ?? 'snap';
        const seed = entry.el.props.seed ?? 29 + entry.index * 17;

        return (
          <div
            key={entry.el.props.title + ':' + entry.el.props.slot}
            className="window-slot"
            data-slot-name={entry.el.props.slot}
            data-booting={booting ? '1' : '0'}
            style={{
              left: entry.rect.x,
              top: entry.rect.y,
              width: entry.rect.w,
              height: entry.rect.h,
              zIndex: 10 + stackOrder,
            }}
          >
            <KitBootIn
              box={{x: 0, y: 0, w: entry.rect.w, h: entry.rect.h}}
              startFrame={frame(entry.enterAt)}
              durationFrames={durationFrames}
              variant={mode}
              seed={seed}
              showBadge={false}
            >
              <WindowMetaContext.Provider
                value={{
                  stackOrder,
                  isActive: entry.active || stackOrder === ordered.length - 1,
                  isStackedOver,
                  isBehind,
                  slot: entry.el.props.slot,
                }}
              >
                {entry.el}
              </WindowMetaContext.Provider>
            </KitBootIn>
          </div>
        );
      })}
    </div>
  );
}

export function Row({
  gap = 20,
  columns,
  align = 'stretch',
  justify = 'flex-start',
  grow = false,
  className = '',
  children,
}: React.PropsWithChildren<{
  gap?: number;
  columns?: string;
  align?: React.CSSProperties['alignItems'];
  justify?: React.CSSProperties['justifyContent'];
  grow?: boolean;
  className?: string;
}>) {
  const style: React.CSSProperties = columns
    ? {
        display: 'grid',
        gridTemplateColumns: columns,
        gap,
        alignItems: align,
        flex: grow ? '1 1 0' : undefined,
      }
    : {
        display: 'flex',
        flexDirection: 'row',
        gap,
        alignItems: align,
        justifyContent: justify,
        flex: grow ? '1 1 0' : undefined,
      };
  return (
    <div className={'layout-row ' + className} data-primitive="row" style={style}>
      {children}
    </div>
  );
}

export function Column({
  gap = 16,
  rows,
  align = 'stretch',
  justify = 'flex-start',
  grow = false,
  className = '',
  children,
}: React.PropsWithChildren<{
  gap?: number;
  rows?: string;
  align?: React.CSSProperties['alignItems'];
  justify?: React.CSSProperties['justifyContent'];
  grow?: boolean;
  className?: string;
}>) {
  const style: React.CSSProperties = rows
    ? {
        display: 'grid',
        gridTemplateRows: rows,
        gap,
        alignItems: align,
        flex: grow ? '1 1 0' : undefined,
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        gap,
        alignItems: align,
        justifyContent: justify,
        flex: grow ? '1 1 0' : undefined,
      };
  return (
    <div className={'layout-col ' + className} data-primitive="column" style={style}>
      {children}
    </div>
  );
}

export function Cell({
  id,
  grow = false,
  align = 'stretch',
  justify = 'flex-start',
  revealAt,
  fadeDuration = 260,
  revealMode = 'fade',
  ms,
  className = '',
  children,
}: React.PropsWithChildren<{
  id: string;
  grow?: boolean;
  align?: React.CSSProperties['alignItems'];
  justify?: React.CSSProperties['justifyContent'];
  revealAt?: number;
  fadeDuration?: number;
  revealMode?: 'fade' | 'wipe';
  ms?: number;
  className?: string;
}>) {
  const hasReveal = revealAt !== undefined && ms !== undefined;
  const p = hasReveal ? fade(ms, revealAt, fadeDuration) : 1;
  const hidden = hasReveal && ms < revealAt;
  const fading = hasReveal && ms >= revealAt && ms < revealAt + fadeDuration;

  const contentStyle: React.CSSProperties = hidden
    ? {opacity: 0, visibility: 'hidden'}
    : revealMode === 'wipe' && fading
      ? {clipPath: `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0)`}
      : {opacity: p};

  return (
    <div
      className={'layout-cell ' + className}
      data-cell={id}
      data-hidden={hidden ? '1' : '0'}
      data-fading={fading ? '1' : '0'}
      style={{
        flex: grow ? '1 1 0' : undefined,
        alignItems: align,
        justifyContent: justify,
      }}
    >
      <div className="layout-cell-inner" style={contentStyle}>
        {children}
      </div>
    </div>
  );
}

export function FitText({
  scene,
  text,
  maxWidth,
  maxHeight,
  size,
  minSize = MIN_FONT_PX,
  family = 'sans',
  weight = 400,
  lineHeight = 1.3,
  maxLines,
  className = '',
  children,
}: React.PropsWithChildren<{
  scene: string;
  text: string;
  maxWidth: number;
  maxHeight: number;
  size: number;
  minSize?: number;
  family?: FontFamily;
  weight?: number;
  lineHeight?: number;
  maxLines?: number;
  className?: string;
}>) {
  const fitted = fitText({
    scene,
    text,
    maxWidth,
    maxHeight,
    size,
    minSize,
    family,
    weight,
    lineHeight,
    maxLines,
  });
  return (
    <div
      className={'fit-text ' + className}
      data-fit-size={fitted.size}
      style={{fontSize: fitted.size, lineHeight}}
    >
      {children ?? text}
    </div>
  );
}

export function FitHeadline({
  scene,
  text,
  maxWidth,
  maxHeight,
  size = 44,
  at,
  className = '',
}: {
  scene: string;
  text: string;
  maxWidth: number;
  maxHeight: number;
  size?: number;
  at: number;
  className?: string;
}) {
  // FitBox adds 2 * spacing/md (48px) horizontally and disables kerning (~5% wider),
  // so fit text inside maxWidth - 76 to guarantee the drawn frame stays comfortably inside its cell.
  const textMaxWidth = Math.max(120, maxWidth - 76);
  const fitted = fitText({
    scene,
    text,
    maxWidth: textMaxWidth,
    maxHeight: maxHeight - 32,
    size,
    minSize: MIN_FONT_PX,
    family: 'sans',
    weight: 500,
    lineHeight: 1.25,
    maxLines: 1,
  });
  const boxHeight = Math.max(88, Math.ceil(fitted.size * 1.25) + 38);
  return (
    <div className={'fit-headline-shell ' + className} style={{height: boxHeight}}>
      <FitBox
        text={text}
        x={0}
        y={0}
        size={fitted.size}
        maxWidth={textMaxWidth}
        padX="spacing/md"
        padY="spacing/sm"
        startFrame={frame(at)}
        durationFrames={15}
        variant="opus"
      />
    </div>
  );
}

export type HighlightBand = {
  rects: number[][];
  at: number;
  fill: string;
  staggerMs?: number;
  sweepMs?: number;
};

export function RulingPage({
  src,
  alt,
  pageWidth,
  pageHeight,
  viewBox,
  bands,
  ms,
  fitToContent = false,
  scrollTag,
}: {
  src: string;
  alt: string;
  pageWidth: number;
  pageHeight: number;
  viewBox: [number, number, number, number];
  bands: HighlightBand[];
  ms: number;
  fitToContent?: boolean;
  scrollTag?: string;
}) {
  const [vx, vy, vw, vh] = viewBox;
  const vb = `${vx} ${vy} ${vw} ${vh}`;

  return (
    <div
      className={'ruling-paper ' + (fitToContent ? 'ruling-paper-fit' : 'ruling-paper-fill')}
      data-ruling-paper="1"
      data-page-scroll={scrollTag}
    >
      <div className="ruling-stage" style={{aspectRatio: `${vw} / ${vh}`}}>
        <svg
          className="ruling-svg"
          viewBox={vb}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={alt}
        >
          <image href={src} x={0} y={0} width={pageWidth} height={pageHeight} />
        </svg>
        <Layer kind="highlighter">
          <svg className="ruling-highlight-svg" viewBox={vb} preserveAspectRatio="xMidYMid meet">
            {bands.map((band, bandIdx) => {
              if (ms < band.at) return null;
              const stagger = band.staggerMs ?? 150;
              const sweepMs = band.sweepMs ?? 250;
              return (
                <g key={bandIdx}>
                  {band.rects.map(([x1, y1, x2, y2], i) => {
                    const sweep = easeOut((ms - (band.at + i * stagger)) / sweepMs);
                    if (sweep <= 0) return null;
                    return (
                      <rect
                        key={i}
                        x={x1 * pageWidth}
                        y={y1 * pageHeight}
                        width={(x2 - x1) * pageWidth * sweep}
                        height={(y2 - y1) * pageHeight}
                        rx={3}
                        fill={band.fill}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </Layer>
      </div>
    </div>
  );
}

export function ArrowCell({
  progress,
  tone = 'gold',
}: {
  progress: number;
  tone?: 'gold' | 'cyan';
}) {
  const p = clamp01(progress);
  const stroke = tone === 'cyan' ? '#66d3f4' : '#e8ad42';
  const x2 = 8 + 78 * p;
  const showHead = p > 0.72;
  return (
    <div className="arrow-cell" aria-hidden="true">
      <svg className="arrow-svg" viewBox="0 0 100 32" preserveAspectRatio="xMidYMid meet">
        {p > 0 && (
          <line
            x1={8}
            y1={16}
            x2={x2}
            y2={16}
            stroke={stroke}
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}
        {showHead && (
          <path
            d={`M ${x2 - 11} 9 L ${x2 + 2} 16 L ${x2 - 11} 23`}
            fill="none"
            stroke={stroke}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
}

export function StampFlicker({
  at,
  seed,
  children,
}: React.PropsWithChildren<{
  at: number;
  seed: number;
}>) {
  return (
    <div className="stamp-flicker-shell">
      <Flicker
        startFrame={frame(at)}
        durationFrames={9}
        seed={seed}
        style={{position: 'relative', inset: 'auto', width: '100%', height: '100%'}}
      >
        {children}
      </Flicker>
    </div>
  );
}
