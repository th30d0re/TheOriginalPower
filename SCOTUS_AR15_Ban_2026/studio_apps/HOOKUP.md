# Argument Studio app hookup

The module exports `Dock`, `SpeakingTime`, and `Leanings`. Each app renders its own glass window — drag by the title bar, close button and Esc, remembered position, on-screen clamping, focus moves in on open and returns to the dock launcher on close. The host mounts three elements and imports one stylesheet.

Add these exact imports:

```tsx
import { Dock } from './studio_apps/src/Dock';
import { SpeakingTime } from './studio_apps/src/SpeakingTime';
import { Leanings } from './studio_apps/src/Leanings';
import './studio_apps/src/styles.css';
```

Mount with these exact lines inside a `position: relative` desktop area:

```tsx
const [open, setOpen] = useState({ 'speaking-time': false, leanings: false });

<Dock onOpen={(app) => setOpen((state) => ({ ...state, [app]: true }))} />
{open['speaking-time'] && (
  <SpeakingTime turns={turns} currentTime={currentTime} onSeek={seekAudio}
    onClose={() => setOpen((state) => ({ ...state, 'speaking-time': false }))} />
)}
{open.leanings && (
  <Leanings turns={turns} currentTime={currentTime} onSeek={seekAudio}
    onClose={() => setOpen((state) => ({ ...state, leanings: false }))} />
)}
```

- `turns` is `studio/public/data/turns.json` (`speaker, start, end, page_line, text`); `currentTime` is the audio playhead in hearing seconds; `onSeek` receives seconds. `onClose` is optional — omit it to render the window without a close button.
- The dock buttons carry `data-launcher="speaking-time"` and `data-launcher="leanings"`; the window shell uses those hooks to return focus on close.
- Windows are 910×850, absolutely positioned, and clamp to their offset parent.
- Leanings fetches `/data/justice_turns.json`, `/data/labels_a.json`, and `/data/labels_b.json` at runtime (the gallery's `vite.config.ts` serves them from `analysis/leanings/`). A host must serve the same three URLs. Until all three exist, align, and validate, the app shows "Labels are not ready yet" and renders no label data.

Run the standalone gallery at the reserved port:

```sh
cd studio_apps
npm install
npm run dev      # http://127.0.0.1:5195
```

Gallery URL params for repeatable checks: `?windows=speaking-time,leanings&t=5122&dyslexic=1`.

Checks: `npm test` (verified minute totals, duration clamping, lectern boundaries, label-file alignment), `npx tsc --noEmit`, and `npm run check:browser` (Chromium opens both windows through the dock, exercises Esc/focus/seek/table view, asserts bounds and no horizontal overflow, and writes 1920×1080 screenshots to `screenshots/`).
