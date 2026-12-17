# Audit of the arguments for striking the bans

> **Timeline note (added 2 Dec):** timestamps in this file are on the C-SPAN timeline. Subtract 6:02 for the official audio. Official wording with page:line: `transcript/official_aligned.md`.


## Scope and evidentiary limits

The quotation artifact is [the attributed machine transcript](../transcript/attributed.md); timestamps identify the start of labeled turns. All quotations reproduce that file, including errors. Later sentences within long turns have no independently established timestamp. Proposed better answers below are original paraphrases, presented without quotation marks. Attribution follows explicit labels except where an inference is identified.

This is an argument audit using the supplied research. References to decisions identify the passages reproduced or summarized in those materials; the underlying judicial artifacts have not been independently reopened for this audit. Historical and ballistic claims retain the qualifications in those files. A Lean counter-model establishes a gap in a specified inference; the attribution of that inference remains a separate interpretive judgment. Proposed core-Lean code below has not been compiler-tested in this follow-up.

[O1–O3 in fallacies.md](fallacies.md#same-test-other-side) are incorporated by reference: Patterson's aggregate handgun-crime comparison, Sauer's massacre analogy, and Patterson's sales-rank inference. Their quotations and full entries are not repeated. B4 below examines how counsel could repair the massacre answer. Sauer's similar aggregate-crime answers at 1:18:40 and 1:31:17 fall under O1's objection.

## A. Logical fallacies and invalid inferences

### P1 — Treating membership in a broad class as day-one common use

- **Speaker:** MR. PATTERSON; JUSTICE GORSUCH offers a related tentative formulation.
- **Timestamp:** 0:29:57; related question at 0:35:05.
- **Quote:** “I would say yes because it is an iteration of a semi-automatic rifle and so that would be how you would categorize it.”
- **Fallacy:** Division from a broad class to a newly introduced member; unstable choice of category.
- **Premises → conclusion:** Semi-automatic rifles are commonly used; the new AR-15 belongs to that category → the new design is in common use immediately upon introduction.
- **Why it fails:** A property of a broad class can depend on members other than the newly introduced design. The inference requires a justified classification rule that establishes which differences preserve common-use status and which differences warrant separate treatment.
- **Lean status:** **(a) INVALID FORM**, if class prevalence alone supplies the conclusion; material similarity would be an additional premise.

```lean
theorem p1_class_prevalence_does_not_transfer :
    ¬ (∀ (Arm : Type) (Member Common : Arm → Prop),
      (∃ a, Member a ∧ Common a) → ∀ b, Member b → Common b) := by
  intro h
  have impossible : false = true :=
    h Bool (fun _ => True) (fun a => a = true)
      ⟨true, trivial, rfl⟩ false trivial
  cases impossible
```

- **Strength:** strong against the explanation given; medium against a developed class-based test.
- **Best defense:** Patterson can define the protected class by relevant operating characteristics and historical continuity. Gorsuch's 0:35:05 question explores this approach; its tentative character should remain visible.

### P2 — Adding a necessary militia-use condition

- **Speaker:** JUSTICE GORSUCH; Patterson agrees at 0:36:46. Short affirmations embedded in Gorsuch's turns have uncertain speaker boundaries.
- **Timestamp:** 0:36:13.
- **Quote:** “It's something that can both be used for self-defense and would be appropriate for militia uses.”
- **Fallacy:** Unwarranted strengthening of a protection test, if both uses become necessary conditions.
- **Premises → conclusion:** Some protected arms serve self-defense and militia functions; historical militia members brought their own arms → every protected arm must be useful for both functions.
- **Why it fails:** A historical overlap between two uses supplies no universal requirement that every protected arm have both. The supplied Caetano passages expressly reject restricting protection to weapons useful in warfare.
- **Lean status:** **(b) INCONSISTENT with Caetano, 577 U.S. 411–412**, if the proposed rule excludes an otherwise protected arm solely for lacking military utility; the existence of such an arm is an explicit premise below, not a factual finding about every stun gun.

```lean
theorem p2_militia_requirement_conflict {Arm : Type}
    (Protected MilitiaUseful : Arm → Prop) (a : Arm)
    (required : ∀ x, Protected x → MilitiaUseful x)
    (protectedArm : Protected a)
    (noMilitaryUtility : ¬ MilitiaUseful a) : False :=
  noMilitaryUtility (required a protectedArm)
```

- **Strength:** medium; Gorsuch is testing a possible rule, and a sufficient safe harbor would avoid this objection.
- **Best defense:** The combined-use test could establish one sufficient route to protection while leaving other routes available. Sauer's 1:14:28 refusal to make militia utility central was a useful qualification.
- **Material:** [primary_sources.md §2.3](../research/primary_sources.md#23-caetano-v-massachusetts-577-us-411-2016-per-curiam); [formal_logic.md T2](formal_logic.md).

### P3 — Low ownership treated as voluntary rejection

- **Speaker:** GENERAL SAUER.
- **Timestamp:** 1:15:02.
- **Quote:** “that's why the people have not taken up machine guns for lawful purposes in any significant numbers, and that's why they are not within the safe harbor for common use for lawful purposes.”
- **Fallacy:** Causal inference from an observed market shaped by legal restrictions.
- **Premises → conclusion:** Machine guns have low civilian uptake; they may be poorly suited to self-defense → low uptake demonstrates the people's voluntary rejection of the class.
- **Why it fails:** Observed ownership reflects legal access, supply, price, and preferences together. Assigning the result to voluntary rejection requires evidence separating those influences across the periods being discussed.
- **Lean status:** **(a) INVALID FORM** for the inference from low uptake to voluntary rejection; the historical causal explanation remains empirical.

```lean
theorem p3_low_uptake_does_not_entail_rejection :
    ¬ (∀ (LowUptake VoluntaryRejection : Prop),
      LowUptake → VoluntaryRejection) := by
  intro h
  exact h True False trivial
```

- **Strength:** strong as a methodological objection; medium as a verdict on pre-regulation history.
- **Best defense:** Sauer can rely on evidence of low demand before substantial restrictions, as he attempts at 1:01:38, and distinguish that history from the later registry regime. T8's assertions about prices rising without bound require separate proof and should not be adopted here.
- **Material:** [formal_logic.md T3 and T8](formal_logic.md).

### P4 — Treating civilian demand as exclusively criminal outside the favored class

- **Speaker:** GENERAL SAUER.
- **Timestamp:** 1:15:45.
- **Quote:** “It's only the criminals, so to speak, who want them.”
- **Fallacy:** Hasty generalization about motive and lawful utility.
- **Premises → conclusion:** Certain weapon characteristics facilitate criminal misuse; the classes have comparatively little ordinary defensive uptake → only criminals want those weapons.
- **Why it fails:** A feature's criminal utility and limited prevalence leave room for lawful collecting, sport, or defensive purposes. The categorical claim requires evidence about the excluded lawful users and cannot follow from stereotypes about a weapon's operation.
- **Lean status:** **(c) NOT FORMALIZABLE as a resolved accusation — empirical dispute** about motives, lawful uses, and what the qualifying phrase “so to speak” means in context.
- **Strength:** medium.
- **Best defense:** Sauer can characterize the sentence as compressed historical reasoning about typical use, then substantiate it with dated evidence. Sotomayor's later registered-machine-gun questions at 2:06:53–2:07:35 underscore the need for that precision.

### P5 — Isolating features and overlooking their interaction

- **Speaker:** JUSTICE ALITO.
- **Timestamp:** 1:52:17.
- **Quote:** “that it comes down to muzzle energy and the nature of the ammunition.”
- **Fallacy:** Composition error through an incomplete reduction, if the preceding feature comparisons eliminate combined effects.
- **Premises → conclusion:** Other firearms share individual features concerning accuracy, capacity, reload speed, and trigger operation → their combination adds no distinctive mass-casualty capability → only ammunition and muzzle energy remain relevant.
- **Why it fails:** Shared individual properties can interact differently in different configurations. A feature-by-feature examination needs an additional account of combined effects before it supports the proposed reduction.
- **Lean status:** **(a) INVALID FORM** for componentwise presence implying the presence of their combination in a comparator; this is the logical core, not a ballistic model.

```lean
theorem p5_separate_comparators_do_not_supply_combination :
    ¬ (∀ (Arm : Type) (F G : Arm → Prop),
      (∃ a, F a) → (∃ a, G a) → ∃ a, F a ∧ G a) := by
  intro h
  obtain ⟨a, ha, hb⟩ :=
    h Bool (fun a => a = true) (fun a => a = false)
      ⟨true, rfl⟩ ⟨false, rfl⟩
  cases ha
  cases hb
```

- **Strength:** medium. Alito frames his conclusion tentatively and asks for empirical help; his questions provide useful scrutiny without conclusively proving this reduction.
- **Best defense:** If a particular comparator shares the entire relevant configuration, isolating the remaining difference is sound. Counsel could also show that the statutory features fail to capture the asserted interaction.
- **Material:** [formal_logic.md T4 and its stated empirical limits](formal_logic.md).

### P6 — Sliding from a protection against bans into immunity from state action

> Emmanuel's decision, 2026-12-17: the video no longer lists this as an error. It takes Patterson's yes as right about bans. The point below stays true: a rule against bans leaves other laws possible, and the line says so.

- **Speaker:** MR. PATTERSON.
- **Timestamp:** 0:34:00, answering Kagan at 0:32:53.
- **Quote:** “Yes, because if the American people continue to own them in large numbers and they continue to be widely legal across the country”
- **Fallacy:** Scope expansion in the answer to a compound question.
- **Premises → conclusion:** Common lawful use prevents a categorical possession ban → even adverse evidence leaves the state unable to act concerning that weapon.
- **Why it fails:** A prohibition on one regulatory measure leaves other measures logically available. Patterson's later concessions about carry, dangerous persons, and misuse qualify the initial affirmative answer and demonstrate why the question required an express scope limitation.
- **Lean status:** **(a) INVALID FORM** for the broad reading; ordinary conversational context may restrict “act” to the bans at issue.

```lean
theorem p6_cannot_ban_does_not_mean_cannot_regulate :
    ¬ (∀ (MayBan MayRegulate : Prop), ¬ MayBan → ¬ MayRegulate) := by
  intro h
  exact h False True (fun hf => hf) trivial
```

- **Strength:** medium.
- **Best defense:** The entire exchange concerns categorical bans, so Patterson can argue that Kagan's question and his affirmative response shared that limited subject. The phrasing nevertheless supplied an avoidable opening for broader characterization.

### P7 — Generalizing an operational distinction into a categorical constitutional holding

- **Speaker:** MR. PATTERSON; Kavanaugh uses related precedent framing at 1:03:36 and 1:18:06.
- **Timestamp:** 0:30:57; explanation at 0:31:19.
- **Quote:** “That is the constitutional difference.”
- **Fallacy:** Overextension of precedent from a relevant distinction to an exclusive constitutional boundary.
- **Premises → conclusion:** Staples distinguishes semiautomatic operation from selective fire; Heller protects handguns and discusses M16s → semiautomatic versus automatic operation conclusively fixes constitutional coverage for all weapons.
- **Why it fails:** Staples addresses mens rea under a federal statute, and its descriptive distinction supplies evidence without deciding the Second Amendment issue. Treating that distinction as exhaustive requires an additional constitutional argument about the remaining characteristics and historical regulation.
- **Lean status:** **(c) NOT FORMALIZABLE as a settled defect — normative legal interpretation.** The issue is the precedential reach of the decisions, which cannot be settled by stipulating predicate names.
- **Strength:** medium.
- **Best defense:** The combined reasoning of Heller, Staples, lawful prevalence, and historical practice can support the boundary. Kavanaugh expressly asks counsel to explain the relevant characteristics, so his questioning also exposes the missing argument.
- **Material:** [primary_sources.md §§2.1 and 3.2](../research/primary_sources.md). The first sentence of the 0:30:57 turn is safely attributable to Patterson; its trailing question likely belongs to Kagan and is excluded.

### P8 — Treating empirical dangerousness assessment as necessarily forbidden balancing

- **Speaker:** GENERAL SAUER.
- **Timestamp:** 1:20:26.
- **Quote:** “If we go back to an especially dangerous type regime, we are going back to the 12 years between McDonald and Bruin”
- **Fallacy:** Conflation of a factual classification inquiry with means–end balancing.
- **Premises → conclusion:** A proposed historical category depends on unusual danger; courts must examine lethality to apply it → every such inquiry restores the balancing Bruen rejected.
- **Why it fails:** A historically justified category can require empirical evidence to determine membership without weighing a protected right against an asserted benefit. Counsel must challenge the historical foundation or application of the category before treating the use of evidence itself as disqualifying.
- **Lean status:** **(a) INVALID FORM** for the universal implication; whether this particular test actually performs balancing is a legal interpretation.

```lean
theorem p8_empirical_classification_does_not_entail_balancing :
    ¬ (∀ (EmpiricalClassification InterestBalancing : Prop),
      EmpiricalClassification → InterestBalancing) := by
  intro h
  exact h True False trivial
```

- **Strength:** medium.
- **Best defense:** Sauer can argue that respondents lack a historically bounded category and substitute an open-ended contemporary threshold. That specific criticism requires examining the analogues and the limiting principle.

### Bench coverage and restraint

Thomas's repeated step-two questions at 0:53:52–0:56:08 and possession question at 1:35:27 identify burdens the advocates must address. Roberts's day-one and lone-shooter hypotheticals test counsel's proposed rules. Barrett's questions at 0:41:55 and 1:24:57 test both sides' line drawing and alternative analyses. These exchanges provide no sufficiently clear additional invalid inference attributable to those justices as an endorsed pro-challenger position.

Gorsuch's proposed dual-use test and Alito's reduction appear above with their qualifications. Kavanaugh's handgun comparison has force against a rule based on aggregate misuse alone; a further conclusion that every narrower technical distinction fails would require additional premises. The audit avoids attributing that further conclusion to him merely because he asked counsel to distinguish the weapons.

## B. Dropped balls

The better answers are proposed advocacy, not statements that the Court has resolved these cases. Each identifies the relevant record limitation. Where the challenged statement came during Prelogar's presentation, Patterson's rebuttal was the available opportunity; Sauer had already completed his argument.

### B1 — A coherent answer to Kagan's ownership-count objection

- **Speaker:** MR. PATTERSON; GENERAL SAUER supplies part of the repair later.
- **Timestamp and moment:** Kagan, 0:29:52: “The AR-15 is put on the market. Is it in common use?” Roberts asks the related numerical question at 0:13:13.
- **What was said:** Patterson answers yes through class membership at 0:29:57, identifies automatic operation at 0:30:57, returns to popularity at 0:32:36, and introduces predictive judgment at 0:34:38. Sauer separates a common-use safe harbor from residual historical review at 0:56:39.
- **What went wrong:** Patterson gives several criteria without ordering them or explaining whether each is necessary or sufficient. This lets the bench frame the position as an arbitrary race between purchasing and prohibition.
- **Better answer:** Start with textual coverage of bearable arms. Explain that present national common lawful use is the asserted safe harbor; absence of demonstrated common use still requires the government to justify a restriction historically. For a new design, argue material continuity with an established class and identify the features that make the classification relevant. Resolve these long-established rifles on their record while acknowledging that no numerical threshold answers every future case.
- **Materials and limit:** [primary_sources.md §§2.1–2.3](../research/primary_sources.md); [formal_logic.md T3](formal_logic.md). Caetano's national ownership figures and relative-danger discussion come from Alito's concurrence; its per curiam opinion supplies narrower holdings about modern arms and military utility. Sauer deserves credit for articulating much of this answer.

### B2 — Answering armor penetration with the statutory classification

- **Speaker:** GENERAL SAUER; later rebuttal opportunity for MR. PATTERSON.
- **Timestamp and moment:** Jackson, 1:28:49: “can pierce body armor, the steel, the things that would ordinarily protect law enforcement”. Alito returns to hunting-rifle penetration at 1:48:15.
- **What was said:** Sauer invokes original understanding at 1:31:03, then aggregate handgun fatalities at 1:31:17. Alito elicits Prelogar's recognition at 1:48:28 that hunting rifles potentially penetrate Kevlar; she responds with capacity. Patterson's rebuttal supplies no specific cartridge/platform answer.
- **What went wrong:** Aggregate handgun killings leave Jackson's weapon-capability question unresolved. Alito opens the relevant classification issue, but the argument never connects the conceded penetration characteristic to the precise statutory boundaries.
- **Better answer:** Acknowledge the risk and identify ammunition, barrel length, distance, and armor type as variables requiring record support. Ask how the banned model or features change penetration when those variables are held constant, and address the claimed combination with capacity separately. Use a lawful comparator specific to each jurisdiction only after establishing its legal status and ballistic equivalence.
- **Materials and limit:** [formal_logic.md T4 and its strengthened version](formal_logic.md). That file warns that Connecticut's Mini-14 treatment differs from Cook County's and that Connecticut has a centerfire limitation. Its ballistic claims contain verification flags; the available materials support the proposed line of questioning without independently establishing every comparator fact. No sweeping claim that all armor is defeated is warranted.

### B3 — The M16 comparison and Jackson's design-lineage argument

- **Speaker:** MR. PATTERSON and GENERAL SAUER; late rebuttal opportunity for Patterson.
- **Timestamp and moment:** Jackson, 0:48:33: “the test that we're exploring is what is it descendant from?” Prelogar, 2:16:36: “It is identical to the M16 except for the selective fire button.”
- **What was said:** Patterson invokes removed automatic capacity at 0:48:29 and a broader rifle lineage at 0:48:52. Sauer answers the machine-gun comparison with common use at 1:32:40. Patterson had already cited Staples at 0:31:19, but the late identical-to-M16 formulation receives no specific rebuttal.
- **What went wrong:** Counsel leaves unresolved whether lineage means historical design ancestry or legally relevant functional continuity. Repeating ownership figures supplies no direct explanation of why the admitted operating difference matters to the analogy.
- **Better answer:** Accept the shared ancestry described in Staples, then explain the legal relevance of the retained operating mechanism. Staples, 511 U.S. 603, distinguishes ordinary semiautomatic AR-15 operation from selective fire and, at 611–12, discusses traditionally lawful possession in its mens rea analysis. Combine that evidence with Heller's discussion of arms unusual in society and the civilian-use record. Explicitly acknowledge that Staples supplies supporting reasoning and that Heller's M16 passage remains an obstacle requiring interpretation.
- **Materials and limit:** [primary_sources.md §§2.1 and 3.2](../research/primary_sources.md); [formal_logic.md T2 and T7](formal_logic.md). Heller 627–28 does not expressly declare automatic fire the exclusive constitutional criterion. Counsel should avoid converting the local formal notes' stronger formulation into a verbatim holding.

### B4 — Roberts's lone-shooter question and the actual Reconstruction relevance

- **Speaker:** GENERAL SAUER.
- **Timestamp and moment:** Roberts, 1:06:29: “How many shooters were involved in the Boston Massacre?” The initiating lone-shooter question is at 1:05:03.
- **What was said:** Sauer names historical massacres at 1:05:15, invokes arming victims, and admits at 1:06:32 that Boston involved a group. See O2 by reference for the invalid analogy.
- **What went wrong:** He contests novelty at the level of mass death before answering the precise single-actor mechanism. His useful victim-protection argument becomes entangled with a weak claim of technical comparability.
- **Better answer:** Acknowledge the lack of an identified close founding-era single-shooter comparator. Explain that modern technology permits more nuanced analogy, while the government must still establish a relevant historical principle and comparable burden. Use Colfax and Hamburg for the distinct Reconstruction issue: armed white attacks, coercive disarmament, and killings following surrender or capture made effective Black self-defense an urgent concern. Connect the ratification-era disarmament evidence to McDonald, and identify Colfax and Hamburg as later illustrations.
- **Materials and limit:** [history_2a.md §§5.8–5.11](../research/history_2a.md); [primary_sources.md §2.2](../research/primary_sources.md); [formal_logic.md T5–T6](formal_logic.md). Colfax occurred in 1873 and Hamburg in 1876. The supplied history describes initially armed defenders, so describing all victims as already disarmed at the outset would exceed it. The event narratives are marked secondary and the Colfax death toll contested.

### B5 — The individual self-defense right and the state-protection distinction

- **Speaker:** MR. PATTERSON.
- **Timestamp and moment:** Sotomayor, 0:28:49: “It's the minority basically trumping the right of people to protect themselves.”
- **What was said:** Patterson invokes the constitutional text at 0:28:55 in a garbled turn and then discusses handgun criminal misuse at 0:29:15. No speaker names DeShaney or Castle Rock, and no identifiable turn develops their no-general-duty point.
- **What went wrong:** He leaves the competing meanings of protection unresolved. The sentence could invoke individual self-defense, collective legislative risk reduction, or an assumed entitlement to government protection, each requiring a distinct response.
- **Better answer:** Heller identifies individual self-defense as central to the right, including for the minority who choose to exercise it. A majority's safety interest supports constitutionally permissible regulation, with the particular restriction judged under the applicable Second Amendment test. If the premise instead assumes a constitutional guarantee that government will protect each individual against private violence, explain DeShaney's general due-process limitation and Castle Rock's rejection of the particular claimed property entitlement to police enforcement. Then return to whether this ban is justified historically.
- **Materials and limit:** [primary_sources.md §§2.1–2.2](../research/primary_sources.md); [formal_logic.md T6](formal_logic.md); [fallacies.md F12 strengthened](fallacies.md). The supplied no-duty shorthand needs those qualifications: custodial duties and other legal obligations require separate treatment. No general entitlement to police protection does not itself establish a right to every defensive weapon, and regulation of a particular means is not a logical contradiction merely because self-defense remains protected.

### B6 — Making the possession-analogue objection concrete

- **Speaker:** GENERAL SAUER and MR. PATTERSON.
- **Timestamp and moment:** Alito, 1:06:43: “to look for historical analogs at a higher level of generality”. Thomas later asks Prelogar at 1:35:27 for an American firearm-possession ban.
- **What was said:** Sauer returns to the common-use rule at 1:08:14 and gives more specific Bowie-knife cases at 1:27:14. Patterson explains restrictions on carry, sale, taxation, and misuse at 0:44:55–0:45:55, then asserts the lack of relevant categorical bans in rebuttal.
- **What went wrong:** Counsel develops the distinction but never supplies an organized inventory showing how the cited materials fail or survive the proposed filters. Blanket historical conclusions leave the bench to reconstruct the categories itself.
- **Better answer:** Present the scorecard as a research classification: 91 law-or-case rows, 45 possession entries under inclusive coding, four passing the stated temporal and facial-neutrality filters, and two under the strict operative categorical-peaceful-possession definition. Identify the surviving New York and Vermont 1849 slungshot laws. Explain why those analogues inadequately support banning this commonly possessed firearm class, while recognizing that an analogue may concern another type of arm.
- **Materials and limit:** [analogue_table.md, Scorecard](../research/analogue_table.md#scorecard); [formal_logic.md T5 and final scorecard](formal_logic.md). The denominator includes cases, related enactments, and requested racial controls; it is not 91 independent experiments or exclusively respondents' affirmative citations. The temporal windows and strict definition are analytical choices. The result establishes two qualifying slungshot entries in this inventory, not the absence of all potentially relevant history.

### B7 — Responding to seven centuries of English regulation

- **Speaker:** MR. PATTERSON, at rebuttal.
- **Timestamp and moment:** Prelogar, 1:36:50: “if you look across the sweep of history and what it means across seven centuries”.
- **What was said:** Patterson earlier invokes Bruen's treatment of peaceable carry at 0:09:00 and 0:50:40. His rebuttal does not specifically address the medieval and Tudor possession examples or their continuity into the founding period.
- **What went wrong:** A broad appeal to historical absence leaves Prelogar's most expansive chronology unanswered. The available materials support a more precise inquiry into continuity, obsolescence, and colonial reception.
- **Better answer:** Apply Bruen's 597 U.S. 34–35 warning about remote evidence and indiscriminate attribution of English practice to the Framers. Compare the durability of each rule with the founding-era understanding; address the obsolete Tudor restriction discussed at 43 n.10 and distinguish the surviving affray tradition. Require a reason for carrying a medieval or Tudor prohibition forward into the constitutional period.
- **Materials and limit:** [primary_sources.md §2.4](../research/primary_sources.md); [analogue_table.md, English-law discussion and E1–E9](../research/analogue_table.md); [formal_logic.md, English-law correction](formal_logic.md). The short-lived fourteenth-century comparison is reproduced in the analogue table. English sources remain relevant when continuity and reception support their use.

### B8 — Racial history was raised, but late and with limited specificity

- **Speaker:** MR. PATTERSON; earlier opportunity for GENERAL SAUER.
- **Timestamp and moment:** Patterson, 2:20:15: “that 1893 Florida law, which was intended to disarm African Americans with its discretionary authority.”
- **What was said:** Patterson explicitly discusses terror against African Americans during the Fourteenth Amendment period and identifies discriminatory purpose in the Florida law Thomas raised at 2:06:18. Sauer names Colfax, Hamburg, and Reconstruction legislators at 1:05:15 and refers to arming victims, but does not expressly identify the victims' race in that turn.
- **What went wrong:** The explicit racial-disarmament point arrives in rebuttal without the source qualification needed to evaluate Florida. The earlier massacre answer misses the opportunity to connect the argument to verified Reconstruction enactments and the constitutional response.
- **Better answer:** Identify the North Carolina 1840 licensing law and Mississippi 1865 Black Code as explicit racial restrictions, then explain their relationship to the right secured during Reconstruction. For Florida, identify Justice Buford's special concurrence in Watson v. Stone as the source of the 1893/1901 purpose and enforcement account, with its retrospective and anecdotal limits. Explain why those rationales cannot simply establish the constitutional scope of rights held equally by the excluded citizens.
- **Materials and limit:** [history_2a.md §§3–6, especially §6.1](../research/history_2a.md); [analogue_table.md B10–B12](../research/analogue_table.md); [formal_logic.md T5](formal_logic.md). The record does not establish that every facially neutral analogue had a racial purpose, and the identified racial controls are not all confirmed respondents' comparators. The NFA material reports a gangster/interstate-crime rationale. T5's exclusion rule remains an argued normative premise.

### B9 — Conversion devices and the unmodified firearm

- **Speaker:** GENERAL SAUER.
- **Timestamp and moment:** Sotomayor, 1:10:41: “would you concede that certain items like bump stocks force reset triggers and auto seers that enable weapons like the AR-15 to achieve actual or effective automatic fire could be banned?”
- **What was said:** Sauer says bump stocks probably could be banned, subject to historical analysis, and mentions an accessory issue at 1:11:03. At 1:11:54 he turns to automatic-fire accuracy.
- **What went wrong:** He gives a tentative answer about one accessory and leaves the inference from potential modification to banning an unmodified firearm unaddressed. The discussion also leaves materially different devices grouped together.
- **Better answer:** Reserve accessory-specific and statutory questions requiring their own records. Explain that Staples itself involved a modified AR-15 while distinguishing ordinary semiautomatic ownership. A rule making convertibility sufficient to ban a platform would require testing against convertible handguns and Heller's protection; establish the conversion premise with record evidence. Address actual and effective automatic fire separately.
- **Materials and limit:** [formal_logic.md T7](formal_logic.md); [primary_sources.md §3.2](../research/primary_sources.md). T7's handgun-conversion premise needs the supporting material it identifies. Accessory regulation, machine-gun classification, and constitutional protection of the underlying rifle are separate questions.

### B10 — Answering Thomas's allocation-of-burden question directly

- **Speaker:** GENERAL SAUER.
- **Timestamp and moment:** Thomas, 0:55:25: “What does the government have to show?”
- **What was said:** Sauer repeatedly states the general historical-tradition requirement, while Thomas asks how the dangerous-and-unusual category operates after textual coverage. The exchange continues through 0:56:08; Sauer then offers the new-weapon safe-harbor explanation.
- **What went wrong:** A general description of step two leaves the requested weapon-specific proposition unresolved. Repetition uses argument time and obscures the distinction between textual coverage and the claimed historical exclusion.
- **Better answer:** Under our proposed rule, possession of these bearable arms is presumptively covered; at step two the government must justify the exclusion historically, and the dangerous-and-unusual route requires both predicates. Present common lawful use as the evidence defeating unusualness, explain the government's burden, and acknowledge the parties' dispute over a separate unusually-dangerous tradition.
- **Materials and limit:** [formal_logic.md T1](formal_logic.md); [primary_sources.md Heller 627 and Caetano 417](../research/primary_sources.md). T1 defeats a rule banning every dangerous firearm. It does not by itself defeat every narrower historically supported outlier rule.

### B11 — Giving Barrett and Kavanaugh a concrete account of permissible responses

- **Speaker:** MR. PATTERSON and GENERAL SAUER.
- **Timestamp and moment:** Barrett, 0:44:11: “You agree that schools could be designated as sensitive spaces?” Kavanaugh, 1:22:09: “In the judgment of the United States, what should schools do?”
- **What was said:** Patterson initially responds that the school issue is outside the case, then acknowledges the Court's treatment at 0:44:37. Sauer identifies sensitive places, and after further prompting suggests officers and entrance security at 1:22:22.
- **What went wrong:** Both advocates had already accepted meaningful regulatory alternatives, but hesitant responses make those concessions hard to identify. Sauer also lacks a prepared, evidence-qualified answer to a predictable practical question directed to the United States.
- **Better answer:** State Heller's express sensitive-place examples and the accepted categories of regulation, including appropriate restrictions on dangerous persons and misuse. Describe school security as a separate operational question requiring evidence and acknowledge limits on any guarantee of effectiveness. Preserve unresolved constitutional details without making the existence of available responses sound uncertain.
- **Materials and limit:** [primary_sources.md Heller 626–27 and n.26](../research/primary_sources.md); [formal_logic.md T6](formal_logic.md). The supplied materials establish no comparative effectiveness ranking for magnetometers, armed officers, or other security measures.

### B12 — Retaining a historical fallback when common use is contested

- **Speaker:** GENERAL SAUER.
- **Timestamp and moment:** Alito, 1:06:43: “assume for the sake of argument that we take that off the table.”
- **What was said:** Sauer says the Court has already performed the analysis through Heller, Bruen, and Miller, calls the question counterfactual, and returns to the conjunctive test at 1:08:14. He offers a more concrete fallback later with Barrett at 1:26:21–1:28:23.
- **What went wrong:** The initial response makes the case appear dependent on winning the disputed safe-harbor proposition. A sympathetic justice has invited a second route to judgment, and counsel delays supplying it.
- **Better answer:** Preserve the common-use submission in one sentence, then test the offered analogues by regulated conduct, burden, justification, temporal relevance, and legal treatment. Address the strongest slungshot and sale restrictions candidly, explain the claimed inadequacy of the comparison, and state what further findings would be needed if the Court rejects the categorical rule.
- **Materials and limit:** [analogue_table.md](../research/analogue_table.md); [formal_logic.md §§6 and 8](formal_logic.md); [primary_sources.md Bruen and Rahimi sections](../research/primary_sources.md). A requirement of comparable burden permits principled analogy; an insistence on an identical historical firearm statute would require a separate defense.

## The five most costly dropped balls, ranked

1. **B1 — Common-use structure.** Patterson's shifting day-one answers give several justices a reason to reject the proposed rule; Sauer's later repair never fully organizes the presentation around it.
2. **B12, with B6 — Historical fallback.** Counsel delays a direct alternative route and leaves the possession-analogue record without a concrete, qualified inventory.
3. **B3 — M16 and lineage.** The central comparison needs an explanation linking operation, historical treatment, and civilian use; ownership counts alone leave the mechanical question open.
4. **B2 — Armor penetration.** Sauer answers a capability question with aggregate fatalities, and the late concession about hunting rifles never becomes a precise statutory-fit argument.
5. **B4 — Lone-shooter analogy.** The Boston comparison is immediately vulnerable, while the narrower Reconstruction lesson about coercive disarmament and self-defense remains underdeveloped.

This ranking concerns likely doctrinal and argumentative cost. B5 is a substantial missed clarification, but the absence of a general state-protection entitlement supplies no independent resolution of the weapon-class question. B8 concerns timing, precision, and development of an argument that Patterson did expressly make.

## 10-line summary

1. O1–O3 are incorporated by reference; P1–P8 add distinct criticisms with conditional formalizations and limits.
2. Patterson's day-one common-use account needs a consistent classification rule and an ordered burden analysis.
3. Gorsuch's dual-use proposal needs qualification to preserve Caetano's rejection of mandatory military utility.
4. Sauer's machine-gun demand explanation requires evidence separating preferences from restrictions and price.
5. Alito's feature comparisons test respondents usefully but leave combined capabilities to be evaluated.
6. Staples supports the operational distinction while leaving the constitutional conclusion to further argument.
7. The strict two-of-91 scorecard is a qualified inventory result involving two slungshot laws.
8. Colfax and Hamburg support a Reconstruction self-defense argument with explicit chronology and source limits.
9. No speaker develops DeShaney or Castle Rock; their limited no-duty principles alone cannot invalidate an arms ban.
10. Patterson expressly raises racial disarmament and the Florida law at 2:20:15; the missed opportunity was earlier, fuller development.
