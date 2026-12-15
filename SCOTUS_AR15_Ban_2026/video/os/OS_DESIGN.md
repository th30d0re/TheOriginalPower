# Canvas OS design

## Desktop grammar

Canvas OS is a 1920×1080 review workstation. A 64 px menu bar names the consolidated cases, the active review surface, and the current bug. An 88 px dock exposes the applications needed for the current argument. The canvas holds one to three windows. `CompactBorder` supplies the thin window perimeter.

The viewer learns four operations during the cold open: tape playback, tape freeze, source expansion, and checker status. Later scenes reuse those operations with the same geometry and color semantics.

## Applications

- **Hearing player:** speaker portrait, official transcript, waveform, and playhead. Live audio gives this window focus. Emmanuel’s interruption freezes the waveform, lowers the window to 45% opacity, and transfers focus.
- **Opinion viewer:** embeds an official page raster. It opens on the full page, draws normalized highlight boxes, and pushes into the cited crop. The raster remains unchanged. The future `rulings.json` fields map directly to page image, crop image, boxes, quote, and citation.
- **Logic workbench:** reveals a spoken sentence, beginner pseudocode, exact Lean, and a terminal command. Matching terms retain matching colors through every view. A `VERIFIED` strip means the conclusion follows from the displayed premises. The terminal preserves Lean’s actual silence on success.
- **Issue tracker:** shows BUG-01 through BUG-10, severity, location, repro, and proposed patch from `analysis/precedent_bugs.md`.
- **Specification editor:** presents the enrolled Second Amendment text and structural annotations.
- **Statute diff:** compares the two challenged laws by named models, feature predicates, and scope.
- **Patch request:** later segments collect proposed rule changes into a pull-request view tied to bug IDs.

Later segments also need **Analogue Table** for historical-law records, **Justice Map** for questions and branches, **Evidence Ledger** for source status, and **Proof Graph** for longer theorem chains. These applications inherit the same focus and source rules.

## Window states and focus

`live` uses a cyan activity trace. `focused` uses a 2 px amber border. `background` uses a 1 px brown border and muted headings. `frozen` lowers content opacity and holds the last playhead position. `verified` adds a cyan result strip. `contradiction` uses red for the failed assertion or conflicting branch.

One window holds focus. A second or third window may retain source context. Focus transfers through border color, luminance, and z-order. The canvas contains no more than three open windows.

## Motion

- Window arrival: `BootIn` Argon, `scan` for sources, `snap` for tools, `glitch` for contradiction discovery.
- Border and highlight construction: `DrawRect` Argon.
- Data paths and term links: `DrawLine` Argon.
- Focus transfer: `Flicker` Opus on the incoming window; `PowerDown` Opus on the outgoing window.
- Labels and checker state: `FitBox` Opus.
- Opinion framing: `FitBox` around the page, followed by a restrained crop push.

Kit additions required: `WindowFocusTransfer`, `WaveformScrubber`, `NormalizedHighlight`, `OpinionPushIn`, and `DockState`. Each part composes existing kit primitives and adds layout or camera behavior.

## Type and color

Inter carries narration and quotations. Menlo carries files, functions, predicates, bug IDs, and terminal text. Minimum text is 28 px. Menu and dock use 28 px; window titles 30–32 px; code 28–34 px; body 36–40 px; quotations 40–56 px; sequence titles 60–68 px.

Background `#0d1b2a`; raised surface `#13263a`; official paper `#e8c99b`; inactive border `#8a6a45`; focus and assumption `#e0a33c`; statute or operation `#e08a3c`; contradiction and bug `#e05252`; sourced speech, coverage, or successful check `#4fc3e8`; primary text `#f1e6d2`; secondary text `#a8977c`.

For F1: `Penetrates` is cyan, `HighCap` is amber, `Banned` is red, and the concrete arm is parchment. Those assignments persist across sentence, pseudocode, and Lean.

## Sound vocabulary

| Event | Kit cue | Silence rule |
|---|---|---|
| Window locks | `BootIn:snap.argon.reticle snap lock` | Use during an editorial gap. |
| Source scan completes | `BootIn:scan.argon.scan complete` | Omit during quoted audio. |
| Highlight closes | `DrawRect.argon.lines meet` | Play once for the final box. |
| Link reaches result | `DrawLine.argon.terminal lock` | Omit while Emmanuel speaks. |
| Tape freezes | `Flicker:powerDown.argon.rail unlatch` | Place inside the scripted pause. |
| Checker label appears | `FitBox.opus.cursor out` | Use after the returned prompt. |
| Contradiction locks | `BootIn:glitch.argon.frame lock` | Reserve for a proved failure. |

All speech regions stay silent. Structural cues run in pauses and editorial gaps at the kit’s authored gains.
