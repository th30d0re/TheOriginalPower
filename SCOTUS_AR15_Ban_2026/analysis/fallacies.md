# Fallacies and weak inferences in the argument for upholding the bans

> **Timeline note (added 2 Dec):** timestamps in this file are on the C-SPAN timeline. Subtract 6:02 for the official audio. Official wording with page:line: `transcript/official_aligned.md`.


## Scope and method

This audit uses `transcript/attributed.md` as the quotation artifact and `analysis/justice_map.md` as the timestamp index. The source is a machine transcript, so every quotation below requires confirmation against the official transcript before publication. A question or hypothetical from a justice establishes a proposition under examination; it does not establish the justice's endorsement unless the exchange supplies stronger evidence.

“Invalid form” has a limited meaning here. A counter-model shows that the stated premises do not entail the conclusion; it does not show that the premises or conclusion are false. “Inconsistent with a holding” likewise depends on the stated interpretation of the holding.

## Existing formalizations, checked

### F1 — Moving the predicate

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 1:48:28 — confirmed
- **Quote:** “I think that hunting rifles potentially are able to penetrate Kevlar best, but they're, of course, usually inherently limited with respect to capacity and magazine size.”
- **Fallacy:** Moving the predicate.
- **Argument:** AR-15 rounds can penetrate Kevlar → ordinary hunting rifles can also penetrate Kevlar → hunting rifles usually have smaller fixed magazines → the AR-15 classification may be banned.
- **Why it fails:** The answer shifts the proposed distinction from penetration to magazine capacity after penetration fails to distinguish the classes. Magazine capacity can support the classification only if the challenged laws track that feature across the arms they cover.
- **Formal status:** **(a) INVALID FORM.** A banned arm can lack the newly asserted feature, and an unbanned arm can possess the original feature.

```lean
theorem moved_predicate_does_not_cover_classification {Arm : Type}
    (Banned HighCapacity : Arm → Prop) (ar15LowCapacity : Arm)
    (hBanned : Banned ar15LowCapacity)
    (hLow : ¬ HighCapacity ar15LowCapacity) :
    ¬ (∀ a, Banned a → HighCapacity a) :=
  fun h => hLow (h ar15LowCapacity hBanned)
```

- **Strength for video:** strong.
- **Strongest counter-reply:** Prelogar could say she offered a cumulative outlier test: penetration, range, recoil, accuracy, and capacity operate together, so no single feature must coincide perfectly with the statutory boundary.

### F2 — Handgun special pleading

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 1:42:19 — confirmed
- **Quote:** “the semi-automatic handgun is vastly different from an AR-15 and does not present anything remotely like the level of danger.”
- **Fallacy:** Special pleading through an unstable comparator class.
- **Argument:** A discrete arm with technical capabilities producing exceptional lethality is bannable → semi-automatic handguns share several asserted capabilities → handguns remain outside the rule because semi-automatic firing is commonplace → AR-15s fall inside the rule.
- **Why it fails:** Commonplaceness is excluded when AR-15 ownership is discussed and restored when semi-automatic handguns are discussed. The distinction needs a stable feature threshold that excludes Heller-protected handguns while including every arm within the challenged classification.
- **Formal status:** **(b) INCONSISTENT with Heller's holding** that the District's handgun ban violated the Second Amendment, if the same predicate is treated as sufficient for banning both classes.

```lean
theorem shared_predicate_conflicts_with_heller {Arm : Type}
    (P Bannable Protected : Arm → Prop) (handgun : Arm)
    (rule : ∀ a, P a → Bannable a)
    (hP : P handgun)
    (heller : Protected handgun)
    (holding : ∀ a, Protected a → ¬ Bannable a) : False :=
  holding handgun heller (rule handgun hP)
```

- **Strength for video:** strong.
- **Strongest counter-reply:** Prelogar could identify a conjunctive threshold that handguns fail, such as the combined rifle-velocity, range, penetration, controllability, and sustained-fire profile, and argue that her test never relied on semi-automatic operation alone.

### F3 — Defensive-use frequency substituted for common lawful use

- **Speaker:** JUSTICE SOTOMAYOR; the second excerpt is inferred from the `patterson+sotomayor` crosstalk label.
- **Timestamps:** 0:10:50 and 0:25:21 — confirmed; 0:25:21 has sentence-level attribution uncertainty.
- **Quotes:** “How many people carry those in public for self-defense or any other purpose?” / “It's not in self-defense. It's used very infrequently for both of those things.”
- **Fallacy:** Substitution of event frequency for lawful possession or use.
- **Argument:** AR-15s are fired or carried infrequently in defensive incidents → AR-15s are not commonly used for lawful purposes → common-use protection does not apply.
- **Why it fails:** A stock of lawful possession does not entail frequent discharge or public carry. The inference also changes the unit of measurement from possession by owners to observable defensive events.
- **Formal status:** **(a) INVALID FORM.** A counter-model can make common lawful possession true and frequent defensive discharge false.

```lean
theorem common_lawful_use_does_not_entail_frequent_defensive_fire :
    ¬ (∀ (Arm : Type) (CommonLawfulUse FrequentDefensiveFire : Arm → Prop),
        ∀ a, CommonLawfulUse a → FrequentDefensiveFire a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial
```

- **Strength for video:** strong at 0:10:50; medium at 0:25:21 because of crosstalk attribution.
- **Strongest counter-reply:** Sotomayor could say “use” in Heller means actual use for the protected purpose and that mere ownership, sport shooting, or market sales cannot establish common use for self-defense.

### F4 — Carry rule offered for a possession ban

- **Speaker:** JUSTICE SOTOMAYOR
- **Timestamp:** 0:10:16 — timestamp confirmed; the existing characterization requires correction.
- **Quote:** “Mobs were prohibited from carrying weapons because they could kill and did kill a lot of people. An AR-15 is capable of killing a lot of people.”
- **Fallacy:** Non sequitur from authority to regulate carry to authority to ban possession, if the exchange is used for that conclusion.
- **Argument:** Historical law permitted restrictions on carrying weapons in public → AR-15s can cause mass casualties → the state may prohibit possession of AR-15s in the home.
- **Why it fails:** The historical premise concerns public carry and does not by itself establish authority for a home-possession ban. The transcript shows Sotomayor asking whether a state could ban public carry, while Patterson repeatedly states that the case concerns possession, so the broader inference is not actually stated in this passage.
- **Formal status:** **(a) INVALID FORM**, as a conditional reconstruction. The transcript does not establish that Sotomayor endorsed the reconstructed conclusion.

```lean
theorem carry_restriction_does_not_entail_possession_ban :
    ¬ (∀ (Arm : Type) (CarryRestrictable PossessionBannable : Arm → Prop),
        ∀ a, CarryRestrictable a → PossessionBannable a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial
```

- **Strength for video:** weak.
- **Strongest counter-reply:** Sotomayor can answer that she was testing a carry rule on its own terms and never offered the mob restriction as sufficient support for the possession bans.

## Additional candidates

### F5 — Equivocation on “unusual”

- **Speaker:** JUSTICE JACKSON
- **Timestamp:** 1:56:28
- **Quote:** “The unusual can be the design and the technical capabilities of the weapon.”
- **Fallacy:** Equivocation between statistical unusualness and technical outlier status.
- **Argument:** Heller permits regulation of dangerous and unusual weapons → an AR-15 has design features that differ from other arms → it is “unusual” within Heller's rule → it may be banned.
- **Why it fails:** A technical difference does not entail rarity in possession or use. The argument requires historical and doctrinal support for assigning the same legal predicate to two different meanings of “unusual.”
- **Formal status:** **(a) INVALID FORM.** Technical-outlier status can be true while rarity is false.

```lean
theorem technical_outlier_does_not_entail_rarity :
    ¬ (∀ (Arm : Type) (TechnicalOutlier Rare : Arm → Prop),
        ∀ a, TechnicalOutlier a → Rare a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial
```

- **Strength for video:** medium. This was a doctrinal question framed in support of Prelogar's answer, though it can still be read as a test.
- **Strongest counter-reply:** Jackson could argue that the historical term identified arms that stood apart in kind or capability and never had an exclusively numerical meaning.

### F6 — Circularity from a local ban to local uncommonness

- **Speaker:** JUSTICE JACKSON
- **Timestamp:** 2:18:22
- **Quote:** “we have a community that has actually, as you said before, made its own determination with respect to what it thinks is important here. Its will has been, its will is actually reflected in the ban.”
- **Fallacy:** Circular validation and selection bias.
- **Argument:** The jurisdiction enacted a ban → the ban expresses the jurisdiction's rejection of the arm → local rejection defeats a claim of common use → the jurisdiction's ban is constitutional.
- **Why it fails:** The ban is both the act requiring justification and the evidence offered to supply that justification. A ban also suppresses the local prevalence later invoked against the protected status of the arm.
- **Formal status:** **(a) INVALID FORM.** Enactment of a ban does not entail that the banned arm is uncommon.

```lean
theorem ban_does_not_establish_uncommonness :
    ¬ (∀ (Arm : Type) (Banned Uncommon : Arm → Prop),
        ∀ a, Banned a → Uncommon a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial
```

- **Strength for video:** medium. Jackson was presenting a concern and soliciting Prelogar's response, so endorsement should be described as probable rather than certain.
- **Strongest counter-reply:** Jackson could say the ban is evidence of democratic judgment, while independent historical analogues and technical evidence perform the constitutional work.

### F7 — Appeal to doctrinal consequences

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 2:08:33
- **Quote:** “it will cause profound problems across all of Second Amendment law.”
- **Fallacy:** Appeal to consequences.
- **Argument:** Requiring a possession-ban analogue would endanger other modern firearm restrictions → that requirement would cause serious doctrinal consequences → the Court should reject the requirement here.
- **Why it fails:** Adverse consequences do not determine the content of the historical test. The argument gains force only after an independent premise establishes that the affected doctrines are correct and governed by the same level of analogy.
- **Formal status:** **(a) INVALID FORM.** A rule can produce difficult consequences and remain legally correct.

```lean
theorem adverse_consequences_do_not_disprove_correctness :
    ¬ (∀ (Rule : Type) (DifficultConsequences Correct : Rule → Prop),
        ∀ r, DifficultConsequences r → ¬ Correct r) := by
  intro h
  have hn := h Bool (fun _ => True) (fun _ => True) true trivial
  exact hn trivial
```

- **Strength for video:** medium.
- **Strongest counter-reply:** Prelogar could characterize the comparison with domestic-violence disarmament as a consistency test showing that Bruen already accepts analogues with a different regulatory mechanism.

### F8 — False analogy to machine guns

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 2:16:36
- **Quote:** “It is identical to the M16 except for the selective fire button. So yes, it cannot fire fully auto by itself.”
- **Fallacy:** False analogy that discounts the feature defining the comparator's legal category.
- **Argument:** The AR-15 and M16 share many physical and ballistic properties → the AR-15 lacks only selective automatic fire → the AR-15 belongs on the machine-gun side of the constitutional line → it may be banned.
- **Why it fails:** Similarity on many attributes does not establish similarity on the legally decisive attribute. The qualification concedes a difference in firing operation and then treats the remaining resemblance as sufficient without proving that operation is immaterial.
- **Formal status:** **(a) INVALID FORM.** Shared attributes do not entail a shared legal class.

```lean
theorem shared_attributes_do_not_entail_shared_legal_class :
    ¬ (∀ (Arm : Type) (SharesManyAttributes SameLegalClass : Arm → Arm → Prop),
        ∀ a b, SharesManyAttributes a b → SameLegalClass a b) := by
  intro h
  exact h Bool (fun _ _ => True) (fun _ _ => False) true false trivial
```

- **Strength for video:** strong.
- **Strongest counter-reply:** Prelogar could argue that automatic fire is one factor among several and that rate of aimed fire, ammunition, range, penetration, magazine capacity, and military design establish the closer analogy in practice.

### F9 — Division from cartridge effects to platform classification

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 1:53:02
- **Quote:** “the speed allows for greater wounding capacity because when the bullet hits the body, it imparts so much greater kinetic energy that it creates far more significant wound.”
- **Fallacy:** Misattribution of a component property to the regulated platform.
- **Argument:** A high-velocity cartridge imparts greater kinetic energy → an AR-15 can fire that cartridge → every firearm within the statutory AR-15 classification has the relevant exceptional wound profile → the platform classification may be banned.
- **Why it fails:** The premise concerns projectile and cartridge performance, while the conclusion concerns a platform and statutory feature set. The inference requires evidence that the asserted ballistic property is unique to, and coextensive with, the regulated class.
- **Formal status:** **(a) INVALID FORM.** Use of a dangerous component does not entail that every platform using it satisfies the proposed legal predicate.

```lean
theorem component_property_does_not_classify_platform :
    ¬ (∀ (Cartridge Platform : Type)
        (Dangerous : Cartridge → Prop) (Uses : Platform → Cartridge → Prop)
        (Bannable : Platform → Prop),
        ∀ p c, Uses p c → Dangerous c → Bannable p) := by
  intro h
  exact h Bool Bool (fun _ => True) (fun _ _ => True)
    (fun _ => False) true true trivial trivial
```

- **Strength for video:** medium.
- **Strongest counter-reply:** Prelogar could say the laws target a weapon configuration whose ordinary ammunition and operating characteristics jointly produce the relevant wound profile; exact coextension is unnecessary under analogical review.

### F10 — Cherry-picked historical abstraction

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 1:38:29
- **Quote:** “each and every time what regulators were focused on were the narrow class of weapons, specific targeted restrictions of weapons that for the relevant time stood apart for their extreme lethality and their propensity for misuse.”
- **Fallacy:** Cherry-picking and abstraction-level selection.
- **Argument:** Selected historical regulations concerned arms described as especially lethal or prone to misuse → extreme lethality supplies the governing historical principle → prevalence, protected purpose, regulatory burden, and contrary cases carry no controlling weight.
- **Why it fails:** The proposed principle selects one common feature while discounting differences in the regulated conduct, the severity of the restriction, the time period, and judicial treatment. Its validity depends on the completeness and representativeness of the historical record.
- **Formal status:** **(c) NOT FORMALIZABLE — empirical historical dispute.** Logic alone cannot determine whether the cited regulations are representative, whether contrary sources were omitted, or which level of historical generality is legally proper.
- **Strength for video:** medium.
- **Strongest counter-reply:** Prelogar could provide a complete source table showing that technical outlier status recurs across the full record and that differences in regulatory mechanism are acceptable under Bruen's analogical method.

### F11 — Democratic enactment as constitutional evidence

- **Speaker:** JUSTICE JACKSON
- **Timestamp:** 2:18:22
- **Quote:** “any time this court strikes down a duly enacted statute as unconstitutional, it's a pretty big deal.”
- **Fallacy:** Appeal to authority through legislative enactment.
- **Argument:** The law was enacted by the community's representatives → invalidating it is institutionally consequential → the enactment deserves weight in deciding whether the law violates the Second Amendment.
- **Why it fails:** Enactment establishes democratic pedigree and does not establish constitutionality. Judicial review presupposes that a duly enacted law can conflict with a constitutional rule.
- **Formal status:** **(a) INVALID FORM.** Duly enacted status does not entail constitutional validity.

```lean
theorem enactment_does_not_entail_constitutionality :
    ¬ (∀ (Law : Type) (DulyEnacted Constitutional : Law → Prop),
        ∀ l, DulyEnacted l → Constitutional l) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial
```

- **Strength for video:** medium. The statement introduces a question and may express institutional caution rather than a dispositive inference.
- **Strongest counter-reply:** Jackson could say she invoked the ordinary presumption of constitutionality and democratic legitimacy while leaving the historical test fully intact.

### F12 — Majoritarian denominator substituted for an individual right

- **Speaker:** JUSTICE SOTOMAYOR
- **Timestamp:** 0:28:49
- **Quote:** “It's the minority basically trumping the right of people to protect themselves.”
- **Fallacy:** Appeal to majority and denominator switching.
- **Argument:** AR-15 owners are a numerical minority → nonowners and residents of banning states form a larger group → the larger group's safety judgment defeats the minority's claimed constitutional protection.
- **Why it fails:** The existence of an individual constitutional right does not depend on majority participation in the protected activity. The inference also changes the relevant denominator from arms or gun owners to the entire adult population without a doctrinal reason.
- **Formal status:** **(a) INVALID FORM.** Majority opposition does not entail absence of protection.

```lean
theorem majority_opposition_does_not_negate_protection :
    ¬ (∀ (Activity : Type) (MajorityOpposes Protected : Activity → Prop),
        ∀ a, MajorityOpposes a → ¬ Protected a) := by
  intro h
  have hn := h Bool (fun _ => True) (fun _ => True) true trivial
  exact hn trivial
```

- **Strength for video:** strong.
- **Strongest counter-reply:** Sotomayor could say the point addressed the challengers' empirical claim that “the people” had selected the arm, not the general proposition that minority rights depend on a vote.

### F13 — Correlation during the federal ban treated as causal efficacy

- **Speaker:** MS. PRELOGAR
- **Timestamp:** 2:09:52
- **Quote:** “the incidence of mass shooting and the number of fatalities were far reduced during the point in time when that law was in effect.”
- **Fallacy:** Post hoc inference or correlation treated as causation.
- **Argument:** Mass-shooting incidence and fatalities were lower while the federal assault-weapons ban was in effect → the ban made access materially harder → a possession ban effectively reduces the asserted harm.
- **Why it fails:** A before-during-after association does not isolate the ban's causal effect from trends, definitions, weapon substitution, enforcement, or other variables. The claim requires a research design capable of supporting causal attribution.
- **Formal status:** **(c) NOT FORMALIZABLE — empirical causal dispute.** A Lean counter-model can show the bare logical gap, but adjudicating the stated “record evidence” requires empirical analysis rather than propositional logic.
- **Strength for video:** medium.
- **Strongest counter-reply:** Prelogar could cite controlled studies, sensitivity analyses, and mechanism evidence showing that the timing association persists after plausible confounders and supports a causal inference.

## Same test, other side

### O1 — Aggregate misuse equated with intrinsic dangerousness

- **Speaker:** MR. PATTERSON
- **Timestamp:** 0:39:31
- **Quote:** “handguns are used in over 7,000 murders a year and rifles of any type around 420. So just based on societal use, handguns are much more dangerous.”
- **Fallacy:** Base-rate neglect and equivocation on “dangerous.”
- **Argument:** Handguns are involved in more murders in aggregate → handguns are more dangerous than rifles → an unusually-dangerous rationale for rifle regulation fails.
- **Why it fails:** Aggregate incidents combine prevalence, concealability, offender choice, and per-incident effects. They do not establish comparative intrinsic lethality, marginal risk, or mass-casualty capability.
- **Formal status:** **(c) NOT FORMALIZABLE — empirical and definitional dispute.** The result depends on the metric selected for dangerousness and on population-adjusted evidence.
- **Strength for video:** medium.
- **Strongest counter-reply:** Patterson could say his claim concerns demonstrated societal danger, the same real-world metric respondents invoke, and Heller forecloses banning the class with the larger demonstrated misuse burden.

### O2 — Multi-actor historical massacres treated as the analogue for a lone shooter

- **Speaker:** GENERAL SAUER
- **Timestamp:** 1:05:15
- **Quote:** “I would say as to the founding of the Boston Massacre and as to the 14th Amendment generation, the Colfax Massacre, the New Orleans Massacre, the Hamburg Massacre, mass shootings are not new at all.”
- **Fallacy:** False analogy.
- **Argument:** Earlier periods experienced massacres involving firearms → mass shootings are an old social problem → those events answer the request for a historical analogue to a single shooter inflicting many casualties.
- **Why it fails:** The premise establishes a shared outcome and leaves the mechanism, number of actors, state involvement, weapon capability, and regulatory response unresolved. Roberts immediately exposed the actor-count difference at 1:06:29.
- **Formal status:** **(a) INVALID FORM.** Sharing one consequence does not entail relevant similarity for the legal inquiry.

```lean
theorem shared_harm_does_not_entail_relevant_analogy :
    ¬ (∀ (Event : Type) (SameHarm RelevantAnalogue : Event → Event → Prop),
        ∀ old modern, SameHarm old modern → RelevantAnalogue old modern) := by
  intro h
  exact h Bool (fun _ _ => True) (fun _ _ => False) true false trivial
```

- **Strength for video:** strong.
- **Strongest counter-reply:** Sauer could argue that Bruen asks for relevant similarity in “how and why,” that mass killing supplies the relevant social concern, and that technological change permits analogues with different mechanisms.

### O3 — Sales rank treated as constitutional coverage

- **Speaker:** MR. PATTERSON
- **Timestamp:** 2:20:15
- **Quote:** “The firearms at issue here are the second best-selling type of firearm for over a decade after semi-automatic handguns. So if anything other than a handgun is protected under Heller, it would be AR-15 rifles.”
- **Fallacy:** Non sequitur from relative popularity.
- **Argument:** Heller protects handguns and discusses their popularity → AR-15-type rifles rank second in sales → AR-15-type rifles must be the next protected class.
- **Why it fails:** Ordinal sales rank does not entail satisfaction of Heller's legal test. The conclusion requires evidence about lawful possession or use, the relevant class, and the historical tradition.
- **Formal status:** **(a) INVALID FORM.** Second place in a ranking does not entail legal protection.

```lean
theorem sales_rank_does_not_entail_protection :
    ¬ (∀ (Arm : Type) (SecondBestSelling Protected : Arm → Prop),
        ∀ a, SecondBestSelling a → Protected a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial
```

- **Strength for video:** medium.
- **Strongest counter-reply:** Patterson could say sales rank is shorthand for tens of millions of lawful owners and thus direct evidence of common lawful use under Heller, rather than an independent rule of constitutional coverage.

## 10-line summary

1. F1 is strong: Prelogar shifts from penetration to capacity when hunting rifles defeat the first distinction.
2. F2 is strong: the handgun exception needs a stable threshold compatible with Heller.
3. F3 is strong: infrequent defensive firing does not refute common lawful possession or use.
4. F4 requires correction: Sotomayor was testing public carry, so the possession inference is conditional and weak.
5. F5–F6 identify equivocation on “unusual” and circular reliance on a jurisdiction's own ban.
6. F7 is an appeal to consequences unless precedent independently makes the compared doctrines equivalent.
7. F8 is strong: the machine-gun analogy discounts selective automatic fire while conceding its absence.
8. F9–F10 require care because platform ballistics and the historical sample depend on empirical records.
9. F11–F13 concern legislative authority, majoritarian counting, and causal claims from the federal-ban period.
10. The other side also offers weak inferences from aggregate handgun crime, historical massacres, and sales rank.

## F12 strengthened (Emmanuel, 2 Dec)

Under Heller, "the right of people to protect themselves" is the Second Amendment right: an
individual right whose central component is self-defense, held by every person, owners
included. DeShaney (1989) and Castle Rock (2005) hold there is no constitutional right to
protection by the state. So on the literal reading, the quote invokes the right of
self-protection as the reason to restrict the right of self-protection. The interest on the
other side is safety from private violence, which is an interest, not a constitutional right.

Lean: `Fallacies.self_protection_cannot_justify_its_own_restriction` and
`Fallacies.no_positive_right_no_trump` in `formal/Formal/Fallacies.lean`.

Reading note: she may mean the majority's democratic choice to protect itself by legislation.
On that reading, F11/F12-as-written (appeal to majority) applies. State both readings on camera
and answer both: the majority cannot vote away an individual right, and the only constitutional
right to self-protection is the one the ban restricts.
