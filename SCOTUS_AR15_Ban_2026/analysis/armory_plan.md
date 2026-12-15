# Armory: AR-15 loadout viewer — wave plan

Requested 2026-12-05 by Emmanuel. A video-game style "attachment" view of the AR-15: one rifle in 3D, part slots that swap, and presets that show how ban states regulate looks and features while the rifle's function stays the same.

## Thesis it serves
Feature bans regulate how an AR-15 looks and how its magazine is released. Compliant builds keep the same action, cartridge and barrel. Only a ban on all semi-automatic rifles would remove the platform. Every claim on screen must trace to a statute, regulation, or official guidance.

## Hard limits
- Outside parts only. No internal parts, no conversion steps, no machining or printing instructions.
- Select-fire (M16, M4) appears only as an external selector marking with an "NFA machine gun, civilian transfer frozen 1986" label.
- Mag-lock / fixed-magazine devices appear as an external part with the statute's definition as a label. The screen does not show how the device works inside.
- Every state badge cites its section. "Unverified" rules are not shown.

## Default presets (Emmanuel can change these)
1. Standard AR-15: 16" carbine, collapsible stock, pistol grip, flash hider, detachable magazine.
2. M16A2: 20", fixed A2 stock, carry handle, select-fire marking (comparison only).
3. M4: 14.5", collapsible stock, select-fire marking (comparison only). Uses m4.glb.
4. 1994 federal "post-ban": no bayonet lug, no flash hider, fixed or pinned stock. This is the before/after-ban pair with preset 1.
5. California featureless: fin grip, fixed stock, no flash hider.
6. California fixed magazine: mag-lock device, magazine releases only with the action open (Pen. Code § 30515(b) definition). Keeps the pistol grip and adjustable stock.
7. New York SAFE Act compliant.
8. New Jersey / Maryland / Illinois-Cook County compliant (the research wave decides which are distinct).
9. Massachusetts after Chapter 135 (see the claim check below).
10. Ruger Mini-14 side by side: same cartridge, outside most feature lists. Uses mini14.glb.

## Waves
| Wave | Work | Agent | Output |
|---|---|---|---|
| W0 research | State rule matrix with statute text, and the Massachusetts printing claim | agy claude-opus (network) | research/armory_state_rules.md + stage-os/src/armoryRules.json |
| W0b review | Independent check of W0 against opened sources | different vendor (Codex after quota reset) | review notes appended to the same file |
| W1 engine | Armory scene: slot model, preset switcher, before/after split, rule badges from armoryRules.json, camera orbit, part highlight | Codex or agy claude | stage-os/src/scenesArmory.tsx, armoryPresets.json, tests |
| W2 parts | New outside-part meshes: fin grip, fixed A2 stock, carry handle, A2 front sight, bayonet lug, muzzle brake vs flash hider, mag-lock block, 20"/14.5" barrels, thumbhole stock | Blender work from video/models_src/ar15_82 | ar15_parts.glb with one node per variant |
| W3 script | Which lines trigger the armory, new voice lines if needed (Grok drafts, Emmanuel approves, then record) | orchestrator + Grok | scenes.json entries, batch file |
| W4 verify | 1920×1080 studio check of every preset, a reviewer pass on every badge | orchestrator | screenshots, sign-off |

## Claims to check before they go on screen
- **MA printing:** "In Massachusetts you can print your own AR, embed a laser-engraved metal plate with a serial number, register it within 7 days, and it's lawful with an LTC." Our own notes conflict with this. ch135_port.md C011 says the AR-15 is banned by name in MA. C014 says § 131M exempts only firearms lawfully possessed on Aug 1, 2024. W0 must open G.L. c. 140 §§ 121, 121B, 121F, 131M and the Chapter 135 serialization sections, and state exactly what a newly made AR-pattern rifle needs in MA, if it is allowed at all.
- **Fixed-magazine definitions** by state (CA § 30515(b), NY, NJ, others) and whether a mag-lock that releases only when the action is open meets each one.
- **"Systems have caught up so efficacy barely changes":** this is opinion. Present it as Emmanuel's view, or cite a source.

## Script point from Emmanuel (2026-12-05): "AR-15 bans are effectively semi-auto bans"
Massachusetts shows why people say this. G.L. c. 140 § 121(f) makes a "copy or duplicate" of any listed rifle out of any firearm that (A) can accept a detachable magazine and (B) has substantially similar internal components, or a receiver the same as or interchangeable with a listed firearm. The list (§ 121(e)) names many platforms, not only the Colt AR-15. So the test reaches semi-automatic rifles that do not look like an AR-15 at all. Draft framing for the armory segment: the law is written as an AR-15 ban but works as a broad semi-automatic ban, which is why critics call it an assault-weapons ban in name only.
Keep it precise on screen: the Ruger Mini-14 is not in the § 121(e) list, so the reach is broad, not total. Before the line is recorded, open the 2016 AG enforcement notice and confirm current Mini-14 treatment (research gap 5 and C011).
Armory preset idea: a "Massachusetts" row that shows the copy-or-duplicate test catching a non-AR semi-auto with a detachable magazine, next to the Mini-14.

## Claim to check: FN SCAR and the AR-15 lower (Emmanuel, 2026-12-05)
Emmanuel: the SCAR in the Supreme Court Police photo is caught by these bans; SCAR uppers can go on an AR-15 lower (or a modified one); the SCAR is piston-driven instead of direct impingement.
- Piston vs direct impingement: standard description (SCAR is short-stroke gas piston). Confirm from FN.
- "SCAR upper on an AR-15 lower": UNVERIFIED. The factory SCAR uses its own lower/trigger module; it shares AR-15 magazines (SCAR 16) and AR pistol grips. Find whether a factory or aftermarket part lets a SCAR upper run on an AR-15 lower, and name it, before it goes on screen.
- Banned where: check each jurisdiction in research/armory_state_rules.md for SCAR by name (CA § 30510, IL PICA lists, Cook County § 54-211, MA § 121(e), NY, NJ, MD, CT, WA, CO, DE, HI) and by features. Expected: caught by feature tests (pistol grip, folding stock, flash hider) everywhere a one-feature or two-feature test applies.
Add this to the W0b review brief.
