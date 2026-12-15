# The Law in Symbolic Logic

Purpose: state each legal test as a formula, state each side's reading as a formula, and show
exactly where the readings diverge. Every line carries a tag:

- **[H]** holding or text of a Supreme Court opinion (pin cite in `../research/primary_sources.md`)
- **[O]** an opponent's reading (court of appeals opinion, brief, or argument)
- **[P]** our premise — a normative or factual claim we must defend, not a holding
- **[T]** theorem — follows from the lines above it

Rule for camera: a [T] is only as strong as the [P] lines it uses. Name them.

---

## 0. Vocabulary

| Symbol | Meaning |
|---|---|
| $\mathcal{P}$ | "the people" |
| $\mathcal{A}$ | the set of bearable arms |
| $a,\ p,\ t,\ J$ | an arm, a person, a time, a jurisdiction |
| $\mathrm{Cov}(a)$ | the plain text covers keeping/bearing $a$ |
| $\mathrm{Prot}(a)$ | $a$ is constitutionally protected |
| $D(a)$ | $a$ is dangerous |
| $U(a)$ | $a$ is unusual |
| $C(a,t)$ | $a$ is in common use at $t$ for lawful purposes |
| $L(a)$ | lethality (muzzle energy as a proxy) |
| $\mathcal{H}$ | historical regulations, 1791–1868 |
| $\mathrm{How}(r,h),\ \mathrm{Why}(r,h)$ | modern law $r$ matches historical law $h$ in burden / justification |
| $\mathrm{Disc}(h)$ | $h$ targeted, or was enforced to target, a racial class |

---

## 1. The text

$$\forall p \in \mathcal{P}\ \forall a \in \mathcal{A}:\ \mathrm{Keep}(p,a) \wedge \mathrm{Bear}(p,a) \text{ shall not be infringed} \quad [H]$$

Heller reads "Arms" as all instruments that constitute bearable arms, including those not in
existence at the founding [H]. Caetano applies that to stun guns [H]. So:

$$\forall a \in \mathcal{A}:\ \mathrm{Cov}(a) \quad [H]$$

## 2. The Bruen test

$$\mathrm{Cov}(a) \Rightarrow \Big(\mathrm{Valid}(r) \iff \exists h \in \mathcal{H}:\ \mathrm{How}(r,h) \wedge \mathrm{Why}(r,h)\Big) \quad [H]$$

The burden sits on the government: it must produce the witness $h$ [H]. Rahimi relaxes
"twin" to "principle" but keeps both conjuncts [H].

## 3. Heller's exclusion — and the three rewrites

**Heller:**
$$\neg\mathrm{Prot}(a) \iff D(a) \wedge U(a), \qquad U(a) \equiv \neg C(a,t) \quad [H]$$

**Fact (uncontested in Heller itself):** $D(\text{handgun})$, and $\mathrm{Prot}(\text{handgun})$ [H].

### Rewrite R1 — AND becomes OR [O: Worman, Capen (1st Cir.)]
$$\neg\mathrm{Prot}(a) \iff D(a) \vee U(a)$$

**Theorem T1.** R1 contradicts Heller's own holding.
$D(\text{handgun})$ is true, so under R1, $\neg\mathrm{Prot}(\text{handgun})$. Heller holds
$\mathrm{Prot}(\text{handgun})$. Contradiction. $\square$ [T]

Corollary: since every firearm satisfies $D$, R1 makes $\mathrm{Prot}$ empty over firearms. A
test that excludes every member of the category the Amendment names reads the Amendment out of
the Constitution.

### Rewrite R2 — "unusually dangerous" [O]
$$\neg\mathrm{Prot}(a) \iff UD(a), \qquad UD(a) \equiv L(a) > \theta$$

$UD$ is a new single predicate. It deletes $C(a,t)$ — the only prong that measures the people's
choices — and replaces it with a threshold $\theta$ chosen by the court. Choosing $\theta$ is a
cost–benefit judgment; Bruen forbids means–end balancing [H]. So R2 re-imports the test Bruen
rejected. [T, given the reading of Bruen in [H]]

### Rewrite R3 — military-use exclusion [O: Bevis (7th Cir.), the decision under review]
$$\mathrm{Cov}(a) \iff \neg M(a), \qquad M(a) \equiv a \text{ is "most useful in military service"}$$

**Theorem T2 — the Miller pincer.** Miller ties protection to militia usefulness:
$\mathrm{Prot}(a) \Rightarrow \mathrm{Mil}(a)$ [H, as read in Miller]. Combine with R3:
$$\mathrm{Prot}(a) \Rightarrow \mathrm{Mil}(a) \wedge \neg M(a)$$
The protected set shrinks to arms that are useful to a militia and not useful in military
service. That set is near-empty by construction. [T]

**Weak point to answer:** Heller's M-16 passage [H] says M-16s "and the like" may be banned.
Opponents read AR-15 ≈ M-16. Our reply: $\mathrm{Auto}(\text{M-16}) \wedge \neg\mathrm{Auto}(\text{AR-15})$,
and Staples (1994) describes the AR-15 as semi-automatic (511 U.S. at 603) and treats such guns as
"widely accepted as lawful possessions" (at 611–12) [H]. The predicate Heller used is select-fire capability, not appearance.

## 4. The circularity theorem

Let $B_J(a,t_0)$ be a ban in jurisdiction $J$ from $t_0$. Let $n_J(a,t)$ be lawful possession.

$$B_J(a,t_0) \Rightarrow n_J(a,t) \to 0 \text{ for } t > t_0 \quad [P, \text{empirical}]$$
$$[O]: \quad C(a,t) \text{ measured as } n_J(a,t)$$

Then $B_J \Rightarrow \neg C \Rightarrow U \Rightarrow$ (with $D$) $\neg\mathrm{Prot} \Rightarrow B_J$ is valid.

**Theorem T3.** If common use is measured inside the banning jurisdiction after the ban, every
ban validates itself. The test then constrains nothing: $\forall a:\ B_J(a) \Rightarrow \mathrm{Valid}(B_J(a))$. [T]

Fix: measure $C(a,t)$ nationally, as Caetano did with stun-gun ownership counts [H — note: the
"hundreds of thousands" figure is from Alito's concurrence, not the per curiam]. Cook County
has banned these rifles since 1993, so a local measure would be pure output of the ban itself.

## 5. The lethality inconsistency (the Sotomayor exchange)

If a ban is justified by lethality, the banned set must be **upward-closed** in $L$:
$$\mathrm{Banned}(a) \wedge L(b) \ge L(a) \Rightarrow \mathrm{Banned}(b) \quad [P: \text{what "too lethal" means}]$$

Facts to verify (C049): $L(\text{.30-06 bolt rifle}) \approx 2 \times L(\text{5.56 AR-15})$, and the
.30-06 bolt rifle is legal in Cook County and Connecticut.

**Theorem T4.** $\mathrm{Banned}(\text{AR-15}) \wedge \neg\mathrm{Banned}(\text{.30-06}) \wedge L(\text{.30-06}) > L(\text{AR-15})$
violates upward closure. So lethality is not the predicate the law uses. [T, given C049]

The statutes list features (pistol grip, adjustable stock, barrel shroud, flash suppressor).
None of those changes $L$. The operative predicate is appearance. Pair this with the game
regulations (C050) that call .22 centerfire too weak for deer: the state calls the same round
too lethal for citizens and not lethal enough for deer.

Honest limit: velocity-driven tissue damage is a different quantity from energy. An opponent
can define $L$ as wound severity instead. Then the fight moves to data on wound ballistics —
name it as the next battleground, do not pretend it is closed.

The same closure test covers Jackson's armor question (live notes N8). Penetration of soft
armor, for a given 5.56 load at a given barrel length, does not change when the rifle is an
AR-15, a Mini-14, or a bolt-action. Connecticut's named list records the cosmetic line in
words: "Ruger Mini-14/5F folding stock model only" (C063). Cook County does not leave that
comparator open. Section 54-211(7)(A)(xvii) names the Mini-14 itself (C062). A ban justified
by that penetration result is upward-closed over every rifle that fires the cartridge, not
over semi-automatics only.

Prelogar's opening draws the same circle from the other direction (live notes N9). A lethality
description built on one tested chambering covers every rifle that fires that load, and a ban
on the AR-15 platform also covers chamberings that were not in the test. The mechanical line
between those rifles and a machine gun is already stated: one shot per trigger pull (*Staples*
at 602 n.1), and more than one shot by a single function of the trigger (26 U.S.C. § 5845(b)).
That line does not make the ordinances a ban on every semi-automatic rifle. The texts ban
named models and features (C069).

## 6. History under Bruen — the discrimination filter

The government's witnesses (from the briefs in opposition; `../research/history_2a.md` §3):
Bowie/dirk knife laws, trap-gun laws, gunpowder storage, *State v. Huntly* (N.C. 1843),
English statutes of 1383 and 1541, 1920s–30s machine-gun laws, the NFA.

**Premise P1 (ours).** The Fourteenth Amendment's framers acted to end race-based disarmament
(Freedmen's Bureau Act 1866, Sen. Howard's speech) [H for the history, as recited in McDonald].
So a law whose *why* was disarming a racial class cannot supply the *why* for a modern law
under the 1868 understanding:
$$\mathrm{Disc}(h) \Rightarrow \neg\mathrm{Why}(r,h) \quad [P]$$

**Theorem T5.** Partition the witnesses: $\mathcal{H} = \mathcal{H}_{\mathrm{disc}} \cup \mathcal{H}_{\mathrm{neutral}}$.
Under P1, the government's burden reduces to
$$\exists h \in \mathcal{H}_{\mathrm{neutral}}:\ \mathrm{How}(r,h) \wedge \mathrm{Why}(r,h)$$ [T]

Work to do: classify every law in the defenders' Bowie-knife tallies. Open lead: the same North
Carolina court that decided *Huntly* (1843) upheld race-based arms licensing in *State v. Newsom*
(1844), and the 1865 Mississippi Black Code sits in the same knife-law category.

Honest limit: the briefs name facially neutral laws. T5 bites only on laws we show were
discriminatory in text or in enforcement. Willinger's Wilmington data show a stable ~80% Black
share of carry prosecutions — a disparity, not proof of a change in motive. State that precisely.

## 7. No duty, no means

$$\neg\mathrm{Duty}(\text{State},\ \text{protect } p) \quad [H: \text{DeShaney 1989; Castle Rock 2005}]$$
$$\mathrm{Safe}(p) \Rightarrow \mathrm{Duty}(\text{State}, p) \vee \mathrm{Means}(p) \quad [P]$$
$$B_J(a) \Rightarrow \text{reduces } \mathrm{Means}(p)$$

**Theorem T6.** With no state duty, the ban leaves self-protection as the only remaining
disjunct and then narrows it. [T, given P]

Historical instance of the worst case, where the state is the threat: Colfax 1873 →
*Cruikshank* 1876. Here $\mathrm{Duty}$ was false and the state's agents disarmed the victims
first.

## 8. Opponents' argument, stated formally (steelman)

$$\exists h \in \mathcal{H}_{\mathrm{neutral}}:\ h \text{ banned a weapon class judged unusually dangerous in its era} \quad [O]$$
$$\mathrm{How}: \text{ class ban} \approx \text{class ban}, \qquad \mathrm{Why}: \text{public safety from a new lethal technology} \approx \text{same}$$

Where it breaks: Bowie-knife laws mostly regulated **carry** (concealment), not **possession**.
So $\mathrm{How}$ fails for a possession ban: $\mathrm{Burden}(\text{possession ban}) \gg \mathrm{Burden}(\text{carry rule})$.
Verify per law: possession vs carry vs sale. This is the single most important table to build.

---

## Next

- Encode §3–§4 in Lean under `../../formal/` (new file `Formal/ARBanTests.lean`): T1 and
  T3 are small and fully checkable. Lean will confirm the logic follows from the definitions — it
  says nothing about whether [P] lines are true (see `formal/README.md`).
- Build the possession/carry/sale table for every historical law in both briefs.
- Replace paraphrase with official transcript lines once the transcript posts.

---

## Additions (2 Dec, evening)

### T4 strengthened — the ban targets a platform, not a caliber

The AR-15 is a modular platform: one serialized lower receiver accepts uppers in .22 LR,
5.56/.223, .300 Blackout, 9mm, 6.5 Grendel, .350 Legend, .450 Bushmaster, .410 shotgun and more
(verify list and hunting uses in `research/platform_and_nfa.md`). Both statutes ban by model
name and features. Neither definition depends on caliber (verify text).

Correction (research/platform_and_nfa.md §4): Connecticut's list and feature test reach only
**centerfire** rifles, so a rimfire .22 LR AR falls outside it. Cook County has no centerfire or bore
limit (verify whether a .22 AR is covered there). Use the centerfire case for both laws: a
.300 Blackout or 5.56 AR is banned, and a .30-06 or .308 bolt rifle with roughly twice the energy
is legal. Neither law has any bore or energy threshold. The Sotomayor/Patterson argument about 5.56
"power" assumes a caliber the statute never mentions. **Code-review comment:** the
implementation does not match the stated spec; the predicate in the code is `hasFeatures(a)`,
while the docstring says `tooLethal(a)`.

### T7 — "it can be converted" proves too much (Lean: `convertibility_proves_too_much`)

[O] An AR-15 can be modified to fire automatically, so it may be banned.
[H] Staples (1994) already addressed an AR-15 that had been modified to fire automatically, and
still described semi-automatic rifles as widely accepted lawful possessions (511 U.S. at 603,
611–12).
[P] Handguns can also be converted (auto sears / "switches"; ATF data in
`research/platform_and_nfa.md`).
$$\big(\forall a:\ \mathrm{Conv}(a) \Rightarrow \mathrm{Bannable}(a)\big) \wedge \mathrm{Conv}(\text{handgun}) \wedge \mathrm{Prot}(\text{handgun}) \Rightarrow \bot$$
Conversion is already a federal felony (18 U.S.C. 922(o)); the law punishes the act, not the
possibility.

### T8 — the machine-gun registry as a price filter (class, then race)

[H/statute] 18 U.S.C. 922(o) freezes transferable machine guns at those registered before
19 May 1986. Supply is fixed; prices rise without bound.
$$\mathrm{Access}(p,\ \text{MG}) \Rightarrow \mathrm{Wealth}(p) \ge \mathrm{Price}(t), \quad \mathrm{Price}(t)\uparrow$$
[T] The right becomes a function of wealth. That part is demonstrable with registry counts and
dealer prices.
[P] The racial effect follows only through the racial wealth gap (cite Fed SCF data). ATF Form 4 collects the transferee's race,
but ATF publishes no breakdown by race (research/platform_and_nfa.md §5) — consider a FOIA request. Say "a wealth filter in a country where wealth tracks race," and
show the wealth data — do not assert the registry's racial makeup as a fact.

### Correction — English law under Bruen

Bruen does not exclude English law. It says English practice cannot be "indiscriminately
attributed" to the Framers, that evidence long predating 1791 may not illuminate the right, and it
then examined the Statute of Northampton on the merits and found it did not support New York's
law (verify exact quotes and pins in `research/analogue_table.md`). Heller also treats the 1689
English Bill of Rights as a predecessor of the right — our side uses English history too.

So the correct argument is narrower and stronger:
1. Bruen discounts old English law, and the defenders' 1383 and 1541 statutes are centuries before 1791.
2. Where the colonies broke with English arms practice, that break is the evidence: the
   1774–75 powder seizures (Gage) and Lexington/Concord began the shooting war over arms and
   powder. A practice the Founders took up arms against cannot define the right they then codified.
Do not say the Revolution was "about firearms" alone; taxation and representation came first.
Say: the war's first shots were fired over the Crown's attempt to seize arms and powder.

### T5 / §8 measured — the analogue scorecard (research/analogue_table.md, Codex, 2 Dec)

Universe: 91 laws and cases relied on by the respondents' merits briefs, Grant, and Bevis.

| filter | count |
|---|---:|
| regulates possession (generous: includes intent-limited) | 45 / 91 |
| inside the 1791 or 1868 window (as the table defines them) | 33 / 91 |
| race-neutral in opened text | 85 / 91 |
| all three | 4 / 91 |
| strict: operative, race-neutral, categorical ban on peaceful possession, in window | **2 / 91** — NY 1849 and VT 1849 slungshot laws; neither reached a firearm |

So the government's witness set for $\exists h:\ \mathrm{How}(r,h) \wedge \mathrm{Why}(r,h)$, filtered on
How = possession ban and on the window, is two slungshot laws. The 29+ machine-gun possession laws
are all 1925–1934, outside both windows. The race-specific Bowie/arms laws (NC 1840, MS 1865)
reached possession but are not shown to be in the defenders' tallies ("not confirmed"). The NFA
record shows a gangster/interstate-crime rationale and no racial classification.

Caveat: the window definitions (1791 ≈ to 1801; 1868 ≈ 1813–1871) are the table's coding choice.
Recount if the bench uses a narrower window.
