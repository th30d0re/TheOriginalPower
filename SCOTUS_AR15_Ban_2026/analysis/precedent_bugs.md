# Bug Tracker — Open Issues in the Court's Second Amendment Precedent

**The frame.** The Supreme Court maintains the codebase: it compiles the Constitution's text into
rules that lower courts and legislatures must run. This review is filed against that codebase.
Cook County and Connecticut did not write these bugs. They found them, and the circuits upheld
the bans through them. The ask to the nine maintainers: **review your own code, and ship the
patches in *Khaya* and *Grant*.**

Each issue: location (opinion + pin, verified in `research/primary_sources.md`), the bug, how it
was exploited (repro), severity, and the proposed patch. A patch is **our proposal** unless marked
as a holding.

Severity: **P0** decides this case · **P1** produced the circuit results under review · **P2** debt.

---

## BUG-01 · P0 · `military_use` returns true and false for the same input
- **Location:** *United States v. Miller*, 307 U.S. 174, 178 (1939) — protection tied to "ordinary
  military equipment" and militia efficiency. *Heller*, 554 U.S. 570, 624 (re-reads Miller through
  "in common use at the time") and 627–628 ("weapons that are most useful in military service—M–16
  rifles and the like—may be banned").
- **Bug:** Military usefulness is the reason a weapon is protected (Miller) and the reason a weapon
  may be banned (Heller dicta). The code never states which branch wins, or what "and the like" covers.
- **Repro:** *Bevis v. Naperville* (7th Cir. 2023), applied to Cook County: military-style rifles
  fall outside "Arms." At argument, 2:10:34: "It is identical to the M16 except for the selective
  fire button." Jackson, 2:11:05: "didn't it start automatic?" (official audio; see F8).
- **Patch:** First step: name the variable Heller actually used. The M-16 line is **select-fire capability**
  (the NFA machine-gun definition), not lineage or appearance. Kavanaugh already wrote this in
  *Snope*, 605 U.S. at 982–983: semi-automatic rifles and handguns "are distinct from automatic
  firearms such as the M–16." Promote that statement to a holding. The full fix is parity.
- **Theorems:** T2 (Miller pincer), F8.

## BUG-02 · P0 · Operator precedence of "dangerous and unusual" is undefined
- **Location:** *Heller*, 554 U.S. at 627 ("dangerous and unusual weapons"). *Caetano*, 577 U.S. 411
  (per curiam) did not define it. Alito, J., concurring, at 417, read it conjunctively — two justices.
- **Bug:** The connector is unspecified and neither term is defined. "Unusual" has no metric.
- **Repro:** First Circuit (*Worman*, *Capen*) runs it as OR and then as "unusually dangerous."
  Prelogar's opening, 1:26:57: "bans on unusually dangerous weapons. For seven centuries…"
- **Patch:** Hold the test conjunctive. Define "unusual" as the negation of common use (BUG-03).
  Strike "unusually dangerous" as a substitute test.
- **Theorems:** T1 (Lean, no axioms), F5.

## BUG-03 · P0 · `common_use()` has no unit, no denominator, no scope
- **Location:** *Heller* at 624–625 ("typically possessed by law-abiding citizens for lawful
  purposes"), 629 (handguns, "quintessential self-defense weapon"). *Caetano* (Alito) at 420 used
  200,000 stun guns. *Snope*, 605 U.S. at 982: Bruen and Rahimi "did not disturb" the common-use test.
- **Bug:** Is it counted in units, owners, or share? Nationally or in the banning jurisdiction? By
  possession or by defensive firing? The function is called without a definition.
- **Repro:** (a) Local measurement after a ban makes every ban self-validating (T3) — Cook County
  has banned these rifles since 1993. (b) Frequency of defensive use substituted for possession
  (F3; Sotomayor ~0:04:48). (c) Kagan's ownership-count objection; counsel's shifting day-one
  answers (B1).
- **Patch:** Common use = national lawful possession; rarity produced by the challenged ban is
  excluded; defensive-firing frequency is irrelevant (Heller protected handguns without counting it).
- **Theorems:** T3 (Lean), F3.

## BUG-04 · P1 · Base date unresolved: 1791 or 1868?
- **Location:** *Bruen*, 597 U.S. at 34, 37–38 — "ongoing scholarly debate," left open.
  *Rahimi*, 602 U.S. at 692 n.1 — left open again.
- **Bug:** The test runs against a historical record whose start date is a free parameter.
- **Repro:** Respondents' record leans on late-19th- and 20th-century laws. Our analogue count moves
  with the window chosen (`research/analogue_table.md`, caveat).
- **Patch:** Decide it. Either answer shrinks the record the States rely on; the 1920s–30s
  machine-gun laws fall outside both.

## BUG-05 · P1 · `analogue()` accepts any level of generality
- **Location:** *Bruen* at 29–30 ("how and why"; "not a historical twin"). *Rahimi* at 691–692
  ("not a law trapped in amber"); Barrett, J., concurring, at 739–740 (level of generality);
  Jackson, J., concurring (Bruen's method is unsettled).
- **Bug:** No rule fixes how abstract the "why" may be, or how heavy the "how" must be. Abstract
  enough, and any law has an analogue.
- **Repro:** Second Circuit in *Grant* (153 F.4th 213) assumed coverage and upheld at the history
  step through an "unusually dangerous weapons" tradition built largely from carry, sale, and use
  rules. The government's strict possession-ban analogues: **2 of 91**, both 1849 slungshot laws.
- **Patch:** A possession ban needs possession-ban analogues: an analogue's burden must be at least
  as heavy as the modern law's. Carry and sale rules cannot license a ban on keeping in the home.
- **Theorems:** F4-form `lighter_burden_is_no_analogue` (Lean), the analogue scorecard.

## BUG-06 · P1 · Discriminatory laws are not filtered out of "tradition"
- **Location:** *Bruen* noted that a handful of enforcement examples were "all involving black
  defendants who may have been targeted for selective or pretextual enforcement" and called them
  "too slender a reed" — then announced no rule.
- **Bug:** A law written or enforced to disarm a racial class can still enter the dataset as
  "tradition." The Fourteenth Amendment was ratified to end exactly that practice.
- **Repro:** The Bowie-knife and weapons-law categories the States cite contain race-specific laws
  (North Carolina 1840; Mississippi 1865). Florida's 1893 licensing law (Watson v. Stone, Buford, J.,
  concurring). Patterson raised it in rebuttal, 2:14:13.
- **Patch (our proposal):** A law whose text or proven enforcement targeted a racial class cannot
  supply the "why" for a modern restriction.
- **Theorems:** T5 (premise P1 is ours — say so).

## BUG-07 · P2 · Hard-coded exceptions without tests
- **Location:** *Heller* at 626–627 & n.26 — the "presumptively lawful" list, "only as examples;
  our list does not purport to be exhaustive."
- **Bug:** A list of exceptions shipped with no historical analysis and an open-ended extension clause.
- **Repro:** States extend the list by analogy to new categories.
- **Patch:** Require each listed category to pass the Bruen test on its own record.

## BUG-08 · P1 · Ticket open for a decade
- **Location:** *Friedman v. Highland Park*, 577 U.S. 1039 (2015) (Thomas, J., joined by Scalia, J.,
  dissenting from denial). *Snope v. Brown*, No. 24-203 (2025): Kavanaugh, J., statement, 605 U.S.
  at 983 — "this Court should and presumably will address the AR–15 issue soon, in the next Term
  or two."
- **Bug:** Known defect, acknowledged by members of the Court, left unpatched while lower courts
  upheld bans for ten years.
- **Patch:** This case. Resolve BUG-01 through BUG-05 in one opinion, so the next ban cannot route
  around the ruling.

## BUG-09 · P2 · `Caetano` returned without a value
- **Location:** *Caetano*, 577 U.S. at 411–412 (per curiam) rejected the lower court's reasons and
  remanded. The substantive analysis (common use, conjunctive test) sits in a two-justice concurrence.
- **Bug:** The most on-point analysis is non-binding, so circuits treat it as optional.
- **Patch:** Adopt the concurrence's framework as the Court's holding.

## BUG-10 · P2 · Same object, two descriptions
- **Location:** *Staples v. United States*, 511 U.S. 600, 603, 611–612 (1994) — the AR-15 is a
  semi-automatic civilian rifle; such guns are "widely accepted as lawful possessions."
- **Bug:** The Court described the AR-15 as a lawful civilian semi-automatic in 1994; its 2008 dicta
  then grouped "M-16s and the like" for exclusion without reconciling the two.
- **Patch:** Cite Staples in the opinion's description of the arm.

---

## Patch request (closing of the video, in Emmanuel's register)
"Justices: you maintain this code. These ten issues are in your own opinions. The States did not
invent them; they found them, and every ban upheld in the last decade ran through one of them.
Close them in *Khaya* and *Grant*. Define the terms, pick the date, name the line, and stop the
next ban from routing around the right."

Timestamps above are on the official audio (`transcript/official_aligned.md`).
