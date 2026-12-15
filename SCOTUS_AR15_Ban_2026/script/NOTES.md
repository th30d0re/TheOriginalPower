# Production Notes — Code Review: Khaya v. Cook County

Built from `script/script_source.md`, `script/clips_plan.json`, and `transcript/official_aligned.json` via `python3 -I script/build_script.py`.

## Build & Validation Summary

- **Spine:** Reframed around `analysis/precedent_bugs.md` (`BUG-01`–`BUG-10`). The Supreme Court maintains the codebase compiling the Constitution into rules; Cook County, Connecticut, and the circuit courts ran exploits through open bugs in the Court's own precedent. Every substantive interjection maps the exchange just played to a bug (`<!-- VISUAL: bug:BUG-XX -->`) and states the patch.
- **Final script:** `script/KHAYA_v_COOK_COUNTY.md`
- **Clip registry:** `script/archive/clips.yaml` (43 unique clips, 44 played turns — `c00_cold_open_kevlar` opens SEG 00 and replays chronologically in SEG 05)
- **Voice config:** `script/voices.yaml` (`emmanuel_theodore` on `omnivoice`, `oral_argument` on `archive`)
- **Clip audio (played):** 4,522.1 s (75.37 min / 1:15:22); unique clip audio: 4,489.8 s (74.83 min)
- **Emmanuel spoken words:** 10,000 words across 108 turns (~66.67 min @ 150 wpm)
- **Estimated total runtime:** 8,522.1 s (142.04 min / 2:22:02) — within the 2:00–2:30 target
- **scriptCast parser check (`scriptcast.parser.parse_transcript` + `scriptcast.markup.tokenize_markup`):** 152 turns (`emmanuel_theodore`: 108, `oral_argument`: 44); speaker IDs match `script/voices.yaml`; all 44 `Oral Argument` clip tokens resolve cleanly against `script/archive/clips.yaml`.
- **Prose & OmniVoice checks:** `python3 ../tools/check_antithesis.py script/script_source.md` reported zero CERTAIN findings and zero REVIEW findings; grep `n't .*, it's|not .*; it's|isn't about` on Emmanuel's turns returned zero hits; zero semicolons, zero raw digits, zero underscores, and zero spoken internal IDs (plain-word bug numbers "bug one" through "bug ten" appear exclusively in SEG 08); every spoken sentence sits at ≤ 25 words except the verbatim 27-word text of the Second Amendment.

---

## 1. Segment List (Estimated Times & Bug IDs)

| Segment | Title | Est. Start | Est. End | Clips Played | Emmanuel Words | Est. Segment Duration | Bug IDs |
|---|---|---:|---:|---:|---:|---:|---|
| SEG 00 | Cold Open | 00:00 | 02:07 | 1 (`c00`) | 237 | 2:07 | `BUG-02`, `BUG-05` |
| SEG 01 | The Codebase Under Review | 02:07 | 07:12 | 0 | 763 | 5:05 | `BUG-01`–`BUG-10` (stack overview) |
| SEG 02 | Who Argued, and What Was Asked | 07:12 | 08:09 | 0 | 143 | 0:57 | `BUG-01`, `BUG-05`, `BUG-08` |
| SEG 03 | Patterson's Argument | 08:09 | 51:17 | 16 (`c01`–`c16`) | 2,387 | 43:07 | `BUG-01`, `BUG-03`, `BUG-05`, `BUG-07`, `BUG-08`, `BUG-09`, `BUG-10` |
| SEG 04 | General Sauer | 51:17 | 75:46 | 8 (`c17`–`c24`) | 1,241 | 24:30 | `BUG-01`, `BUG-02`, `BUG-03`, `BUG-04`, `BUG-05`, `BUG-06`, `BUG-07`, `BUG-09`, `BUG-10` |
| SEG 05 | Prelogar | 75:46 | 119:07 | 18 (`c25`–`c41` + `c00` replay) | 2,145 | 43:20 | `BUG-01`, `BUG-02`, `BUG-03`, `BUG-04`, `BUG-05`, `BUG-06`, `BUG-07`, `BUG-08`, `BUG-09`, `BUG-10` |
| SEG 06 | Rebuttal | 119:07 | 125:35 | 1 (`c42`) | 616 | 6:28 | `BUG-03`, `BUG-04`, `BUG-06` |
| SEG 07 | What Both Sides Got Wrong | 125:35 | 127:46 | 0 | 328 | 2:11 | `BUG-01`–`BUG-06`, `BUG-10` (podium audit) |
| SEG 08 | The Bug Tracker | 127:46 | 137:47 | 0 | 1,502 | 10:01 | `BUG-01`, `BUG-02`, `BUG-03`, `BUG-04`, `BUG-05`, `BUG-06`, `BUG-07`, `BUG-08`, `BUG-09`, `BUG-10` |
| SEG 09 | Where the Court Is Headed (Prediction) | 137:47 | 140:02 | 0 | 338 | 2:15 | `BUG-01`–`BUG-05`, `BUG-08` |
| SEG 10 | Closing — The Patch Request | 140:02 | 142:02 | 0 | 300 | 2:00 | `BUG-01`–`BUG-10` (patch request) |
| **Total** | | **00:00** | **142:02** | **44 (43 unique)** | **10,000** | **2:22:02** | `BUG-01`–`BUG-10` |

Note: two clips exceed the soft 150 s guideline because they are indivisible official turns or Q&A exchanges: `c26_thomas_prelogar_home_ban` (165.1 s, turns `108:4`–`109:22`, Thomas's home-possession exchange through Prelogar's full answer) and `c28_prelogar_handguns_answer` (190.3 s, single unbroken turn `116:4`). All other 41 clips sit within 32–148 s.

---

## 2. Every `[emphasis]` Line (15 Turns)

1. `(00:32)` — "Stop the tape right there. [pause:800ms] Did you hear what Elizabeth Prelogar just conceded?" (SEG 00 cold open: Kevlar concession, `BUG-05`)
2. `(19:25)` — "Stop right there. That exchange is the challengers' costliest unforced error of the morning, sitting right on top of a critical bug in Heller." (SEG 03: Roberts/Kagan day-one common use, `BUG-03`)
3. `(22:02)` — "Pause right there. Sotomayor claimed the AR-fifteen pulverizes whatever it hits and destroys the animal." (SEG 03: hunting / underpowered contrast, `BUG-10`)
4. `(33:12)` — "Stop right on that sentence: Then it's the minority basically trumping the right of people to protect themselves." (SEG 03: denominator + self-protection contradiction, `BUG-03`)
5. `(58:38)` — "Stop the tape. That exchange pairs a weak analogy from Sauer with a massive missed opening on Reconstruction history." (SEG 04: Roberts/Sauer Boston vs Colfax/Hamburg, `BUG-04`/`BUG-06`)
6. `(78:22)` — "Freeze right on her first two sentences. Sentence one: Our nation's history of arms regulation permits bans on unusually dangerous weapons." (SEG 05: Prelogar opening, `BUG-02`/`BUG-04`)
7. `(82:57)` — "That exchange is the historical core of the case. Thomas asked for a single eighteenth- or nineteenth-century American law banning firearm ownership in the home." (SEG 05: Thomas/Prelogar 2-of-91 scorecard, `BUG-05`)
8. `(90:10)` — "Freeze right on her rescue line: today, semiautomatic firing is commonplace across most weapons, so it lacks outlier status." (SEG 05: handgun special pleading, `BUG-03`/`BUG-05`)
9. `(93:50)` — "There is moving the predicate in full view." (SEG 05: Kevlar / 5-round AR-15, `BUG-05`/`BUG-02`)
10. `(103:41)` — "Gorsuch got Prelogar to admit her outlier test could have justified banning the Colt revolver in its own era." (SEG 05: Gorsuch Colt revolver, `BUG-05`)
11. `(115:35)` — "There is the military-use bug in one sentence: It is identical to the M-sixteen except for the selective-fire button." (SEG 05: M-16 selective-fire switch, `BUG-01`/`BUG-10`)
12. `(121:36)` — "Check Patterson's opening line first. Calling the AR-fifteen the second-best-selling firearm for a decade is shorthand for tens of millions of lawful owners." (SEG 06: Rebuttal sales-rank audit, `BUG-03`)
13. `(127:46)` — "Now put the full bug tracker on the table. [pause:800ms] Justices, in Rahimi page seven forty-one, Justice Jackson looked at two years of post-Bruen confusion and wrote one candid line." (SEG 08: Bug Tracker opening, `BUG-01`–`BUG-10`)
14. `(140:02)` — "Justices, let me close directly to the nine of you. [pause:800ms] You maintain this code. These ten bugs live inside your own opinions." (SEG 10: Direct closing address)
15. `(141:22)` — "Close these ten issues in Khaya and Grant. Define the terms: hold dangerous and unusual conjunctive, and anchor common use in national lawful possession." (SEG 10: Patch request)

---

## 3. Caveats Kept in the Script

- **Lean verification boundary:** Stated in full once on first appearance (SEG 03, `20:05`), then tagged briefly at most ("The proof checks the logic, not the facts").
- **Proposed patches vs. holdings (`BUG-01`–`BUG-10`):** SEG 08 states up front that every patch is our proposal unless an existing holding is named; `BUG-06` (racial-discrimination filter) is flagged explicitly in both SEG 06 and SEG 08 as our proposal, outside existing holdings.
- **Military lineage & Heller's M-16 line (`BUG-01`):** Concedes the AR-15's military origin (ArmaLite select-fire development, M-16 adoption, 1963–64 civilian Sporter) openly; names select-fire capability as Heller's legal boundary, citing Justice Kavanaugh's statement in *Snope* (605 U.S. at 982–983) and *Staples* (511 U.S. at 602 n.1, 603, 611–612).
- **F4 omitted as a fallacy:** Per `analysis/fallacies.md`, Sotomayor expressly asked about public carry while Patterson clarified the case concerns home possession; SEG 03 credits her explicitly while preserving the burden-floor point (`BUG-05`).
- ***Caetano* concurrence vs. per curiam (`BUG-09`):** Separates unanimous per curiam holdings (modern arms covered; warfare-utility limit rejected) from Justice Alito's two-justice concurrence (conjunctive test and 200,000 stun-gun figure).
- **Statute differences (`C062`, `C063`, `C069`):** Cook County names the Ruger Mini-14 with no fixed-stock exception and has zero centerfire or caliber limit; Connecticut names only the Mini-14/5F folding-stock model and limits rifle provisions to centerfire rifles (leaving .22 LR ARs outside those provisions); neither statute bans every semiautomatic rifle.
- **Ballistics & hunting rules (`C049`, `C050`, `C064`, `C065`):** Notes exact manufacturer load tables, single-load barrel tables, and current NIJ body-armor tables remain queued for verification; separates velocity-driven fragmentation from energy/mass; separates ordinary speech on armor penetration from federal armor-piercing ammunition statutes; cites verified Ohio straight-wall rules and Michigan's 2026 zone repeal while noting many states permit .223 for deer.
- **Survey & homicide data (`C001`, `C004`, `C051`):** Notes state-ban count (~11 or 12 + D.C.) varies by definition; FBI rifle homicide totals omit an AR-15 breakout; 80–90% self-defense figures come from owner surveys (2021 National Firearms Survey / NSSF).
- **Convertibility & accessories (`C060`, T7):** Zero technical conversion instructions. Discusses convertibility strictly as a legal principle (proves too much against *Heller* handguns; conversion already a federal felony). Notes ATF NFCTA recovery counts come from secondary summaries because the ATF website returned 403. Describes bump stocks (*Cargill* 2024) and FRTs (May 2025 DOJ–Rare Breed settlement) strictly at the statutory level.
- **Machine-gun registry (`C059`, T8):** Notes ~176,000 transferable pool (2016 secondary ATF records) and $20,000–$40,000 (2026 secondary dealer reports). Confirms ATF Form 4 asks for race/ethnicity (Oct. 2025 Federal Register notice) while ATF publishes zero demographic breakdown — framing the freeze strictly as a wealth filter in a country where wealth tracks race.
- **91-law analogue scorecard (`research/analogue_table.md`):** States counting rules up front (includes cases and requested racial controls; generous intent-limited possession coding; 1791 window through 1801; 1868 window 1813–1871; notes date cutoffs shift boundary rows and *Bruen* allows cross-weapon analogies when burden and justification align). Notes 1934 NFA hearings show an organized-crime rationale with no racial eligibility rule.
- **English law under *Bruen*:** Notes *Bruen* never banned English history wholesale (*Heller* cited the 1689 Bill of Rights) while discounting remote medieval and obsolete Tudor statutes, and notes taxation/representation preceded Lexington and Concord.
- **Contested and qualified racial history:**
  - **Bogus slave-patrol thesis:** Explicitly described as hotly contested, presenting both Bogus/Anderson and Finkelman/drafting-record counterarguments.
  - **Colfax (1873) & Hamburg (1876):** Notes defenders were initially armed and many killed after surrender/capture; flags Colfax death toll (~62 to >150) as contested.
  - **Florida 1893 / *Watson v. Stone* (1941):** Identifies Justice Buford's special concurrence as noting both racial disarmament and camp homicides while candidly noting he had no statistics; leaves Mose Watson's race unstated.
  - **Wilmington (Willinger) & Texas (Rivas):** Presents both the 80% Black prosecution share in Wilmington and Rivas's finding of broad early Texas enforcement before 1890s racial disparity.
  - **Modern statutes:** States explicitly that Cook County and Connecticut are facially neutral modern laws passed after mass shootings with zero racial motive alleged in the briefs.
- ***DeShaney* / *Castle Rock* (`C052`):** Notes no general due-process duty outside custody and no property entitlement to mandatory arrest enforcement.
- **1994 federal AWB:** Cites verified 2004 DOJ Koper evaluation ("small at best and perhaps too small for reliable measurement," noting large-capacity magazines as the stronger factor) and notes later mass-shooting studies stay disputed on method.
- **Justice map (SEG 09):** Explicitly framed as a prediction from questioning patterns and doctrinal hooks ahead of a 2027 ruling.

---

## 4. Open Questions for Emmanuel

1. **Replay of `c00_cold_open_kevlar` in SEG 05:** `c00_cold_open_kevlar` plays at `00:00` (cold open) and replays chronologically at `93:18` inside Alito's questioning. Confirm whether to keep the chronological replay or cut the second playback (-32 s).
2. **Two clips > 150 s (`c26` 165 s, `c28` 190 s):** `c28_prelogar_handguns_answer` (`116:4`) is one unbroken 190-second turn by Prelogar, and `c26_thomas_prelogar_home_ban` (`108:4`–`109:22`) is one complete Q&A sequence. Confirm keeping both intact.
3. **Personal backpack-kit line (SEG 03, `23:54`):** Kept your personal line ("I run twenty-two long rifle through nine-millimeter from one backpack kit myself"). Confirm keeping it on camera in an episode addressed directly to the nine justices.
4. **Pending `claims.csv` verifications for studio slide cards:** Confirm exact manufacturer load numbers (`C049`, `C064`), current NIJ body-armor table (`C065`), and state-ban count (`C001`) before rendering data cards.
5. **Pronunciation guide for OmniVoice:** Verify `Khaya`, `Cruikshank`, `Caetano`, `Bruen`, `Rahimi`, `DeShaney`, `launcegays`, `Sarani`, `ArmaLite`, `Snope`, and `Bevis` in a pronunciation map before synthesis.
6. **Bug-tracker standalone cut:** SEG 08 (`127:46`–`137:47`, 10:01) works cleanly as a standalone 10-minute video ("Ten Bugs in the Supreme Court's Second Amendment Code") with zero clip-audio dependencies.
