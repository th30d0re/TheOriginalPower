# Long-form Script Outline — "Code Review: Khaya v. Cook County"

Working title options:
- *Code Review: The AR-15 Case, Line by Line*
- *The Supreme Court Heard the AR-15 Case. Here Is What They Missed.*

Audience: the nine justices first; everyone who wants the reasoning second.
Target runtime: 2:00–2:30. Argument audio played ≈ 70–80 min; interjections ≈ 60–70 min.

## Frame (Emmanuel, 2 Dec — supersedes the audience line above)

**The code under review is the Supreme Court's own precedent.** The justices maintain the code that
compiles the Constitution into rules. They left bugs: contradictions and undefined terms across
Miller, Heller, Caetano, Bruen, Rahimi, and a decade of cert denials. Cook County and Connecticut
exploit those bugs; the circuits upheld the bans through them. Each interjection maps an exchange
in the argument to an open issue in `analysis/precedent_bugs.md` (BUG-01…BUG-10). The video closes
with a patch request to the nine maintainers: define the terms, pick the date, name the line.
Tone: firm and respectful — "review your own code."

---

## Format

**Play → pause → interject.** The argument runs in order. Emmanuel stops the tape at decision
points, makes one point, shows one card, and resumes. Chronological order keeps each question
in context; a justice's question never appears without the answer that followed it.

**Visual layer: group-chat transcript.** Each turn renders as a chat bubble: name, photo,
side color (challengers / United States / respondents / bench). Bubbles are generated from
`transcript/attributed.json` (speaker + timestamps), so they sync to the audio automatically.
Build our own design. Do not copy the reference channel's layout or C-SPAN's graphics.

**Interjection cards (4 types):**
| Card | Shows | Source |
|---|---|---|
| ⚖️ Holding | Exact quote from Heller/Bruen/Staples/Caetano with page cite | `research/primary_sources.md` |
| 🧮 Theorem | The argument as premises → conclusion, with "✔ checked in Lean" and the theorem name | `analysis/formal_logic.md`, `analysis/fallacies.md`, `formal/` |
| 📜 History | Statute text, year, who it targeted | `research/history_2a.md`, `research/analogue_table.md` |
| 📊 Data | One number, one source, one date | `factcheck/claims.csv` (VERIFIED rows only) |

**Code-review frame (recurring device):** the Constitution is the spec; Heller/Bruen are the
test suite; the ban is the diff. Each interjection is a review comment that ends with a
verdict: ✅ passes / ❌ fails, test named.

**Rules for the interjections:**
1. Give the speaker's best reading before rebutting it (both readings for F12).
2. Separate the record from the read: "She said X (timestamp). I read that as Y."
3. One interjection = one point. Longer analysis goes to the chapter breaks.
4. Every number on screen is a VERIFIED row in `claims.csv`.

---

## Audio source

All timestamps in this file are on the **official audio** timeline (`audio/raw/25-238.mp3`).
C-SPAN timestamps elsewhere = official + 6:02 (measured offset 362 s ± 2 s).
Quote text from `transcript/official_aligned.md` (page:line cited).

### Notes

- Use the **official Supreme Court audio** (supremecourt.gov, expected Fri 4 Dec). It is a
  government work and free to use. Re-sync bubbles to it with `transcript/merge.py`.
- The C-SPAN file (`video/source/`) is for research only. Its graphics and encoding belong to
  C-SPAN. Do not publish its picture.
- Replace every quote with the official transcript's wording before recording.

---

## Chapter plan

### 0. Cold open (≈ 3 min)
- Clip: **1:42:13–1:42:38** — Alito: do hunting rifles penetrate Kevlar? Prelogar: they
  "potentially are able to."
- Interjection: "Then what does this law actually ban?" Card: the two statute definitions,
  no caliber, no energy limit. Title.

### 1. The spec (≈ 8 min, no tape)
- The text of the Second Amendment (Holding card).
- Heller: "dangerous **and** unusual"; common use; the handgun. Bruen: text, then history,
  "how" and "why." Rahimi: principles, not twins.
- What a code review is, and why law should read like code (Emmanuel's thesis, 60 s).
- What the two laws do: Cook County since 1993; Connecticut since 2013. Feature lists.

### 2. Who argued, and what was asked (≈ 2 min)
- Counsel: Patterson (challengers), Sauer (United States), Prelogar (Cook County, Connecticut).
- The question presented. The mootness issue in one sentence.

### 3. Patterson's argument (tape ≈ 30 min, interjections ≈ 20 min)
| Clip | Exchange | Interjection | Card |
|---|---|---|---|
| 0:00:09 | Patterson's opening: "straightforward application of Heller" | Frame the test suite | ⚖️ Heller 627 |
| 0:01:39–0:02:58 | Thomas: Bruen's order; any historical possession ban in the home? | Who carries the burden | 🧮 Bruen as a formula |
| 0:03:32–0:05:08 | Sotomayor: carry in public; mobs; "pulverized" | Carry ≠ possession (F4 is weak — say so); Patterson's "this case is about possession" | 🧮 burden ordering |
| 0:05:34–0:08:37 | Roberts / Kagan: what is common use? day one? | **Dropped ball B1.** What a stable rule looks like | 🧮 T3 circularity |
| 0:15:07–0:15:48 | Sotomayor "destroys the animal" / Patterson "underpowered" | N1 + N4: the AR is a platform; game regs vs the State's brief | 📊 C049/C050; platform caliber table |
| 0:16:08–0:17:33 | Sotomayor: Heller's M-16 line | Lineage conceded, legal line = select-fire | ⚖️ Staples 603, 611–12 |
| 0:19:19 | "Not in hunting. Not in self-defense." | F3: frequency of use ≠ common use | 🧮 F3 + Lean |
| 0:22:47 | "the minority basically trumping the right of people to protect themselves" | **F12 strengthened**: both readings; DeShaney / Castle Rock | 🧮 F12 + Lean |
| 0:23:28–0:28:36 | Kagan: AR-15s vs machine guns on day one | The challengers' hardest line; answer it honestly | 🧮 T7 convertibility |
| 0:29:03–0:30:49 | Gorsuch: the linear-descendant test | Possible majority rationale | — |
| 0:31:13–0:34:24 | Kavanaugh: handguns, magazines | Heller applied directly | ⚖️ Heller 629 |

### 4. General Sauer (tape ≈ 15 min, interjections ≈ 12 min)
| Clip | Exchange | Interjection | Card |
|---|---|---|---|
| ~0:59:13–1:00:38 | Sauer: Boston, Colfax, Hamburg — "mass shootings are not new"; Roberts: many attackers vs one | **B4 / O2.** The point he missed: at Colfax and Hamburg, armed mobs the state tolerated killed disarmed Black citizens. That history argues for the right. | 📜 Colfax 1873 → *Cruikshank* 1876 |
| armor exchange | Sauer answers capability with fatality totals | **B2.** The better answer: the statutes never mention penetration | 🧮 T4 |
| 1:22:47 | Jackson: why is the federal government here? | Context only, 30 s | — |

### 5. Prelogar (tape ≈ 25 min, interjections ≈ 25 min) — the core of the video
| Clip | Exchange | Interjection | Card |
|---|---|---|---|
| 1:26:57 | "unusually dangerous… for seven centuries" | AND→OR rewrite (T1); Bruen on 14th-century English practice | 🧮 T1 + Lean; ⚖️ Bruen 34–35 |
| 1:29:25–1:31:56 | Thomas: name one American firearm-possession ban; slungshots, sale bans | **The scorecard**: 91 laws → 2 strict analogues, both slungshot laws | 📜 analogue table |
| 1:36:17 | Semi-auto handguns are outside the tradition | F2: special pleading | 🧮 F2 + Lean |
| 1:35:22–1:47:36 | Barrett / Alito: feature by feature; Kevlar | **F1**: the predicate moves from penetration to capacity; a 5-round AR is still banned | 🧮 F1 + Lean |
| 1:51:05–1:54:22 | Gorsuch: rifles, revolvers, the Colt | Every new protected arm was "unusually dangerous" once | — |
| 2:01:49–2:04:13 | Kagan: regulate heavily without a possession ban | The narrow ruling most likely to win Roberts/Kagan | — |
| 2:10:34–2:12:28 | "identical to the M16 except for the selective fire button"; Jackson: "didn't it start automatic?" | N3: yes, the ArmaLite AR-15 was select-fire. The civilian AR-15 is not. That button is the legal line Heller drew. | 🧮 F8; ⚖️ Heller 627 |

### 6. Rebuttal (tape ≈ 2 min, interjection ≈ 6 min)
- Clip: **2:14:13** — Patterson: "The solution was to arm them, not to disarm them"; the 1893
  Florida law.
- Interjection: the history he had two minutes for. Race-specific disarmament from the slave
  codes through the Black Codes; Florida 1893 (Watson v. Stone, Justice Buford); Mulford 1967.
  Under Bruen, these laws are part of the record the government relies on. They should
  disqualify the government's case, not support it. (B8)

### 7. What both sides got wrong (≈ 10 min, no tape or short replays)
- Respondents: F1, F2, F8, F12 (Lean-checked).
- Challengers: the 5 costliest dropped balls (B1, B12/B6, B3, B2, B4) and P1/P3/P6.
- The point: the logic is checkable. Here is the check.

### 7b. The bug tracker (≈ 10 min)
- Walk BUG-01…BUG-10 as open issues on the Court's own opinions: location, bug, exploit seen at argument, proposed patch.

### 8. Where the Court is headed (≈ 8 min)
- The justice map: 5–4 to strike, possible 6–3. Barrett and Roberts are the medians.
- What would move each of them, and the one argument each still needs to hear.
- Labeled as prediction.

### 9. Closing — to the justices (≈ 5 min)
- The thesis: the Second Amendment limits government. The right protects self-defense
  against private violence and against organized violence by the state. History shows who
  needed it most, and who was disarmed first.
- Merge decision: what a correct opinion looks like in three sentences.

---

## Production checklist
- [ ] Official audio + transcript (Fri 4 Dec); re-run `merge.py`; replace all quotes.
- [ ] Bubble renderer from `attributed.json` (own design).
- [ ] Card templates (4 types).
- [ ] Verify every 📊 card row in `claims.csv`.
- [ ] Shorts: cut from chapters 0, 3 (0:21 exchange), 5 (Kevlar, M16 button, scorecard), 6.
