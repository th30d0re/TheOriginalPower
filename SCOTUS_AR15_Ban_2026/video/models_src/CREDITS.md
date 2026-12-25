# 3D model credits (for the video description)

Outside parts only. Every .glb that `stage-os/src` loads is covered here (checked 2026-12-25).

| Shown as | Source | Author | Licence / note |
|---|---|---|---|
| M4 (`ar15_colt.glb`) | SolidWorks assembly "COLT AR-15A3", `GFiles/AR/AR15 Complete/`, created 2017-05-01, saved 2018-07-05; read with OpenSW | **not known**: the files name no author | none stated. Its magazine is from `ar15_cad.glb` |
| M16A2 base rifle (`ar15_cad.glb`) | "M4A1 - CAD Assembly and Schematics", `GFiles/AR/M4A1/M4A1.step`, 2020-03-24; signed in `M4A1.txt` | JStark1809 | none stated |
| Civilian AR-15 base rifle (`ar15_dd.glb`) | "AR-15 CAD and Blueprints" V1.1 | Deterrence Dispensed | ReadMe: use the models as a base for parts; no formal licence |
| Fin grip (`grip.fin`) | "AR-15 Compliant Fin Grip Mk I - Left Handed Remix", https://www.thingiverse.com/thing:3015586 | drstock; remix of a grip by jveta172, https://www.thingiverse.com/thing:2031729 | **CC BY: credit required.** Changed: scaled and fitted to the rifle |
| 10-round magazine (`magazine.10`) | Waffle Mag 2.0, "AR Ten Round Mag Body" + "AR Mag Baseplate" (STEP) | Spooky (Det_Disp); original AR magazine model by Ivan | see the Waffle ReadMe |
| A2 carry handle (`carryHandle.a2`) | "Printable Carry Handle and FSB" (STEP), ReadMe dated 3-27-25 | SCSM | see its ReadMe |
| Muzzle brake (`muzzle.brake`, `muzzle.brakePinned`) | "5.56/.223 Muzzle Brake", FOSSCAD MEGA PACK v4.8 (Ishikawa) | FOSSCAD; the ReadMe names no author | pack licence: GPL v3. Changed: weld spot added on the pinned version |
| Mini-14 (`mini14.glb`) | Blend Swap 68521 | 7bdidkw | page says CC0 and also "fan art, no commercial use"; the video is not monetized |

Draft text for the description:

> 3D models: M4A1 CAD by JStark1809. AR-15 reference model by Deterrence Dispensed. Waffle Mag 2.0 by Spooky
> (original AR mag model by Ivan). Printable Carry Handle by SCSM. Mini-14 by 7bdidkw (Blend Swap 68521).
> Muzzle brake from the FOSSCAD MEGA PACK v4.8 (GPL v3), modified.
> Fin grip: "AR-15 Compliant Fin Grip Mk I - Left Handed Remix" by drstock, after jveta172
> (thingiverse.com/thing:3015586), CC BY, modified.

Made in this project (no outside credit): the A2 fixed stock (`build_furniture.py`), the pinned stock
(`build_kit.py`, from the base stock), the thread protector, the magazine lock block.

In the models folder but not loaded by any scene: `ar15_swap.glb`, `ar15_parts.glb` (from `82-ar_15.rar`), `m4.glb`.
Add a credit here if a scene starts to use one of them.
