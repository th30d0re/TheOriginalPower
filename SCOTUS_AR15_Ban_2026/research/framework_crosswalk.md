# Framework Crosswalk: *The Original Power* × the AR-15 Cases × the Second Amendment History Episode

Prepared 2 December 2026, the day of oral argument in *Viramontes/Khaya v. Cook County* and *Grant v. Higgins*.

**Scope.** This file extracts what the manuscript says about arms, disarmament, the Second Amendment,
state-manufactured violence, and fear as a tool to disarm. It maps that material onto the *Bruen* test and
the history episode. Every claim gets a verification status before it goes on camera.

**Citation key.**
- `tex:L####` = `Paper/The_Original_Power.tex`, line number in the working tree on 2 Dec 2026.
- `dd23:L##` = `Paper/research/chapter_deep_dives/23-the-kinetic-guarantee-arms-asymmetry-the-second-amendment-an.md`.
  The deep dives are NotebookLM summaries of the manuscript. Cite the `.tex` on camera; use the deep dives for orientation only.
- Equation numbers are the printed numbers in the current build (`Paper/The_Original_Power.aux`).
- Chapter numbers: the current build prints "The Kinetic Guarantee" as **Chapter 18** (`ch:kinetic`),
  "The Enforcement Engine" as **Chapter 9** (`ch:enforcement`), and "The Contradiction" as **Chapter 19**
  (`ch:contradiction`). The research brief called the Kinetic Guarantee "Chapter 15"; the deep-dive file calls it unit 22.
  Use the printed numbers.

**Status labels used in Section 4.**
- **DOCUMENTED**: primary source or settled scholarship supports the claim as worded.
- **SUPPORTED, CONTESTED**: real scholarship supports it; credible scholars dispute it. Say so on camera.
- **CONTESTED**: the claim rests on one side of an open debate, or the manuscript's wording overstates its source.
- **LIKELY WRONG**: the claim conflicts with the record as I understand it. Fix before use.
- **UNSOURCED**: the manuscript gives no citation. Find one or drop the claim.
- **VERIFY**: the claim concerns a 2025–2026 event or a figure I could not check from inside the repo.

---

## 1. The framework in brief

### 1.1 The core variable: asymmetric lethal capacity

The manuscript names asymmetric lethal capacity as the variable that "precedes all others":

> "That variable is **asymmetric lethal capacity**: the technological gap in the ability to inflict organized violence." (tex:L10634)

> "Every extraction system documented in this book ... depends on the same precondition: the extracting class must possess a monopoly, or near-monopoly, on the capacity to kill. If the extracted population can fight back with equivalent force, the extraction equation collapses." (tex:L10636)

**Eq. 18.1, Extraction Precondition** (`eq:11.1-extraction-precondition`, tex:L10658-10661):

$$L_E \gg L_O \implies \text{Extraction feasible}$$

$L_E$ is the Elite's lethal capacity; $L_O$ is the target population's. "When $L_O \to L_E$ ... the extraction equation destabilizes. The entire history of gun control is the history of maintaining the inequality $L_E \gg L_O$ after the initial technological gap began to close." (tex:L10663)

### 1.2 The Kinetic Guarantee and the "dead man's switch"

> "the Second Amendment was designed as a dead man's switch---a permanent kinetic guarantee ensuring that the governed retain the physical capacity to terminate the constitutional contract by force." (tex:L10732)

The author names two "bugs" in the constitutional source code (tex:L10734-10740):
- **Bug 1, the Racial Exclusion.** "the right of the people" excluded Black Americans, as *Dred Scott* later made explicit (tex:L10736).
- **Bug 2, the Gendered Exclusion.** "every man," "all men capable of bearing arms" (tex:L10738).

The Framers' Confession section (tex:L12655-12827) assembles "twenty-one statements" and concludes:
"The Constitution was designed as a contract between two adversarial parties ... in which the governed retain the permanent, universal physical capacity to terminate the contract by force." (tex:L12823). **Several of these quotes are spurious. See Section 4.3 before using any of them.**

### 1.3 The Constitutional Dialectic (ontology vs. scope)

**Eq. 9.3** (`eq:const_dialectic`, tex:L5052-5055):

$$\forall x \in \text{Humans}: R_{\text{natural}}(x) = \text{TRUE} \;\land\; S_{\text{recognition}}(x, 1791) = \mathbf{1}[x \in I_{\text{propertied, white, male}}]$$

"The originalist reads the first conjunct and concludes the right is universal. The expansionist reads the second conjunct and concludes the right is a class privilege. *Both are correct*." (tex:L5057). This is the episode's thesis statement in one line. It lets the episode take the originalist reading of the right and the critical reading of its history at the same time.

### 1.4 The Enforcement Engine ($F_{\text{enforce}}$) and the Lethal Autonomy Gradient

**Definition, the Enforcement Class** (tex:L4948-4954): "The kinetic arm of the algorithm ($F_{\text{enforce}} \subset I \cup O$). Comprising the military, domestic police forces, and carceral agents, they physically actuate the extraction." It is compensated with Qualified Immunity and, under LEOSA, a 50-state carry right.

**Eq. 9.1, Lethal Autonomy Gradient** (`eq:6.1-lethal-autonomy-gradient`, tex:L4950-4952):

$$\text{Lethal Autonomy}(F_{\text{enforce}}) \gg \text{Lethal Autonomy}(I_{\text{buffer}}) \gg \text{Lethal Autonomy}(O) = 0$$

Tier 2 instantiation at tex:L4956 (LEOSA, Sullivan Law, Mulford, §922(g)).

**Eq. 9.2, Four-Tier Benefit Ordering** (`eq:6.2-four-tier-benefit-ordering`, tex:L4969-4971), tested against police-killing rates in `Paper/scripts/eq27_police_killings.ipynb` (tex:L4974-5003; Black 7.00 vs. White 2.33 per million, 2013-2024, Mapping Police Violence).

**The no-duty-to-protect pillar** (tex:L4964-4966): *DeShaney* (1989) and *Castle Rock* (2005). "$F_{\text{enforce}}$ is armed, immune, and *not required to protect you*. You are disarmed, surveilled, and *not entitled to their protection*." This pairs with the *Heller* "police forces provide personal security" contradiction (tex:L10754-10758).

**Slave patrols as origin.** "Southern slave patrols functioned as an extreme form of Elite property management" (tex:L4896). Dual genealogy: South Carolina patrols (1704) + Boston police (1838), merged by the Fugitive Slave Act of 1850 (tex:L4898, Fig. `fig:policing_genealogy` at tex:L4932). The patrols are "the type case" of the Buffer Class deputized into $F_{\text{enforce}}$ (tex:L670-672).

**Eq. 1.5 suppression-budget test** (`Paper/scripts/eq05_kernel_optimization.ipynb`, tex:L2084-2112): militia/patrol spending held at 2.70-2.88% of cotton revenue, 1840-1860. Cited to Hadden, Beckert, Baptist. See Section 4 for the data-provenance caveat.

### 1.5 Arms as the 1705 collateral and a joint wage

> "the asymmetrical distribution of lethal autonomy ... was the Elite's ($E$) physical collateral to underwrite the 1705 contract." (tex:L5109)

> "The Second Amendment was the Elite purchasing the necessary condition of their own survival---and constructing a narrative in which the Buffer Class believed the transaction ran the other way." (tex:L5117)

**Arms as a Joint Material and Psychological Wage** (`subsec:arms_joint_wage`, tex:L5119-5219), added per `Paper/MS_REVISION_axis_arms_BRIEF.md`:
- Arms are "the only class of property the Constitution names as the object of a guaranteed right to possess" (tex:L5122-5124).
- *Cruikshank* described the right as prior to the Constitution and left state interference unprotected (tex:L5128-5131).
- Virginia statutes: Act X of 1639/40 ("all persons except negroes to be provided with arms"), the 1705 slave arms ban, the 1705 freedom-dues musket, and the 1738 militia exclusion (tex:L5137-5151; Hening vols. 1, 3, 5).
- "The people" is the linchpin: §922(g)(1) + drug-war felony disparities keep a "quasi-boundary" (tex:L5181-5189).
- Present-day "dual erosion" (tex:L5191-5209), including FBI 2025 rifle-homicide figures (tex:L5199-5201).
- Calibration proposal and confidence tiers (tex:L5211-5219).

### 1.6 The Variable Swap and the proxy variables

**Variable Swap**: replacing an explicit racial interface with a facially neutral proxy that produces the same outcome (tex:L10806, tex:L10823; Fig. `fig:variable_swap` at tex:L8177; glossary dd23:L140).

Named proxies used in the arms material:
- $P_{\text{criminal}}$ (felony status), $P_{\text{spatial}}$ (sensitive places, state lines), $P_{\text{grandfather}}$ (cutoff dates), $P_{\text{economic}}$ (the $200 NFA tax), $P_{\text{retroactive}}$ (Dexter Taylor) (tex:L10806, tex:L9658-9669, tex:L11417, tex:L9712).

**Eq. 18.2, Semantic Legitimation** (`eq:11.1a-state-semantic-legitimation`, tex:L10669-10675): the same act is "taxation, justice, security" for a state actor and "extortion, kidnapping, assault" for a civilian. "The semantic label changes; the kinetic substrate does not." (tex:L10677)

**Eq. 18.3, System-Efficacy Axiom** (`eq:18.system-efficacy`, tex:L10683-10689): an engineered coercive system must outperform the uncoordinated baseline. Tier 3.

**Eq. 16.4, Cost of Autonomy** (`eq:10.3-cannibalization-equation`, tex:L9697-9701): $\text{Cost}(\text{Autonomy}) > \text{Capacity}(O_{\text{racialized}})$. Tier 3.

### 1.7 The Prohibition Algorithm (the core "manufactured violence → disarmament" mechanism)

The manuscript states the mechanism as a five-step algorithm (tex:L10837-10845; dd23:L96-101):

1. **State Prohibition**: $P_{\text{uppet}}$ criminalizes a commodity with inelastic demand.
2. **Illicit Market**: a violent black market forms.
3. **Market Violence**: lethal force becomes the only contract-enforcement mechanism.
4. **Public Panic**: the violence, "amplified through media spectacle," produces mass terror.
5. **State Expansion**: $E$ uses the terror "to permanently expand $F_{\text{enforce}}$ and permanently contract the kinetic guarantee."

"The algorithm executed in the 1920s with alcohol. It executed again in the 1980s with crack cocaine." (tex:L10847)

**Key Insight, the Prohibition-Crack Isomorphism** (tex:L11403-11405): "The NFA (1934) and the Violent Crime Control Act (1994) are the same function evaluated at two different inputs."

**The ratchet** (tex:L11365): "$F_{\text{enforce}}$ expanded during the crisis and *never contracted when the crisis ended*."

**The interface shift / spectacle** (tex:L11227-11231): "The system requires a *visible atrocity* to convert diffuse public anxiety into concentrated political capital."

### 1.8 Engineered vulnerability: redlining, lead, and "Mental Gun Control"

The single clearest statement of the author's thesis in the manuscript:

> "The Elite effectively trapped the Out-group in an environment of manufactured danger, maximizing their victimization while simultaneously removing the state's obligation to protect them. The gang violence used as the primary ideological justification for modern gun control is the predictable, mathematical output of $P_{\text{redlining}}$ compounding over time. The system starves a zip code of capital, watches the poverty-crime correlation produce homicides, and then uses those homicides to justify stripping the constitutional autonomy of the entire population." (tex:L9779)

Supporting pieces:
- Redlining → violence concentration, Philadelphia HOLC overlay (tex:L9764-9777).
- **The Manufactured Crisis** (tex:L8206-8208): "the input data was **manufactured** by a confluence of environmental poisoning, economic demolition, and market dynamics."
- Lead as $P_{\text{lead}}$ (tex:L8280-8300; Reyes 2007 elasticity 0.8 at tex:L8295; notebook `Paper/scripts/eq47_51_lead_crime.ipynb`). The methodological note at tex:L8282-8287 separates population-level causation from individual responsibility. Keep that framing on camera.
- **"Mental Gun Control"** (tex:L9781-9788): the stigmatization of Black gun ownership, with Philando Castile (2016) as the enforcement backstop.
- Gendered extension (tex:L9790-9796; tex:L4075-4103).

### 1.9 The disarmament agenda path and the Jurisprudential Boomerang

**Eqs. 18.4-18.6** (tex:L11530-11544):

$$x_0 \rightarrow x_1 \rightarrow \cdots \rightarrow x_m \quad (18.4)$$
$$\mathcal{R}_{t+1}=\mathcal{R}_t \cup \{r_t\} \quad (18.5)$$
$$\operatorname{Target}(r_t): O_{\text{racialized}} \rightarrow O_{\text{racialized}} \cup I_{\text{buffer}} \quad (18.6)$$

"What begins as racialized disarmament returns as generalized disarmament." (tex:L11543). Tested in `Paper/scripts/eq65_68_2a_case_law.ipynb` (16 events, 1911-2024; tex:L11546-11594; Tier 1 as labeled by the author). See Section 4.4 for what the notebook does and does not measure.

**Eq. 16.14, Reclassification Operator** (`eq:10.13-reclassification-operator`, tex:L10351-10354): a person stays in $I_{\text{buffer}}$ only while $K(x_i) \le K_{\text{tolerated}}$ and $\mathrm{comply}(x_i)=1$. Tier 3; anchored in Ruby Ridge and Waco.

**Eq. 16.15, Kinetic Power Distribution** (`eq:10.14-kinetic-power-distribution`, tex:L10386-10390): civilian kinetic capacity ≫ state capacity (≈393M civilian firearms vs. ≈4.5M service weapons; Pew 2017, Small Arms Survey).

### 1.10 Grandfather clauses and the dual-track Second Amendment

**Eq. (awb_dualtrack)** (tex:L4177-4184) and **Eq. 19.8** (`eq:12.11-dualtrack-2a`, tex:L12156-12162):

$$\text{Response}(\text{arms}, x) = \begin{cases}\text{constitutionally protected} & x \in I_{\text{buffer}}\\ \text{felony prosecution} & x \in O_{\text{racialized}}\end{cases}$$

The grandfather clause is "a **temporal proxy variable** ($P_{\text{grandfather}}$) that achieves racially asymmetric disarmament without ever referencing race" (tex:L12148). It "locks in the asymmetry produced by four centuries of racialized disarmament." **Eq. 19.9** (`eq:12.12-grandfather-compound`, tex:L12168) treats it as the terminal factor in a compounding product. This section applies directly to Connecticut, which lets pre-ban owners register and keep their rifles (Conn. Gen. Stat. § 53-202d). Cook County exempts no private owners: they had 60 days to remove, disable, or surrender the rifle (§ 54-212(c), Pet.App. 38a–40a). (Corrected 2026-12-03; this file earlier said both laws exempt pre-ban rifles.) **VERIFY** the exact grandfather terms of both laws from the briefs.

### 1.11 The TVS Diode and the Kinetic Abort Threshold

**Eq. 18.7** (`eq:13.tvs-abort`, tex:L11647-11650): $P_{\text{loss}} = I_{\text{strike}}^2 R_{\text{kinetic}} > C_{\text{max}} \implies$ Strike Aborted. Armed deterrence modeled as a transient voltage suppressor (tex:L11616-11676). This is metaphor-heavy. Use it sparingly on camera, and frame it as deterrence theory.

### 1.12 The doctrinal analysis that bears directly on the AR-15 cases

- **The Doctrinal Pincer** (`subsec:doctrinal_pincer`, tex:L11497-11506): *Miller* protects militia-suitable arms; AWB defenders exclude AR-15s *because* they are militia-suitable. "The two propositions are mutually exclusive." Also the First Circuit's "dangerous **or** unusual" / "unusually dangerous" rewrite of *Heller*'s conjunctive test (*Worman*, *Capen*), and the circularity of a ban manufacturing its own "unusualness" (tex:L11504).
- **Caetano and Canjura** (tex:L11481-11495): common-use floor; the Massachusetts SJC's switchblade ruling holds that 1950s-60s bans are too recent for *Bruen*.
- **The Marbury Abdication** (tex:L11508-11515): selective exercise of judicial review.
- **The Bruen Load-Balancing Proof** (tex:L12076-12126): the blue-state and red-state "paths"; Alito's concurrence on who needs carry most (tex:L12100-12110); Breyer's dissent citing Black homicide rates without asking why (tex:L12114-12126).

---

## 2. The "manufactured violence → fear → disarmament" pattern, in chronological order

**How to read this table.** The author's thesis has three steps: (A) the state creates or tolerates an environment where violence thrives; (B) the violence produces fear; (C) the state uses that fear to disarm the targeted population. The manuscript documents some instances with all three steps and others with only one or two. The "Steps" column says which steps the manuscript itself documents for each instance. On camera, make the strongest claim only for the instances marked A+B+C.

| # | Date | Instance | Steps | What the manuscript says | Manuscript cite | Source the manuscript gives |
|---|---|---|---|---|---|---|
| 1 | 1440s-1800s | Portuguese firearms asymmetry; arms-for-slaves feedback loop | A (asymmetry injected; violence propagates inland) | European firearms created the asymmetry; traders accepted only captives for guns; 283,000-394,000 firearms/yr imported by late 18th c. | tex:L10642-10712 | Thornton 1998; Inikori; Whatley 2018; Lovejoy; Smallwood |
| 2 | 1639/40-1738 | Virginia arms partition (Act X 1639/40; 1705 slave arms ban and musket freedom-due; 1738 militia exclusion) | B+C (fear of cross-racial rebellion after Bacon's Rebellion, 1676 → racial arms line) | "The arms boundary entered the statute books first." | tex:L5137-5151; tex:L3363 | Hening vols. 1, 3, 5 |
| 3 | 1704 onward | Slave patrols (S.C. 1704) as deputized white enforcement | C (enforcement arm of the arms partition) | Patrols as capital management; dual genealogy of policing | tex:L4894-4932; tex:L670-672 | Hadden, *Slave Patrols* (2001) |
| 4 | 1791-1804 | Haitian Revolution → U.S. Elite panic | B (fear) → C (Negro Seamen Acts, quarantine, *Dred Scott*) | "Their panic registered recognition." | tex:L5063; tex:L5067-5071; tex:L3803 | Haitian chapter sources |
| 5 | 1851 | Christiana Resistance → treason charges against 41 | B+C (armed Black self-defense processed as "levying war") | "the system does not process it as self-defense. It processes it as war." | tex:L5073-5087 | `christiana_history`, `christiana_zinn` |
| 6 | 1857 | *Dred Scott*: citizenship would let Black people "keep and carry arms wherever they went" | B+C (fear stated by the Court as the reason to deny citizenship) | "a formal, legal admission of the system's design" | tex:L5089-5094; tex:L5134-5136 | 60 U.S. 393, 416-417 |
| 7 | Antebellum | Slave codes and free-Black arms bans | C | "the antebellum Black Codes that made it a severe crime for any Black person (free or enslaved) to own a firearm" | tex:L5096 | **None given** (general statement) |
| 8 | 1865-1867 | Postwar Black Codes; KKK and Bureau-documented disarmament raids; selective enforcement of neutral ordinances | A+B+C (tolerated terror; explicit disarmament) | Freedmen's Bureau reports, *Loyal Georgian*, St. Augustine lieutenant, surety-law enforcement against Black defendants | tex:L10764-10781 | *McDonald* (2010); *Bruen* (2022) and sources quoted there |
| 9 | 1866-1868 | Memphis, New Orleans, Opelousas massacres | A+B (state-tolerated or police-led violence; electoral erasure) | F.E.A.R. score; "the killing was the mechanism" | tex:L6032-6036 | Catalog entries (mostly no per-entry cite) |
| 10 | 1873-1876 | Colfax Massacre → *United States v. Cruikshank* | A+C (federal protection of the arms right withdrawn; enforcement left to perpetrator states) | "handing the enforcement function exclusively to state-level actors who were themselves the perpetrators" | tex:L6038; tex:L5128-5131 | `cruikshank1876` |
| 11 | 1876 | Hamburg Massacre (Edgefield Plan) | A+B+C (paramilitary demands a lawful Black militia surrender its arms, then executes prisoners) | "the disarmament variable is the **load-bearing first move** of every systemic rollback" | tex:L10784-10800 (dd23:L81-88) | `hamburg_zinn`, `hamburg_ldhi` |
| 12 | 1875-1923 | Clinton, Wilmington, Robert Charles, Atlanta, Springfield, Slocum, East St. Louis, Red Summer (incl. Elaine), Tulsa, Rosewood | A+B (state-tolerated or state-joined violence; recursive terror signal) | Armed Black self-defense in D.C. 1919 noted; Robert Charles as "collective punishment trigger" | tex:L6040-6090 | `messer_tulsa` for Tulsa; most entries uncited |
| 13 | 1911 | Sullivan Law (N.Y.) | B+C (fear of Italian and Jewish immigrant crime → discretionary licensing) | "the Variable Swap in its earliest American firearms instantiation" | tex:L10816-10823; tex:L11548 | `sullivanlaw`; Winkler 2011 |
| 14 | 1920-1934 | Prohibition → syndicate violence → St. Valentine's Day Massacre (1929) → FDR assassination attempt (1933) → NFA (1934) | **A+B+C** (the manuscript's flagship case) | "the NFA is the output of a **recurring algorithm** in which $E$ manufactures a violent crisis through policy, then harvests the resulting public terror" | tex:L10825-11421 | Cato; Asbridge & Weerasinghe 2009; BJS/CDC; Cummings testimony (`cornell_nfa`); `nfa1934`; `hoplofobia_prohibition`; `newdeal_crime` |
| 15 | 1937 | Marihuana Tax Act (taxing-power template reused) | A (template for the drug war) | Anslinger's racialized rhetoric; same constitutional mechanism as the NFA | tex:L8130-8132; tex:L11319 | Bonnie |
| 16 | 1964-1967 | Deacons for Defense; Black Panther open-carry patrols → Mulford Act | B+C (Out-group approaches parity; state disarms) | "**The Pristine Proof**"; NRA and Reagan support | tex:L9762; tex:L11423-11443; tex:L11517-11528 | `bloom2013`, `mulford1967`, Winkler 2011 |
| 17 | 1968 | Post-assassination grief → Gun Control Act; felon-in-possession bar | B+C | "Channeling Grief into Disarmament"; felony pipeline as quasi-boundary | tex:L11445-11451; tex:L5181-5189 | `gca1968`; Alexander |
| 18 | 1960s-1994 | Lead + deindustrialization + crack markets → homicide surge → Broken Windows, 1994 Crime Bill, AWB | **A+B+C** (the second execution of the Prohibition Algorithm) | "the input data was **manufactured**" | tex:L8206-8300; tex:L9269-9281; tex:L9354-9428; tex:L11461-11471 | Reyes 2007; Nevin 2007; Levitt 2004; Forman; Koper 2004; BJS |
| 19 | 1986 | Hughes Amendment (machine-gun freeze) | C | Voice-vote dispute; "economic caste system" | tex:L11453-11459 | `hughes1986`; Vizzard 2000 |
| 20 | 1992-1994 | Ruby Ridge, Waco → militia mobilization → AWB as "retrospective inventory disarmament" | A+B+C, aimed at $I_{\text{buffer}}$ | NFA as legal pretext; shoot-on-sight ROE; AWB list "tracks the inventory ... at Mount Carmel" | tex:L10282-10345; tex:L11465-11467 | DOJ 1994 Ruby Ridge report; Treasury 1993 Waco report; Danforth 2000; SPLC; Pitcavage |
| 21 | 2016 | Philando Castile | C (enforcement backstop of "Mental Gun Control") | "for the Out-group ($O$), bearing arms is a capital offense" | tex:L9786 | **None given** |
| 22 | 2018-2023 | Bump-stock, frame/receiver, pistol-brace rules ("felony overnight") | C, aimed at $I_{\text{buffer}}$ | Boomerang completes its arc | tex:L11553-11591 | Federal Register; *Cargill*; *VanDerStok* |
| 23 | 2022-present | Post-*Bruen* sensitive places, grandfather clauses, $4,709 NFA tax proposal | C | "The interface changes; the kernel persists." | tex:L9653-9701; tex:L11473-11477; tex:L12128-12148 | S.Amdt.4159 / H.R.6938; H.R. 3115 |
| 24 | 2022-2025 | Dexter Taylor; *Gardner v. Maryland* | C (temporal and geographic proxies) | Universal Latent Criminality | tex:L9703-9755 | `nypost_darkeh_2015`; `gardner_v_maryland_2025` |

### 2.1 What the pattern looks like when stated carefully

The manuscript supports three distinct sub-patterns. They make a stronger case when kept separate:

1. **Tolerated terror, then disarmament of the victims** (#8, #10, #11). Reconstruction is the cleanest proof of the author's thesis. The state tolerated paramilitary violence, refused to protect the targets (*Cruikshank*), and the paramilitaries disarmed the targets directly. The sources here are the strongest in the book: congressional records, Freedmen's Bureau reports, and the Supreme Court's own opinions in *McDonald* and *Bruen*.
2. **Policy-created markets, then violence, then hardware restriction** (#14, #18). Prohibition → NFA and the drug war → 1994 Crime Bill/AWB. The causal chain from prohibition to market violence is well supported (Asbridge & Weerasinghe 2009; Miron). The step from violence to *intent* ("manufactures a violent crisis") is the author's interpretation. The supporting-material source drafts use the word "inadvertently" (`supporting_material/Prohibition Era Violence and Gangs/...md`, line 10). Present the sequence as documented. Present the intent as the author's reading.
3. **Out-group approaches parity, then the state disarms** (#2, #5, #6, #16). Mulford is the cleanest modern case. *Dred Scott* states the fear in the Court's own words.

### 2.2 Gaps the episode can fill (not in the manuscript; verify each)

These instances fit the pattern and are absent from the manuscript:
- **Post-Nat Turner laws (1831-1832).** Virginia, Maryland, and other states tightened arms bans on free Black people after the Southampton revolt. The manuscript mentions Turner only in a different context (tex:L4557-4560).
- ***State v. Newsom* (N.C. 1844)** upheld a ban on free Black people carrying arms without a license. ***Cooper v. Savannah* (Ga. 1848)** is a related case.
- **Tennessee "Army and Navy" pistol law (1870/71) and Arkansas (1881).** Cottrol & Diamond (1991, already in `references.bib` as `cottrol_diamond1991`) read these as aimed at freedmen. *Andrews v. State* (Tenn. 1871) partly struck the Tennessee law.
- **Florida's 1893 Winchester-rifle licensing law.** In *Watson v. Stone* (Fla. 1941), Justice Buford's concurrence said the law was passed to disarm Black laborers.
- **Robert F. Williams and the Monroe, N.C. NAACP rifle club (1957-1961).**
- **Stockton, California (1989).** The schoolyard shooting that killed five Southeast Asian refugee children produced California's Roberti-Roos AWB (1989), the template for the federal AWB. This complicates the manuscript's Waco-origin account of the AWB (Section 4.2).
- **Cook County (1993, amended 2006) and Connecticut (2013, after Sandy Hook).** These fit the spectacle-to-legislation step (Step 4 → 5). They do not fit Step 1, because no state prohibition created the violence. State this plainly in the AR-15 video.

---

## 3. Crosswalk to *Bruen*

### 3.1 The legal frame in one paragraph

*Bruen* (2022) holds that when the Second Amendment's text covers the conduct, the government must show the regulation is "consistent with this Nation's historical tradition of firearm regulation." Courts compare modern and historical laws by **how** they burden the right and **why**. *Rahimi* (2024) adds that the government needs a principle, and a "historical twin" is unnecessary. No Supreme Court holding excludes racially discriminatory laws from the analogue pool as a categorical rule. Three threads matter for this episode:
- *Bruen* and *McDonald* both recount Reconstruction-era disarmament of freedmen as **violations** of the right. They treat that history as evidence of what the right protects. They do not treat it as a tradition of permissible regulation (tex:L10764-10781 summarizes this).
- In *Kanter v. Barr* (7th Cir. 2019), then-Judge Barrett's dissent catalogued Founding-era laws disarming groups judged dangerous (Catholics, loyalists, enslaved people, Native Americans). She noted such laws would violate other constitutional provisions today. **VERIFY** the pin cite and wording before quoting.
- In the §922(g) litigation after *Rahimi*, courts have split on whether status-based disarmament laws (including racial ones) can support modern bans. *Range* (3d Cir. en banc) and *Jackson* (8th Cir.) are the poles. **VERIFY** current status.

The framework's contribution: many historical "analogues" have a **"why"** rooted in racial or ethnic fear. A challenger can argue that a modern law cannot borrow the "why" of a law whose purpose was to disarm a disfavored group. The defender answers that the modern law borrows only the neutral principle (regulating a class of especially dangerous weapons). This is an **argument** that no court has adopted. Label it that way on camera.

### 3.2 Law-by-law table

"Defenders likely cite" reflects the analogues used in *Bevis v. City of Naperville* (7th Cir. 2023), *Ocean State Tactical* (1st Cir.), *Duncan v. Bonta* (9th Cir. en banc), and the historians' scholarship behind them (Spitzer, Cornell). **Confirm each against the respondents' merits briefs in Cook County and Connecticut before broadcast.** `doctrine.md` already lists these briefs as to-do.

| Historical law | In the manuscript? | Racially targeted? | Bearing on *Bruen* analogue use | Defenders likely cite? |
|---|---|---|---|---|
| Virginia Act X (1639/40), 1705 slave arms ban, 1738 militia exclusion | Yes, tex:L5137-5151 | **Explicitly racial** in text | Status-based. It regulates who may hold arms, so it cannot support a hardware ban. Relevant to §922(g) "dangerous groups" arguments, where Barrett's *Kanter* point applies. | **No** for the AR-15 cases. Possible in amicus briefs on "legislative power to disarm dangerous categories." |
| Antebellum slave codes; free-Black arms bans; *Newsom* (1844) | Generic only, tex:L5096 | **Explicitly racial** | Same as above. *Dred Scott* shows the Court treated arms-bearing as a mark of citizenship. | No |
| *Dred Scott* (1857) | Yes, tex:L5089-5094 | Explicitly racial (judicial) | *Heller*, *McDonald*, and *Bruen* use it as evidence that the right was understood as individual. A pro-challenger exhibit. | No (challengers cite it) |
| Postwar Black Codes (1865-66) | Yes, tex:L10764 | **Explicitly racial** | *McDonald* and *Bruen* treat them as the abuse the Fourteenth Amendment was written to stop. They cannot form a permissible tradition. | No |
| *Cruikshank* (1876) | Yes, tex:L5128-5131; tex:L6038 | Arose from Colfax; outcome left freedmen unprotected | A doctrine case. *McDonald* superseded its incorporation holding. Useful for the history episode, irrelevant as an analogue. | No |
| Antebellum concealed-carry and surety laws | Surety only, tex:L10781 | Facially neutral; *Bruen* recounts evidence of enforcement against Black defendants | *Bruen* already weighed and rejected these as support for carry bans. Carry laws are a weak fit for possession bans. | Possibly, for the "dangerous weapons" principle |
| **Bowie-knife laws (1837 onward: Ga., Ala., Tenn., Miss.)** | **No** | Facially neutral; scholarship ties them to white dueling and fighting culture (Cramer). Several states already barred Black people from all arms under separate codes. Racial enforcement is **contested**. | Most were carry restrictions or taxes. Few banned possession. *Nunn v. State* (Ga. 1846) struck Georgia's sale ban. Challengers argue the "how" differs. | **Yes, heavily** (*Bevis* relied on them) |
| Slungshot, billy, "deadly weapons" laws (mid-late 19th c.) | No | Facially neutral; enforcement data thin | Defenders frame them as bans on weapons tied to criminal use. Challengers note they mostly regulated carry. | **Yes** |
| Tennessee Army-Navy pistol law (1870/71); Arkansas (1881) | No (gap) | Facially neutral; Cottrol & Diamond argue racial purpose. **Contested.** | A "class of weapons" ban, so a closer "how" match. Its racial context gives challengers a strong "why" objection. *Andrews* (1871) partly struck it. | Possibly |
| Florida Winchester-rifle licensing (1893) | No (gap) | Facially neutral; a 1941 Florida Supreme Court concurrence states a racial purpose | A rifle-specific regulation with a documented racial purpose. Strong challenger exhibit if defenders raise it. | Unlikely, but watch for it |
| Sullivan Law (1911) | Yes, tex:L10816-10823 | Facially neutral; anti-Italian and anti-immigrant context and early enforcement are documented (Winkler; Kennett & Anderson). Strength of the targeting claim is **contested**. | *Bruen* struck its may-issue core. 1911 is late evidence under *Bruen*. | Unlikely as a hardware analogue |
| **1920s-30s state machine-gun and semi-auto/capacity laws** (e.g., Mich. 1927, R.I. 1927, D.C. 1932, Ohio 1933, Minn. 1933) | Not by name. The manuscript covers their federal sibling, the NFA, inside the Prohibition Algorithm. | No racial text. Context: Prohibition gang violence, which the framework reads as state-manufactured. | 20th-century evidence gets little weight under *Bruen* when it conflicts with earlier history. Several of these laws were narrowed or repealed within decades. **Framework argument for challengers:** their "why" was a crisis the state's own Prohibition created (tex:L10827-10882). This argument is novel; no court has adopted it. | **Yes, heavily** (Spitzer's data; *Bevis*) |
| **National Firearms Act (1934)** | Yes, tex:L10825-11421 | No racial text. The manuscript reads the targets as Italian and Jewish immigrant communities (tex:L11317); **contested**. | Defenders cite it with *Heller*'s M-16 dicta ("dangerous and unusual"). Challengers stress that it is a registration-and-tax scheme and leaves possession lawful. The Doctrinal Pincer applies (tex:L11500). | **Yes** |
| *United States v. Miller* (1939) | Yes, tex:L11319; tex:L11500 | No | Militia-nexus test cuts toward protecting military-pattern arms. Challengers' tool. | Defenders cite *Heller*'s gloss on it |
| Mulford Act (1967) | Yes, tex:L11423-11443 | Facially neutral; racial purpose **well documented** | A carry law, irrelevant to hardware. Best used as history and to rebut "gun control is race-neutral." | No |
| Gun Control Act (1968) | Yes, tex:L11445-11451 | Facially neutral; racial-motive claim (Sherrill 1973) is **contested** | Modern; little *Bruen* weight. The "sporting purposes" import test sometimes appears in defenders' framing. | Unlikely |
| Hughes Amendment (1986) | Yes, tex:L11453-11459 | No | Modern. Shows Congress treats machine guns as a separate class. Defenders use the machine-gun line to argue AR-15s are near it; challengers use the select-fire distinction to separate them. | Possibly, by analogy |
| Federal AWB (1994-2004) | Yes, tex:L11461-11471 | No racial text | Modern; *Bruen* forbids the means-end balancing that the Koper studies support. Its 2004 sunset cuts against "enduring tradition." | Cited as context; weak as tradition |
| Cook County (1993/2006); Connecticut (2013) | Implicitly (state AWB template, tex:L11471; grandfather clause, tex:L12128-12148) | No racial text. The framework predicts disparate impact via grandfather clauses (tex:L4186-4190); that impact is **unmeasured** (Tier 3). | These are the laws under review. | n/a |
| Statute of Northampton (1328); affray; "dangerous and unusual" common law; gunpowder storage; trap guns | **No** (framework silent) | No | Defenders use these for the principle that legislatures may regulate especially dangerous weapons. *Bruen* already discounted Northampton for carry. | **Yes** |

### 3.3 Three lines for the video

1. "The Supreme Court's own opinions, in *McDonald* and *Bruen*, record that the first organized gun-control campaign after the Civil War was the disarmament of freed slaves." (Documented; tex:L10764-10781.)
2. "The 1920s machine-gun laws now offered as tradition were passed in response to violence that Prohibition created." (Sequence documented; intent is the author's reading.)
3. "*Bruen* asks why a historical law was passed. For a large share of American gun laws, the recorded answer is fear of a particular group." (Argument; say "argument.")

---

## 4. Claims needing verification

### 4.1 Reconstruction, slavery, and the founding

| Claim | MS cite | Source given | Status | Note |
|---|---|---|---|---|
| Act X of 1639/40: "all persons except negroes to be provided with arms" | tex:L5137-5139 | Hening v.1 | DOCUMENTED | Hening 1:226. The brief (`MS_REVISION_axis_arms_BRIEF.md` L46-47) flagged this for verification; the text now cites Hening. Confirm page. |
| 1705 freedom dues include "one well fixed musket or fuzee" for male servants | tex:L5146-5151 | Hening v.3 | DOCUMENTED | Hening 3:451. |
| 1738 militia act excluded "free mulattos, negros and Indians" | tex:L5141-5144 | Hening v.5 | DOCUMENTED | Hening 5:17. |
| First slave patrols, South Carolina 1704 | tex:L4909; tex:L4932 | Hadden (implicit) | DOCUMENTED | Hadden 2001. |
| Modern policing descends from slave patrols + Northern commercial police, merged by the Fugitive Slave Act | tex:L4896-4932 | none in-line | SUPPORTED, CONTESTED | The slave-patrol lineage of Southern policing is documented (Hadden). "Formally merged" in 1850 is the author's interpretation. Police historians dispute a single-origin story. |
| **"well-regulated militias---which, in the Southern operational zone, were explicitly the slave patrols"; the right was granted "specifically to empower" them** | tex:L5041 | **none** | **CONTESTED** | This is Carl T. Bogus's thesis ("The Hidden History of the Second Amendment," 31 U.C. Davis L. Rev. 309 (1998)), later popularized by Thom Hartmann and Carol Anderson (*The Second*, 2021). Paul Finkelman, a historian of slavery and no gun-rights advocate, rejected it (Chicago-Kent L. Rev., 2000). Saul Cornell and Robert Churchill also dispute it. Patrols were drawn from the militia; the claim that Madison drafted the Amendment *to protect patrols* lacks direct evidence. On camera: "Some scholars argue...; most historians reject the claim that this was the Amendment's purpose." The manuscript gives no citation; add Bogus and a critic. |
| *Dred Scott* arms passage | tex:L5092 | 60 U.S. at 416-417 | DOCUMENTED | Quote is accurate. |
| *Cruikshank* date | tex:L6038 says **1875**; bib key `cruikshank1876` | — | **LIKELY WRONG** (L6038) | Decided March 27, 1876 (92 U.S. 542). Argued 1875. Fix to 1876. |
| *Cruikshank* holding | tex:L5128-5131; tex:L6038 | `cruikshank1876` | DOCUMENTED | The Second Amendment restrained only Congress; indictments under the Enforcement Act failed. |
| Freedmen's Bureau Act 1866 guaranteed "the constitutional right to bear arms" | tex:L10767 | *McDonald* | DOCUMENTED | §14 of the 1866 Act. |
| *Loyal Georgian*; St. Augustine lieutenant; "wrested from the hands of lunatics"; surety enforcement against Black defendants | tex:L10775-10781 | *Bruen* | DOCUMENTED | All appear in *Bruen* (and some in *McDonald*). Quote the opinions directly. |
| Hamburg Massacre: cannon from Augusta; five executed by name; "Dead Ring"; 94 indicted, none prosecuted | tex:L10786-10793 | Zinn Ed. Project; LDHI | SUPPORTED, CONTESTED (details) | Core facts are documented. Counts of men indicted vary across accounts (87-94). Confirm against a scholarly account (e.g., Budiansky, *The Bloody Shirt*). |
| Colfax "an estimated 150" killed | tex:L6038 | none | SUPPORTED, CONTESTED | Estimates run from about 62 to 150+. Give the range. |
| Opelousas "200 to 300 killed ... the single deadliest" | tex:L6036 | none | SUPPORTED, CONTESTED | Estimates vary widely; "deadliest" depends on the count used. |
| Ida B. Wells: "A Winchester rifle should have a place of honor in every black home" | tex:L9760 | none | DOCUMENTED | *Southern Horrors* (1892). Add citation. |
| Deacons for Defense (1964) | tex:L9762 | none | DOCUMENTED | Lance Hill, *The Deacons for Defense* (2004). |
| 55% of executed women 1632-1962 were Black | tex:L4938 | none | UNSOURCED | Likely from the Espy file. Find the source. |
| Eq. 1.5 patrol spending ($2.0M/1840, $2.95M/1850, $6.8M/1860) | tex:L2093 | Hadden, Beckert, Baptist | **VERIFY provenance** | Hadden documents patrol law and practice; she does not publish aggregate Southern patrol budgets. Open `Paper/data/eq05_antebellum_cotton.csv` and trace each number to a page. Treat as an estimate until then. |

### 4.2 Prohibition, the NFA, and the federal timeline

| Claim | MS cite | Source given | Status | Note |
|---|---|---|---|---|
| Portuguese firearms superiority enabled the 1440s raids; "Without the gun, the extraction pipeline could not have been initialized" | tex:L10646-10656 | **Thornton 1998** | **CONTESTED; source cuts the other way** | Thornton argues Africans were not militarily inferior and controlled the terms of the trade. Early Portuguese raids relied on surprise, ships, crossbows, and edged weapons more than firearms. Either re-source this claim or soften it. |
| Arms-for-slaves feedback loop; 283,000-394,000 guns/yr | tex:L10697-10712 | Inikori; Whatley 2018 | SUPPORTED, CONTESTED | Inikori's estimate is standard. Whatley (2018) finds a gun-slave cycle. Thornton and Eltis are skeptical of gun-driven causation. Present as "one major school of economic historians." |
| Homicide rose from 4.5-6 to 9.8/100k by 1933 (+78%) | tex:L10969 | BJS; CDC | SUPPORTED, CONTESTED | 1933 peak is documented. Pre-1933 national rates come from an expanding death-registration area and are unreliable (Eckberg 1995). The manuscript's own figure shows the climb starting about 1910, before Volstead (tex:L10995-11011). The early-1930s peak also overlaps the Depression. |
| Chicago: Prohibition raised total homicide 21%, with alcohol-influenced homicides unchanged | tex:L11037 | Asbridge & Weerasinghe 2009 | DOCUMENTED | Peer-reviewed (*Addiction*). Strongest single source for "market violence." |
| Post-repeal city declines (Detroit −66.3%, etc.) | tex:L11327 | `hoplofobia_prohibition`; `newdeal_crime` | **VERIFY** | The hoplofobia PDF is a weak host. Find the underlying study and confirm the figures. |
| Both prohibition eras peak at "9.8 ... to the same decimal place" | tex:L11061 | Vital Statistics; UCR | **CONTESTED (cherry-picked)** | The manuscript's own table gives the drug-war-era peak as **10.2 in 1980** (tex:L8212). 9.8 is the 1991 secondary peak. Drop "same decimal place." |
| Cummings: "when you say, 'we will tax the machine gun' ... you are easily within the law" | tex:L11244 | `cornell_nfa` | DOCUMENTED | 1934 House Ways and Means hearings. Quote from the hearing record. |
| NRA lobbying removed handguns from H.R. 9066 | tex:L11247 | recoil; EBSCO | DOCUMENTED | Standard account. |
| $200 in 1934 ≈ $4,800 in 2026 | tex:L11269 | BLS CPI | DOCUMENTED | Roughly correct. The supporting-material draft says $3,600 (older base year). |
| NFA targeted "Italian-American and Jewish immigrant communities recast as the 'armed underworld'"; NFA "disarmed the working class" | tex:L11317 | none in-line | **CONTESTED** | The documented triggers are gangland violence, bank robbers (Dillinger era), and the Zangara attempt on FDR. Ethnic framing of gangsters existed in the press; a racial or ethnic *purpose* for the NFA is the author's reading. "Disarmed the working class" is interpretive. |
| St. Valentine's Day Massacre "evaporated" public sympathy and drove federalization | tex:L11231 | Poynter; NatGeo | SUPPORTED, CONTESTED | Common account; the causal weight of one event is debated. |
| Enforcement "designed to fail visibly" | tex:L11104; tex:L11127 | Mob Museum | CONTESTED | Underfunding is documented. Design intent is the author's inference. |
| Sullivan Law sponsored "explicitly in response to" Italian and Jewish crime | tex:L10821; tex:L11548 | Winkler 2011 | SUPPORTED, CONTESTED | Anti-Italian context and early prosecutions of Italians are documented. The immediate triggers also included the 1910 shooting of Mayor Gaynor and the 1911 murder of novelist David Graham Phillips. Present both. |
| **Mulford: "Reagan signed the Mulford Act on the steps of the California State Capitol while armed Black Panthers stood in the rotunda"** | tex:L11524 | Winkler 2011 | **LIKELY WRONG** | The Panthers' armed visit to the Capitol was **May 2, 1967**, in protest of the pending bill. Reagan signed it on **July 28, 1967**. Fix. |
| **Mulford introduced "in direct response to Black Panther Party open-carry patrols in Sacramento"** | tex:L11550 | — | **LIKELY WRONG** | The patrols were in **Oakland**. The bill was introduced in April 1967, before the Sacramento protest. Fix. |
| Reagan quote, "no reason why out on the street today a civilian should be carrying a loaded weapon" | tex:L11430 | Winkler 2011 | DOCUMENTED | Said May 2, 1967. Quote verbatim from a contemporaneous source. |
| NRA supported Mulford | tex:L11430 | Winkler 2011 | DOCUMENTED | |
| "Every documented surge in Black gun ownership produces a corresponding surge in gun control legislative activity" | tex:L11526 | NSSF 2020 | **UNSOURCED (as a general law)** | The NSSF source supports only the ownership-surge half. The correlation needs data or should be stated as a hypothesis. |
| GCA 1968 as grief channeled into disarmament | tex:L11445-11451 | `gca1968` | SUPPORTED, CONTESTED | Assassinations and 1967-68 riots both drove it. Sherrill (1973) argued it targeted Black urban residents; others dispute that. |
| Hughes Amendment passed by disputed voice vote | tex:L11455 | Vizzard 2000 | DOCUMENTED | Rep. Rangel presiding, April 10, 1986. |
| **AWB banned list "tracks the inventory ... at Mount Carmel with near-one-to-one fidelity"; "retrospective inventory disarmament"** | tex:L11465 | Treasury 1993 Waco report | **CONTESTED** | Federal AWB bills (Metzenbaum, DeConcini) date to 1989, after Stockton, before Waco. California's Roberti-Roos (1989) set the feature-list template. The overlap with the Davidian inventory is real (common rifles of the era); the causal claim needs evidence from the legislative record. |
| AWB had "no measurable impact on crime" | tex:L11469 | Koper 2004 | SUPPORTED, CONTESTED | Koper found effects too small to measure reliably and noted the ban's short window. State it his way. |
| 24.4 million AR-platform rifles in civilian hands | tex:L11492 | none in-line | SUPPORTED, CONTESTED | NSSF industry estimate (2022). The 2021 National Firearms Survey (English) gives a different count. Cite both and their funders (claims.csv C003). |
| Rifles = 357 of 13,343 murder victims in 2025 (2.7%) | tex:L5199-5201 | `fbi_ehd_2025` | **VERIFY** | Matches claims.csv C004. Confirm against the FBI 2025 Expanded Homicide Table 8. Rifles of all types; AR-15s are not broken out. |
| $0 NFA tax (2025); $4,709 proposed tax (S.Amdt.4159 to H.R.6938, 2026) | tex:L11409; tex:L9695 | `nfataxzero`; `murphy2025nfa` | **VERIFY** | Recent events. |
| *Hobby Distillers Ass'n v. United States* (5th Cir., Apr. 10, 2026) | tex:L11319 fn | `hobby_distillers_2026` | **VERIFY** | |
| 2026 Virginia General Assembly ban on common-use firearms | tex:L10374 | none | **VERIFY / UNSOURCED** | |

### 4.3 The "Framers' Confession" quotes (tex:L12655-12827)

The manuscript treats these as "a *unanimous* Framer consensus" (tex:L12823). Several are spurious or paraphrased. **Do not put any of them on screen without a primary-source check.** My assessment:

| Quote as given | Attributed to | MS line | Status |
|---|---|---|---|
| "Oppressors can tyrannize only when they achieve a standing army, an enslaved press, and a disarmed populace." | Madison | tex:L12664 | **LIKELY SPURIOUS.** No known source in the Madison Papers. |
| "When firearms go, all goes. We need them every hour." | Washington | tex:L12680 | **LIKELY SPURIOUS.** Mount Vernon's library lists it among spurious quotations. |
| "The very atmosphere of firearms anywhere and everywhere restrains evil interference..." | Washington | tex:L12787 | **LIKELY SPURIOUS.** Same Mount Vernon list. |
| "We should not forget that the spark which ignited the American Revolution was caused by the British attempt to confiscate the firearms of the colonists." | Patrick Henry | tex:L12814 | **LIKELY SPURIOUS.** No known source. |
| "Americans have the right and advantage of being armed..." | Madison | tex:L12727 | **PARAPHRASE** of *Federalist* No. 46 ("the advantage of being armed, which the Americans possess over the people of almost every other nation"). Quote No. 46 directly. |
| "The best we can hope for concerning the people at large is that they be properly armed." | Hamilton | tex:L12730 | **PARAPHRASE** of *Federalist* No. 29 ("Little more can reasonably be aimed at with respect to the people at large than to have them properly armed and equipped"). Quote No. 29 directly; its context is militia organization. |
| "A well regulated militia, composed of the body of the people, trained in arms..." | Madison | tex:L12755 | **MISATTRIBUTED.** The wording comes from the Virginia Declaration of Rights (1776, Mason) and the Virginia ratifying convention's proposals. Madison's June 8, 1789 draft reads differently. |
| "To disarm the people is the best and most effective way to enslave them." | Mason | tex:L12672 | **PARAPHRASE** of Mason's June 14, 1788 Virginia ratifying-convention speech, which reports advice given to Parliament. The longer quote at tex:L12802 is genuine (it misnames the body as the "Virginia Constitution Convention"; it was the ratifying convention). |
| "The great object is, that every man be armed ... Every one who is able may have a gun." | Patrick Henry | tex:L12724 | DOCUMENTED (Virginia ratifying convention, June 14, 1788). Context: who pays to arm the militia. |
| "Are we at last brought to such humiliating and debasing degradation..." | Patrick Henry | tex:L12698 | DOCUMENTED (June 5, 1788). |
| "The Constitution shall never be construed to prevent the people ... who are peaceable citizens, from keeping their own arms." | Samuel Adams | tex:L12733 | DOCUMENTED as a proposed amendment (Massachusetts convention, 1788). Adams withdrew it. Say so. |
| "Militias, when properly formed, are in fact the people themselves..."; "To preserve liberty, it is essential that the whole body of the people always possess arms..." | Richard Henry Lee | tex:L12749; tex:L12769 | DOCUMENTED text from *Letters from the Federal Farmer*; **Lee's authorship is disputed** by historians. Say "the Federal Farmer." |
| "Their swords, and every other terrible implement of the soldier, are the birthright of an American" | Tench Coxe | tex:L12752 | DOCUMENTED (*Pennsylvania Gazette*, Feb. 20, 1788). Coxe was not a Constitutional Convention delegate. |
| "...the people are confirmed by the article in their right to keep and bear their private arms." | Tench Coxe | tex:L12690 | DOCUMENTED (1789). |
| "...it is their right and duty to be at all times armed" | Jefferson to Cartwright, 1824 | tex:L12772 | DOCUMENTED. |
| "Laws that forbid the carrying of arms ... disarm only those who are neither inclined nor determined to commit crimes" | Jefferson, Commonplace Book, quoting Beccaria | tex:L12706 | DOCUMENTED; say that Jefferson copied Beccaria. |
| "...arms ... discourage and keep the invader and plunderer in awe..." | Paine | tex:L12790 | DOCUMENTED ("Thoughts on Defensive War," 1775); attribution to Paine is not certain. |
| "To suppose arms in the hands of citizens, to be used at individual discretion, except in private self-defense..." | John Adams | tex:L12714 | DOCUMENTED (*Defence of the Constitutions*). It argues for militia control by law. It cuts partly against the collective "unanimous" framing. |

### 4.4 Modern cases and the empirical notebooks

| Claim | MS cite | Status | Note |
|---|---|---|---|
| Dexter Taylor was "in full compliance with New York state law at the time he built his firearms" | tex:L9708 | **CONTESTED** | New York City required a license to possess any handgun long before Taylor's builds. The prosecution's case rested on unlicensed possession. The judge's "Do not bring the Second Amendment into this courtroom" remark was widely reported; confirm from the transcript. |
| Taylor "sentenced to 10 years in Rikers Island" | tex:L9718 | **LIKELY WRONG** | Sentenced (April 2024) to 10 years in **state prison**. Rikers is a city jail. |
| *Gardner v. Maryland* cert. denied | tex:L9731 | VERIFY | Confirm docket number and date. |
| 2% of counties have 56% of murders; 10% of LA zip codes have 41% of homicides | tex:L9768 | UNSOURCED | The county figure traces to the Crime Prevention Research Center (2014 data). Cite and date it. |
| Philadelphia HOLC overlay "near-perfect" correlation | tex:L9770-9775 | UNSOURCED | The image (`Philadelphia_gun_red.jpeg`) has no stated author or method. Find the origin, or present it as illustrative. |
| Lead-crime elasticity 0.8 | tex:L8295 | SUPPORTED, CONTESTED | Reyes (2007) is peer-reviewed. A 2022 meta-analysis (Higney, Hanley & Moro) finds publication bias and a smaller effect. Present lead as one contributing factor. |
| **Eq. 18.1 "lethal asymmetry ratio" rises from 1.2 to 4.5** | tex:L11563 | **NOT A MEASUREMENT** | In `Paper/scripts/eq65_68_2a_case_law.ipynb` these values are hard-coded per era (`'L_E_proxy': 1.2 ... 4.5`). They are author-assigned ordinal scores. Never show them as data. |
| eq65_68 "Tier 1" | tex:L11594 | Partly | The event list (16 laws, rules, rulings) is primary-source and solid. The notebook counts events; it does not test whether violence preceded each law or whether each law had a racial purpose. The "manufactured violence → fear → disarmament" thesis has **no notebook test**. A dated test (homicide series vs. law dates, with the racial-purpose coding sourced) is the obvious next notebook. |
| eq27 police-killing ratio ≈3:1 Black:White | tex:L4987 | DOCUMENTED | Mapping Police Violence; standard result. Per-capita rates do not adjust for encounter rates; opponents will raise that. |

---

## 5. Episode material: suggested segment order for the multi-hour history episode

Each segment lists the manuscript anchor, the beat, and the verification gate. Segments run in chronological order, with the framework introduced early and the AR-15 case at the end. Suggested running time is about 3.5-4 hours.

**Cold open (5 min).** Hamburg, South Carolina, July 1876: a lawful Black militia on the centennial of independence, ordered to surrender its arms to a former Confederate general. Cannon, the "Dead Ring," five names. Close on: "The first move was always the guns." *Anchor:* tex:L10786-10800. *Gate:* confirm indictment count.

**1. The framework in ten minutes (10 min).** $L_E \gg L_O$ (Eq. 18.1); the semantic-legitimation switch (Eq. 18.2); the Constitutional Dialectic (Eq. 9.3): originalists are right about the ontology of the right, critics are right about the scope of recognition. *Anchor:* tex:L10634-10679; tex:L5043-5057.

**2. How guns built the Atlantic world (20 min).** The arms-for-slaves feedback loop; Inikori's import figures; the "Africans sold themselves" rebuttal. *Anchor:* tex:L10642-10728. *Gate:* re-source the 1440s firearms claim (Thornton cuts the other way); present the gun-slave cycle as one school of thought.

**3. Virginia writes the color line in arms (20 min).** Act X (1639/40), Bacon's Rebellion (1676), the 1705 code (slave arms ban + the freedom-dues musket), the 1738 militia exclusion. Arms as the joint wage of whiteness. *Anchor:* tex:L5119-5179; tex:L3277-3405. *Gate:* Hening page cites.

**4. The patrol (15 min).** South Carolina 1704; every white man deputized; patrol spending scaling with cotton. *Anchor:* tex:L4894-4956; tex:L2084-2112. *Gate:* eq05 data provenance; frame "origin of policing" as contested.

**5. 1791: what the Second Amendment said and who it covered (25 min).** The text; the Framers' genuine statements (Henry, Coxe, Mason, *Federalist* 29 and 46 quoted directly); the racial and gendered "bugs." Then the Bogus debate, presented as a debate: Bogus/Anderson vs. Finkelman/Cornell. *Anchor:* tex:L10730-10740; tex:L12655-12827. *Gate:* drop the spurious quotes in Section 4.3.

**6. Haiti and the American panic (15 min).** The anti-tyranny protocol run by the enslaved; U.S. reaction. *Anchor:* tex:L5063-5071; tex:L11666-11676. *Gap to add:* post-Nat Turner arms laws (1831-32).

**7. Christiana and *Dred Scott* (20 min).** Armed self-defense charged as treason (1851); Taney names the fear: citizens may "keep and carry arms wherever they went" (1857). *Anchor:* tex:L5073-5094.

**8. Reconstruction: the right written for freedmen, and the campaign to take it (35 min).** Black Codes; KKK disarmament raids; the Freedmen's Bureau Act and Civil Rights Act of 1866; the Fourteenth Amendment; the *Loyal Georgian*; the St. Augustine lieutenant; Colfax → *Cruikshank* (1876); Hamburg in full. This is the strongest segment for the thesis and the most heavily sourced. *Anchor:* tex:L10760-10810; tex:L6032-6038. *Gate:* fix *Cruikshank* date; give Colfax casualty range.

**9. Massacre era and armed self-defense (20 min).** Wilmington 1898, Red Summer 1919 (armed Black veterans in D.C.), Elaine, Tulsa; Ida B. Wells's Winchester. The F.E.A.R. score as the analytic lens. *Anchor:* tex:L6040-6090; tex:L9760. *Gaps to add:* Tennessee 1870/71 pistol law; Florida 1893 Winchester law.

**10. The Sullivan Law (15 min).** Discretionary licensing as the first Variable Swap; 111 years to *Bruen*. *Anchor:* tex:L10816-10823. *Gate:* include the Gaynor and Phillips shootings as triggers.

**11. Prohibition to the NFA: the algorithm's first full run (35 min).** The five-step Prohibition Algorithm; Rum Row and the syndicates; Asbridge & Weerasinghe's market-violence finding; St. Valentine's Day; Cummings's "tax the machine gun" testimony; the $200 tax; repeal and the homicide decline; *Miller* (1939). Present the sequence as documented. Present the intent as the author's reading. *Anchor:* tex:L10825-11421. *Gate:* data caveats on pre-1933 homicide; verify city declines.

**12. Deacons, Panthers, Mulford (25 min).** Deacons for Defense (1964); Panther patrols in Oakland; the May 2, 1967 Capitol visit; Reagan signs on July 28 with NRA support. "The Pristine Proof." Add Robert F. Williams. *Anchor:* tex:L9762; tex:L11423-11443; tex:L11517-11528. *Gate:* fix the date and location errors at tex:L11524 and tex:L11550.

**13. 1968 and "the people" (15 min).** The GCA; the felon-in-possession bar; the drug war's felony pipeline narrowing "the people." *Anchor:* tex:L11445-11451; tex:L5181-5189; tex:L8114-8138.

**14. The second run: lead, crack, and the 1994 bill (35 min).** Lead and highways; deindustrialization; crack markets and the handgun supply shock; "superpredators"; the CBC's asymmetric choice (Forman); the AWB as concession; the crime decline. Close on tex:L9779 ("starves a zip code of capital ... uses those homicides to justify..."). *Anchor:* tex:L8206-8300; tex:L9269-9428; tex:L9764-9779. *Gate:* lead-crime as contested; the dual-era 9.8 claim dropped.

**15. The boomerang (20 min).** Ruby Ridge and Waco; the Hughes freeze; the ATF "felony overnight" rules; Taylor and Gardner. "What begins as racialized disarmament returns as generalized disarmament." *Anchor:* tex:L10282-10358; tex:L11530-11594; tex:L9703-9755. *Gate:* the AWB-Waco causal claim is contested (Stockton 1989 came first); fix the Taylor sentencing detail.

**16. *Heller*, *McDonald*, *Bruen*, *Rahimi* (20 min).** The *Heller* police-protection contradiction vs. *DeShaney* and *Castle Rock*; Otis McDonald; *Bruen*'s Reconstruction record; Alito's concurrence vs. Breyer's dissent. *Anchor:* tex:L10742-10810; tex:L12076-12126; tex:L4964-4966.

**17. December 2, 2026: the AR-15 cases through the framework (25 min).** The doctrinal pincer (*Miller* vs. "military-style"); "dangerous AND unusual"; common use; the grandfather clause as $P_{\text{grandfather}}$; which historical analogues the defenders offer and what their "why" was (Section 3.2). *Anchor:* tex:L11497-11506; tex:L12128-12148. *Gate:* briefs and transcript.

**Close (10 min).** The cross-racial solidarity vector: the Oakland gun owner and the rural Massachusetts gun owner facing the same architecture (tex:L11596-11614). The framework "makes no prediction about whether this solidarity will materialize" (tex:L11614). End on the Constitutional Dialectic: expand recognition until it matches the right.

---

## Appendix: other files read for this crosswalk

- `Paper/research/chapter_deep_dives/14-the-enforcement-engine-slave-patrols-the-13th-amendment-and-.md`, `10-the-constitutional-kernel-...md`, `21-the-full-algorithm-...md`, `24-the-contradiction-...md`: NotebookLM summaries. The `.tex` sections they summarize are cited above directly.
- `Paper/MS_REVISION_axis_arms_BRIEF.md`: the brief behind `subsec:arms_joint_wage` (tex:L5119-5219).
- `supporting_material/Prohibition Era Violence and Gangs/`, `Analyzing Late 20th Century Crime Surge/`, `Lead, Highways, and Systemic Harm/`: source drafts later folded into tex:L10825-11421, tex:L8206-9466, and tex:L8280-8852. They add no arms claims beyond the manuscript. The Prohibition draft frames the black market as "inadvertently" created (line 10), a useful check on the manuscript's stronger "manufactured" wording.
- Notebooks: `Paper/scripts/eq05_kernel_optimization.ipynb`, `eq27_police_killings.ipynb`, `eq47_51_lead_crime.ipynb`, `eq65_68_2a_case_law.ipynb`.
