# 3D model credits (for the video description)

Outside parts only. Every .glb that `stage-os/src` loads is covered here (checked 2026-12-25).

| Shown as | Source | Author | Licence / note |
|---|---|---|---|
| M4 (`ar15_colt.glb`) | SolidWorks assembly "COLT AR-15A3", `GFiles/AR/AR15 Complete/`, created 2017-05-01, saved 2018-07-05; read with OpenSW | **not known**: the files name no author | none stated. Its magazine is from `ar15_cad.glb`. The magazine catch, safety lever and lower pins on every AR lower also come from this set |
| AR-15 with the rail (`ar15_rail.glb`) | `ar15_dd.glb` + rail and forward grip of `ar15_cad.glb` + launcher below | Deterrence Dispensed, JStark1809, De_Biasi8 | built by `armory/build_shared.py` |
| Grenade launcher (`launcher`) | "M203 - Airsoft", https://www.thingiverse.com/thing:2112813 | De_Biasi8; rail by mattroberts, https://www.thingiverse.com/thing:4757 | **CC BY: credit required.** Changed: fitted to the rifle |
| M16A2 base rifle (`ar15_cad.glb`) | "M4A1 - CAD Assembly and Schematics", `GFiles/AR/M4A1/M4A1.step`, 2020-03-24; signed in `M4A1.txt` | JStark1809 | none stated |
| Civilian AR-15 base rifle (`ar15_dd.glb`) | "AR-15 CAD and Blueprints" V1.1 | Deterrence Dispensed | ReadMe: use the models as a base for parts; no formal licence |
| Fin grip (`grip.fin`) | "AR-15 Compliant Fin Grip Mk I - Left Handed Remix", https://www.thingiverse.com/thing:3015586 | drstock; remix of a grip by jveta172, https://www.thingiverse.com/thing:2031729 | **CC BY: credit required.** Changed: scaled and fitted to the rifle |
| 10-round magazine (`magazine.10`) | Waffle Mag 2.0, "AR Ten Round Mag Body" + "AR Mag Baseplate" (STEP) | Spooky (Det_Disp); original AR magazine model by Ivan | see the Waffle ReadMe |
| A2 carry handle (`carryHandle.a2`) | "Printable Carry Handle and FSB" (STEP), ReadMe dated 3-27-25 | SCSM | see its ReadMe |
| Muzzle brake (`muzzle.brake`, `muzzle.brakePinned`) | "5.56/.223 Muzzle Brake", FOSSCAD MEGA PACK v4.8 (Ishikawa) | FOSSCAD; the ReadMe names no author | pack licence: GPL v3. Changed: weld spot added on the pinned version |
| Accessories in the "all kinds of varieties" scenes (`ar15_options.glb`, built by `build_options.py`) | parts above, plus: Waffle Mag 2.0, 20 and 40 rounds; SOPMOD stock; Minimalist stock; Phantom flash hider; 75-round drum; angled grip; FTN.2 mini suppressor | Spooky (Det_Disp); Shanrilivan; WarFairy; LTS; nils; @abrenoch; FTN.2 names no author | the stocks, flash hider and drum are from FOSSCAD MEGA PACK v4.8 (GPL v3); angled grip and suppressor state no licence |
| 5-round magazine, cut open (`ar15_block5.glb`, built by `build_block5.py`) | body: the rifle's own 30-round magazine; follower: same magazine set (Deterrence Dispensed); the block, the spring and the cartridges are simple shapes made here | Deterrence Dispensed | as `ar15_dd.glb` |
| Mini-14 (`mini14.glb`) | Blend Swap 68521 | 7bdidkw | page says CC0 and also "fan art, no commercial use"; the video is not monetized |

Draft text for the description:

> 3D models: M4A1 CAD by JStark1809. AR-15 reference model by Deterrence Dispensed. Waffle Mag 2.0 by Spooky
> (original AR mag model by Ivan). Printable Carry Handle by SCSM. Mini-14 by 7bdidkw (Blend Swap 68521).
> Muzzle brake from the FOSSCAD MEGA PACK v4.8 (GPL v3), modified.
> Fin grip: "AR-15 Compliant Fin Grip Mk I - Left Handed Remix" by drstock, after jveta172
> (thingiverse.com/thing:3015586), CC BY, modified.
> Accessories: SOPMOD stock by Shanrilivan, Minimalist stock by WarFairy, Phantom flash hider by LTS and 75-round drum by nils
> (FOSSCAD MEGA PACK v4.8, GPL v3), angled grip by @abrenoch, FTN.2 suppressor.
> Grenade launcher: "M203 - Airsoft" by De_Biasi8 (thingiverse.com/thing:2112813), CC BY, modified.

Only in the armory app (`armory_extra.glb`, port 5197). Add these to the description if a picture from the armory goes in the video:
grips by mr2quik (thing:415331, CC BY-SA), henkel111 (thing:2821542 and 2865081, CC BY), NyNShawty (thing:5332499, CC BY) and
mussy (thing:4576690, CC BY-NC-ND: no changed versions, non-commercial); printable stock by @ProSpaceDog; gas tube, rail, rail covers
and rail screws by JStark1809; bolt carrier and buffer from the SolidWorks Colt set.

Made in this project (no outside credit): the A2 fixed stock (`build_furniture.py`), the pinned stock
(`build_kit.py`, from the base stock), the thread protector, the magazine lock block, and the action-open magazine lock (`armory/build_shared.py`).

Also only in the armory app (`armory_more.glb`, from `armory/build_more.py`): DS1913 lower by nguyenkvvn; folding brace by @phil_phisher (free to
remix with credit); angled grip by @abrenoch; Waffle Mag 2.0 by Spooky (Det_Disp); FTN.2 suppressors (author not named in the files);
from FOSSCAD MEGA PACK v4.8: 75-round drum by nils (GPL v3), bolted lower by RollaTroll, Atlas, Hanuman, Minimalist stock and Sisyphus grip
adapter by WarFairy, SOPMOD stock by Shanrilivan, lower, stock, tube and bump stock by Disruptive Solutions, coupler by md123, flash hiders and
race trigger by LTS, target trigger by raptor. The small receiver pins, the semi-auto hammer group and the springs are Deterrence Dispensed. Trigger parts shown beside the gun: Deterrence Dispensed (semi-auto), JStark1809 (full-auto), Super Safety V4.4
pack (cam and lever; find the author before a picture of it goes in the video). The launcher's rail clamps are made here.

In the models folder but not loaded by any scene: `ar15_swap.glb`, `ar15_parts.glb` (from `82-ar_15.rar`), `m4.glb`.
Add a credit here if a scene starts to use one of them.

Cargill trigger scene (`trigger_semi.glb`): lower, trigger, hammer, disconnector and safety are Deterrence Dispensed, semi-auto only. The two pins are made here.
