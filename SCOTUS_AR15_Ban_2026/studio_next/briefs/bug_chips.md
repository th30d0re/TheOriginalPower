The Bugs app is `studio_next/src/apps/Bugs.tsx` (styles in `bugs.css`, tests in `Bugs.test.ts`). Another agent built it; keep its structure. Emmanuel wants an icon for every bug, a chip for its level (P0, P1, P2), and bugs assigned to specific justices, which he can play with.

Data is ready in `studio_next/public/data/bugs.json`. Do not edit the data or its generator.
- Each bug now has `icon` (SVG path data, 24x24 viewBox, stroke, no fill, round caps and joins), `owner` (speaker id such as `alito`) and `why` (one sentence).
- `levels.P0|P1|P2` has `name` ("Critical"), `means` ("Decides this case") and `icon`.
- Portraits: see `src/speakers.ts`. Names: `JUSTICE_NAMES` in `src/apps/data.ts`.

Build:
1. `src/apps/BugChip.tsx`: `<BugIcon/>` and `<LevelChip/>`. A level chip always shows icon + "P0" + color, so color is never the only signal. P0 red, P1 amber, P2 cyan, from the existing tokens. Text at least 12px, contrast at least 4.5:1.
2. Use them everywhere the Bugs app names a bug: timeline rows, detail card, legend, table, mind map (bug icon inside the node when it fits, count stays readable).
3. A third view, "Assigned to", next to "Where they come up" and "Mind map". One card per justice (nine cards): portrait, name, their bugs with icon, name, level chip and the `why` sentence. A justice with none says "No bugs assigned".
4. Reassigning: each bug has a labelled native select (keyboard friendly) to move it to another justice. Keep his choices in `localStorage` (wrap reads and writes in try/catch, ignore unknown ids). When a bug is moved, replace `why` with "Assigned by you". A "Reset" button restores the defaults and shows only when something changed. The detail card also shows the current owner.
5. Group chat (`src/TranscriptChat.tsx`): on Emmanuel's own recorded lines, show small chips for the bugs that line is about. Match by `hits[].id` to the interjection id. At most three chips, then "+2". Each chip: bug icon, short name, level. Clicking one opens the Bugs app on that bug (App.tsx holds `bugsOpen`). The chips sit in normal flow under the bubble text and never cover text or change the height while a line plays.

Rules: no absolute or fixed positioning, z-index or negative margins in these styles. Nothing overlaps inside a window. Work at narrow window widths too. Match the current theme. Do not touch `stage-os/`, `studio/`, port 5178, `public/interjections/` or the hearing data. A dev server already runs on 5198: do not stop or start servers. Do not commit. Do not start other agent CLIs or use osascript.

Add tests to `src/apps/Bugs.test.ts` (default owners cover all nine justices, reassign and reset, bad saved data is ignored). Run `npx tsc --noEmit` and `npx vitest run`, and fix what fails. End with the files changed and the test result.
