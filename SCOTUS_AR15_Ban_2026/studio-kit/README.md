# Argument Studio — studio-kit

React 18 + TypeScript component library for 1920×1080 “code review” slides over Supreme Court oral-argument audio. No runtime dependencies beyond `react` / `react-dom` (peers). Styling is plain CSS (`src/theme.css`).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Gallery at `http://127.0.0.1:5179` with progress slider + play |
| `npm run build` | Library build → `dist/studio-kit.js` + `dist/theme.css` + `.d.ts` |
| `npm test` | Vitest (render contract, progress reveal, logic highlighting; optional Playwright screenshots) |

## Contract (`src/schema.ts`)

Exported types: `TermLine`, `Payload`, `SlideKind`, `Slide`. `Payload` is a discriminated union on `kind`: `terminal`, `diff`, `review`, `checks`, `lint`, `blame`, `lean`. Each gallery slide in the parent app supplies a `Slide` with optional `payload`, `in`/`out` seconds on official audio, and `mode` `pause-tape` | `over-tape`.

## Components

Each component accepts its payload slice plus `progress` in `[0, 1]`. Rendering is deterministic: no timers or internal animation state. `progress` drives typed terminal output, diff/check line reveal, and similar. At `progress === 1` everything is visible.

| Export | Props | Role |
|--------|-------|------|
| `TerminalPanel` | `payload: { kind: 'terminal' }`, `progress` | macOS-style terminal; `$` cmd lines; ok/err/warn/dim colors |
| `DiffBlock` | `payload: { kind: 'diff' }`, `progress` | Unified diff with `@@` hunks, tinted +/- rows |
| `ReviewComment` | `payload: { kind: 'review' }`, `progress` | PR inline thread; severity pill; markdown-lite body; verdict badge |
| `CheckRuns` | `payload: { kind: 'checks' }`, `progress` | CI check list; checks resolve in order |
| `LintReport` | `payload: { kind: 'lint' }`, `progress` | ESLint-style diagnostics + tally |
| `BlameView` | `payload: { kind: 'blame' }`, `progress` | git-blame gutter for transcript quotes |
| `LeanInfoview` | `payload: { kind: 'lean' }`, `progress` | Lean 4 infoview (`⊢` goal, optional `highlight` row) |
| `SlideFrame` | `children`, optional `kind`/`title`/`cite`/`refs`/`scale` | 1920×1080 stage with title bar and footer |

## Helpers

- `renderPayload(payload, progress)` — exhaustive switch over `Payload`; returns the matching panel element.
- `highlightLogic(text)` — wraps logic glyphs (`∀ ¬ ↔ ∨ ∧ → ⇒ ⊢ ⊥ ∴`) in `.sk-logic` (amber) for monospace text.
- `markdownLite(body)` — `**bold**`, `*italic*`, `` `code` `` for review bodies.
- `revealedCount` / `revealedText` / `clampProgress` — shared progress math.

## Theming

Import `studio-kit/theme.css` (or `import '@argument-studio/studio-kit'` which pulls it). CSS variables: `--sk-bg`, `--sk-raised`, `--sk-parchment`, `--sk-amber`, `--sk-cyan`, `--sk-text`, etc. Fonts: IBM Plex Mono (UI), Archivo 700 (titles), Source Serif 4 (prose).

## Gallery

`gallery/` holds sample payloads from **25-238** (AR-15 ban argument) and previews each component inside `SlideFrame`. Use the progress slider or **play** to scrub reveal timing.

## Consumers

```tsx
import { SlideFrame, renderPayload, type Slide } from '@argument-studio/studio-kit';

export function SlideView({ slide, progress }: { slide: Slide; progress: number }) {
  if (!slide.payload) return null;
  return (
  <SlideFrame kind={slide.kind} title={slide.title} cite={slide.cite} refs={slide.refs}>
    {renderPayload(slide.payload, progress)}
  </SlideFrame>
  );
}
```