# Chapter 135 → AR-15 case: harvest and port

Prepared 2 December 2026 for the *Viramontes/Khaya v. Cook County* and *Grant v. Higgins* work.
Scope: every argument Emmanuel already made against Massachusetts Chapter 135 (Acts of 2024), sorted
by what carries over to the Supreme Court AR-15 cases. Nothing here was checked on the web. Every
fact claim is listed in section 4 with its status in the repo.

Paths are relative to the repo root `/Users/emmanuel/Documents/Theory/TheOriginalPower/`.
"MS" means `Paper/The_Original_Power.tex`. "Reply" means
`Architecting_the_operation/podcasts/chapter135_rebuttal_reply.md`.

---

## 1. Inventory

### Read in full

| Path | What it holds |
|---|---|
| `Paper/Repeal_Chapter_135.tex` | 74-line ballot guide for a NO vote: Dred Scott, Black Codes, Ida B. Wells, Mulford, Shays, Caetano, Castle Rock, spatial "felony trap", LEO carve-outs, Canjura, cross-racial solidarity. |
| `Paper/chapter135_rebuttal_video/HANDOFF.md` | Production state of the Healey-reel reaction video; the list of facts already verified; the political framing rule ("don't flip this"). |
| `Paper/chapter135_rebuttal_video/script.md` | Superseded v1 monologue (7 lines): Healey's answer, Caetano, Canjura, the First Circuit upholding the ban, Question 9. |
| `Paper/chapter135_rebuttal_video/citations.md` | 37-card public citation deck for all Q9 videos, with stated limits per card. The best single source map. |
| `Paper/chapter135_rebuttal_video/SOURCE_CHECK.md` | Kimi primary-source check (2026-09-25): RAND ratings, NCRC gentrification, G.L. c. 140 § 131M text, the pre-2024 1994 grandfather date. |
| `Paper/chapter135_rebuttal_video/SOURCE_CHECK_2A.md` | MA licensing authority, safe storage (§131L), private transfers (§128A): verified or partly verified. |
| `Paper/chapter135_rebuttal_video/SOURCE_CHECK_2B.md` | Minnesota legislator story (partly unsupported), Boston young-adult migration, RAND ratings. |
| `Paper/chapter135_rebuttal_video/SOURCE_CHECK_3.md` | The feature-list claims: length of pull, grips, muzzle brakes, English 2021 survey, NSSF buyer data, Kopel (1994), *FFL-IL v. Pritzker* complaint. Lists what was **not** found. |
| `Paper/chapter135_rebuttal_video/SOURCE_CHECK_4.md` | Lead and violence literature and Boston lead data. |
| `Paper/chapter135_rebuttal_video/KIMI_PLAN_new_england_gun_laws.md` | Method plan for the 50-state poverty vs gun-law analysis. |
| `Paper/chapter135_rebuttal_video/KIMI_PLAN_redlining_shootings.md` | Method plan for the Boston HOLC overlay; flags synthetic data in the old pipeline. |
| `Paper/chapter135_rebuttal_video/CARD_PROPOSAL_boston_holc.md` | Boston HOLC C/D vs A/B shooting-rate card with its null-after-controls caveat. |
| `Paper/chapter135_rebuttal_video/LINK_CHECK.md`, `PROSE_REVIEW.md` | Link status of the deck; antithesis review of the scripts. |
| `Architecting_the_operation/podcasts/chapter135_rebuttal_reply.md` | **The main published argument** (13 min, 92 turns): reel reaction, poverty and lead, emergency preamble, grandfather clause, Bruen and licensing, features ban, intersectionality. |
| `Architecting_the_operation/podcasts/chapter135_part1.md`, `chapter135_part1_v2.md` | 3-minute cut of the same argument. |
| `Architecting_the_operation/podcasts/q9_louijeune_reply.md` (+ `_draft.md`) | Reply to a city councilor: redlining, poverty r≈0.7, "three new barriers" (date, price, features). |
| `Architecting_the_operation/podcasts/q9_youth_jobs.md` | Youth-jobs budget cuts vs "the number one thing". |
| `Architecting_the_operation/podcasts/q9_bostopia_reply_draft.md` | Reply "from the left" to Bostopia News: natural right, Locke, arms-for-captives, Mason, Lexington, rifles ≈3% of gun murders, Smith & Wesson receipt. |
| `Architecting_the_operation/podcasts/q9_longform_tweet.md` | Long-form post: racism (fee/poll tax), sexism (fit and recoil), ableism (shrouds, grips, stocks as assistive equipment). Contains the least-sourced numbers. |
| `Paper/research/video_transcripts/transcripts/ma_firearm_ban_under_bruen.txt` | Transcript of an explainer video on a third-party brief: "temporal classifications" have no 1791/1868 analogue. Not Emmanuel's words; he adopts the argument in MS 14905–14915. |
| `Paper/research/case_integration_memos/bruen.md` | Bruen test verbatim (slip op. 15–16), "one step too many", Dobbs parallel, "responsible citizens" exclusion. |

### Read in the relevant sections

| Path | What it holds |
|---|---|
| MS 4135–4210 | "The Statutory Terminal Layer": the three-tier compounding model, the ergonomic features, the Mini-14, Black women as the fastest-growing cohort, the grandfather clause as a ψm payment, H.R. 3115's Mini-14 listing. |
| MS 5192–5201 | Rifles of every type: 357 of 13,343 murder victims in 2025. |
| MS 9664–9669 | "The Complexity Tax": date-based classifications, cosmetic features, LEO carve-outs. |
| MS 10730–10760 | Second Amendment as kinetic guarantee; Heller's "select militia" passage; the Heller "police provide security" contradiction against *DeShaney* and *Castle Rock*. |
| MS 10804–10821, 11423–11443, 11517–11550 | Fourteenth Amendment origin, Sullivan Law, Mulford Act as "pristine proof". |
| MS 11461–11515 | Federal AWB, post-Bruen state responses, Caetano, Canjura "time bomb", the **Doctrinal Pincer** (Miller vs AWB rationale; Heller's AND rewritten as OR), the **Marbury Abdication**. |
| MS 12148–12215 | Grandfather clause as temporal proxy; compounding product ∏(1+δk); the Chapter 135 four-stage legislative case study (LEO carve-out, grandfather, emergency preamble). |
| MS 14905–14915 | P_temporal operator and the Bruen-style challenge to the mechanism itself, with the Rahimi caveat. |
| `Paper/data/gun_laws_new_england/RESULTS.md` | 50-state + DC correlations: poverty r=+0.72; Giffords rank r=+0.29, ≈0 after controls. |
| `Paper/research/chapter_deep_dives/23-the-kinetic-guarantee-...md` | NotebookLM digest of the kinetic-guarantee chapter. Used only to locate MS passages; quotes below come from MS itself. |
| `Paper/empirical_validations/eq_11_0{1..4}*.md` | Equation validation stubs for the disarmament timeline and target expansion. |
| `SCOTUS_AR15_Ban_2026/{README.md, research/doctrine.md, analysis/argument_map.md, factcheck/claims.csv, video/shorts/ideas.md}` | The project frame this port feeds. |

Searched, nothing new: `podcast_prompts/` (episode prompts derived from MS), `outreach/`, `counter_signal/`, `voices/` (no gun-control hits).

Not in the repo: the "Constitutional Analysis Brief" MS 12196 quotes for "selective constitutionalism", and the brief behind `ma_firearm_ban_under_bruen.txt`. Find both before quoting either.

---

## 2. His doctrine, in his words

Eleven principles recur across the paper, the manuscript and the scripts.

**D1. The right is pre-existing and kinetic; the Second Amendment is a guarantee of capacity.**
- "The Second Amendment was designed as a dead man's switch---a permanent kinetic guarantee ensuring that the governed retain the physical capacity to terminate" (MS 10732).
- "The right to defend yourself is unalienable. ... It belongs to a person before any government recognizes it." (`q9_bostopia_reply_draft.md:92`)
- He quotes Heller as his thesis: tyrants disarmed a militia "simply by taking away the people's arms, enabling a select militia or standing army to suppress political opponents" (MS 10749), then "Scalia wrote the thesis of this chapter in a single sentence." (MS 10752)

**D2. Gun control is a racial and class instrument; facially neutral proxies replace explicit race.**
- "The history of American gun control is not a debate over public safety; it is a continuously updated ``security patch''" (`Repeal_Chapter_135.tex:27`).
- "Whenever marginalized groups successfully arm themselves, the system rewrites the legal code to disarm them." (`Repeal_Chapter_135.tex:38`)
- Post-1868 laws are "executed through proxy variables ($P_{\text{criminal}}$, $P_{\text{spatial}}$, $P_{\text{grandfather}}$) that never mention race" (MS 10806).

**D3. Feature bans regulate ergonomics, and ergonomics decide who can use the rifle.**
- "State assault weapons statutes ban ``tactical enhancements'' that are, in practice, \textbf{ergonomic adjustments}" (MS 4152).
- "A shroud is a shield around the barrel that keeps you from burning your hand. None of that changes what the bullet does." (Reply:322)
- "Every part on it helps someone outside the shooter the AR was first designed around: the stock for a smaller frame, the grip for control, the shroud for your hand." (Reply:331)
- "Banning the equalizers constitutes the statutory enforcement of a male-frame ergonomic standard" (MS 4161).

**D4. The Mini-14 proves the regulated variable is the feature set; caliber and rate of fire stay the same.**
- "They fire the same round: five-five-six, two-two-three." (Reply:316)
- H.R. 3115 exempts "Ruger Mini-14 (w/o folding or telescoping stock or pistol grip)" while listing the Tactical version as prohibited; "Congressional drafters put it in writing." (MS 4207–4210)

**D5. A date-based grandfather clause sorts citizens, and the sort tracks race and sex.**
- "Picture two identical rifles in two identical car trunks. ... I go home. You face one to ten years in prison." (Reply:268–271)
- "The object does not change. The user's dangerousness does not change. The legal status changes because the acquisition timestamp changes." (MS 14911)
- "By freezing acquisitions at the current distribution, the grandfather clause \textit{locks in the asymmetry produced by four centuries of racialized disarmament}" (MS 12148).
- The clause is a "ψm payment": the existing owner keeps his rifle and the newcomer pays the cost (MS 4187–4190, 12152).

**D6. Heller's test is conjunctive and the common-use floor is already met.**
- "a conjunctive formulation requiring \textit{both} conditions simultaneously" (MS 11502).
- "An AR-15 owned by 24.4 million civilians is dangerous. By any honest application of \textit{Heller}'s own ``common use'' standard, it is too common to be unusual." (MS 11502)
- The First Circuit's "unusually dangerous" phrase "appears nowhere in \textit{Heller}" (MS 11502).

**D7. A ban cannot manufacture the rarity that justifies it.**
- "the state outlaws a weapon, the ban reduces civilian possession, reduced possession makes the weapon statistically uncommon, and the court then cites that uncommonness to uphold the ban. The conclusion is inscribed in the premise." (MS 11504)
- "a weapon cannot be rendered ``unusual'' by a law that itself lacks a founding-era analogue." (MS 11504)

**D8. The military-character rationale contradicts Miller.**
- "A doctrine cannot coherently hold (a) only militia-suitable arms are constitutionally protected (the \textit{Miller} rule) and simultaneously hold (b) the civilian may not possess an arm \textit{because} it is militia-suitable." (MS 11500)
- "When \textit{Miller}'s militia test is useful, the system invokes it; when it threatens to protect the AR-15, the system abandons it." (MS 11500)

**D9. The state disarms the people it has no duty to protect.**
- "The state—which has \textbf{no legal duty to protect} its citizens (\textit{Castle Rock v. Gonzales})—criminalized the very tool she used for self-defense." (`Repeal_Chapter_135.tex:47`)
- Heller's "police forces provide personal security" line "is \textit{legally false by the Court's own precedent}" (MS 10756).

**D10. Gun-law strength does not track gun homicide once poverty is counted; root causes do.**
- "Across all fifty states and D.C., poverty tracks firearm homicide at about point seven. Gun-law strength shows a weak link, about point three, and that link disappears once you account for poverty." (Reply:166)
- "A ban on a piece of plastic on a rifle was never going to touch it." (Reply:202)
- "The AWB ... Post-expiration analysis found no measurable impact on crime rates" (MS 11469).

**D11. Courts apply precedent selectively when arms are at stake.**
- "Every constitutional instrument needed to invalidate the Massachusetts, California, New York, and Connecticut assault-weapons bans is already in the judicial toolbox---placed there by the Supreme Court itself. What is missing is the will to use it." (MS 11511)
- "When voiding the conviction would increase $L_O$ ... Marbury sleeps." (MS 9752)

Two framing rules travel with all of it:
- He argues as a Black gun owner from the left and names the result racism, sexism and ableism in one statute (Reply:343; `q9_bostopia_reply_draft.md:116`). `HANDOFF.md:225–231` says not to soften or reverse that position.
- He separates sourced fact from his own argument and says so on the page (`citations.md:8`; `q9_bostopia_reply_draft.md:15`). The AR-15 work should keep that split.

---

## 3. Port table

Key: **As-is** = usable with only new citations. **Adapt** = the core holds, the framing or facts change. **Drop** = no doctrinal value in the AR-15 case (it may still serve a video aside).

Doctrinal hooks referenced: *Heller* common use and "dangerous and unusual"; *Bruen* text-history test (no means-end balancing); *Rahimi* principles over twins; *Caetano*; the 7th Circuit's *Bevis* line (AR-15s as military arms outside "Arms"), which the Cook County decision below follows; the 2nd Circuit's reasoning in the Connecticut case.

| # | Argument | Where he made it | Mapping to the AR-15 case | Verdict | Reason |
|---|---|---|---|---|---|
| 1 | "Dangerous **and** unusual" is conjunctive; a common arm cannot be unusual | MS 11502 | Direct hit on petitioners' P2 (`argument_map.md`). Heller's text and Alito's *Caetano* concurrence carry it. | **As-is** | Doctrine is national. Swap the First Circuit targets (Worman, Capen) for the 7th Circuit (Bevis, the Cook County panel) and the 2nd Circuit (Connecticut). |
| 2 | A ban manufactures the rarity that justifies it | MS 11504 | Answers the "common use is circular" objection head-on (Easterbrook's *Friedman*/*Bevis* point, `argument_map.md` R3). His version runs the circularity against the State. | **As-is** | Strongest original move in the file. Cook County has banned since 1993, so local rarity is the ban's product; national counts measure the right baseline. |
| 3 | Military-character rationale contradicts *Miller* (the pincer) | MS 11500, 11506 | Maps onto the 7th Circuit's holding that AR-15s are military arms outside "Arms" at Bruen's text step, and onto respondents' R2. | **Adapt** | Respondents will answer with Heller's M-16 dictum ("M-16 rifles and the like" may be banned). The pincer must add the semi-auto vs automatic line and *Staples v. United States* (1994). See Gap G1. |
| 4 | Common use proved by ownership: "24.4 million in civilian hands" | MS 11492, 11502, 11504 | Petitioners' P1. | **Adapt** | No citation in MS. Replace with the English 2021 survey figure (30.2% of owners, ~24.6M, per SOURCE_CHECK_3) or a sourced NSSF count, with funder and method (claims C003, C005). |
| 5 | *Caetano* set a "hundreds of thousands" threshold | MS 11504 | Common-use floor. | **Adapt** | MS attributes the number to the Court's holding. The per curiam held only that arms not existing at the founding are covered; the numbers argument is Alito's concurrence (joined by Thomas). Fix the attribution before use (C006). |
| 6 | *Caetano* facts: an abuse survivor prosecuted for a stun gun | `Repeal_Chapter_135.tex:47`; MS 11483; `script.md:5` | Story for the video; per curiam is binding on "bearable arms" scope. | **As-is** | Accurate and national. Good cold open for a short. |
| 7 | Features regulate fit and control; banned parts are ergonomic | MS 4152–4161; Reply:319–331; `q9_longform_tweet.md:25–47` | Common use "for lawful purposes" and self-defense suitability. Heller itself justified the handgun partly because it is "easier to use for those without the upper-body strength to lift and aim a long gun" (554 U.S. at 629; check wording, the local OCR copy did not surface it). The ergonomic argument is Heller's own reasoning applied to the rifle. | **Adapt** | Re-anchor on Heller's handgun passage and Kopel (1994). Drop the longform tweet's unsourced numbers (C023, C024). SOURCE_CHECK_3 found no source tying pistol grips to limited hand strength: keep that line as argument. |
| 8 | Mini-14: same cartridge, legal; AR-15 banned | Reply:313–316; MS 4163, 4202–4210 | Shows the definition targets configuration. Undercuts the "uniquely lethal" framing respondents use. | **Adapt** | Confirm the Mini-14's status under Cook County's ordinance and Connecticut's 2013 one-feature test (Gap G6). Under Bruen, arbitrariness is not the test, and the point invites "then ban the Mini-14 too". Use it to show the law tracks looks, then hand off to Bruen. |
| 9 | Date-based grandfather clause; no 1791/1868 analogue for date-sorting | Reply:256–274; MS 4175–4190, 12148–12181, 14905–14915; `ma_firearm_ban_under_bruen.txt` | Bruen history step for Connecticut, which (to confirm) let pre-2013 owners register and keep. | **Adapt** | Works only where the law grandfathers. Cook County's ordinance may have required disposal with no grandfathering: confirm (Gap G5). MS 14913 already concedes Rahimi weakens "no twin". Pre-2024 MA already grandfathered at Sept. 13, 1994 (SOURCE_CHECK.md:151–159), so the mechanism is old. Keep as a secondary argument. |
| 10 | *Guinn v. United States* analogy (1915 voting grandfather clause) | Reply:241–253; `q9_louijeune_reply.md:47` | No doctrinal role; Guinn is a Fifteenth Amendment voting case. | **Drop** (doctrine) / keep for video | Strong rhetoric for a Black audience. Label it as analogy on screen, as the deck does. |
| 11 | Racist genealogy of gun control (Dred Scott, Black Codes, Sullivan, Mulford) | `Repeal_Chapter_135.tex:30–38`; MS 10779–10821, 11423–11443 | Bruen's own history section relies on Reconstruction disarmament evidence; McDonald too. Under Bruen, a racially enforced historical law is a weak analogue. | **Adapt** | Aim it at respondents' actual analogues (Bowie knife, slungshot, trap-gun, 1920s–30s machine-gun laws). Research which were enforced against freedmen (Gap G3). Mulford and Sullivan concern carry and handguns, so they stay context. |
| 12 | Disarmament tracks the Black-women buying surge (87%, 58%) | Reply:280–301; MS 4169, 12184–12203 | Common use among "law-abiding citizens" and who the ban burdens. | **Adapt** | Industry retailer impressions for all firearms (C016–C018). The English survey's 34.0% vs 29.6% AR ever-ownership for Black vs White owners is closer to the point; its table page was never rendered (C020). |
| 13 | No duty to protect; Heller's "police provide security" contradiction | `Repeal_Chapter_135.tex:47`; MS 10754–10758 | Self-defense core of the right; answers "call 911" framing from the bench. | **Adapt** | MS 10754 itself notes Scalia was describing what "some think." Present it as the opposing view Heller recited. *Castle Rock* and *DeShaney* are accurate holdings. |
| 14 | *Canjura* (MA SJC 2024) "time bomb" | `Repeal_Chapter_135.tex:59`; MS 11485–11495 | State-court reading of "arms" and mid-century bans. | **Drop** | No weight in SCOTUS. One-line aside at most. |
| 15 | Marbury Abdication: courts refuse to apply their own precedent | MS 11511–11515, 9752 | Pre-grant framing for the years of cert denials (*Friedman* 2015, *Snope* 2025). | **Adapt** | The Court granted cert, so the "Marbury sleeps" frame now sets up the question: will it apply Heller, Caetano and Bruen as written? Use it as the prediction test, labeled as prediction. |
| 16 | Poverty tracks firearm homicide; gun-law strength drops to zero once poverty is controlled (r=+0.72; ≈0 after controls) | Reply:166; `q9_louijeune_reply.md:26–29`; RESULTS.md | Bruen bars means-end balancing, so it has no doctrinal weight. Useful against public-safety framing in the video. | **Adapt** (video only) | Connecticut sits in his own table: grade A, firearm homicide 1.9/100k, the highest in New England with Vermont (Reply:160; C027). Cross-section, crude rates; keep the stated limits. |
| 17 | Rifles of all types are a small share of murders | MS 5196–5201; `q9_bostopia_reply_draft.md:44` | Answers the "dangerous" emphasis and the Connecticut/Cook County public-safety record. | **Adapt** | MS uses 2025 and all murders (2.7%); the Bostopia draft says 2024 and "gun murders" (3%). Pick one year and one denominator (C007, C008, C004). The AR share is not broken out. Add mass-shooting data, which respondents lead with (Gap G7). |
| 18 | 1994 AWB had no measurable effect (Koper) | MS 11469, 11491 | Video context on the template Cook County and Connecticut copied. | **Adapt** | Koper's own conclusion was hedged ("too early" / effects "small at best"). Quote Koper exactly (C009). |
| 19 | AWB hardware matched the Branch Davidian inventory | MS 11465 | None. | **Drop** | Speculative motive claim; distracts from Bruen. |
| 20 | Enforcement-class carve-outs (LEOSA) | `Repeal_Chapter_135.tex:56`; MS 9669, 12192 | If Cook County or Connecticut exempt police and retired police, that concedes the rifle suits civilian-context defense. | **Adapt** | Confirm the exemptions in both laws (Gap G6). |
| 21 | Natural right: Locke §§135, 137; "disarmed themselves, and armed him" | `q9_bostopia_reply_draft.md:19, 95` | Heller: the amendment "codified a pre-existing right". | **As-is** | Locke text was opened in the Founders' Constitution. Pair with Heller's pre-existing-right language. |
| 22 | Mason 1788: "To disarm the people is the best and most effective way to enslave them" | `q9_bostopia_reply_draft.md:19, 101` | Founding-era meaning. | **Adapt** | Elliot's Debates wording reads "most effectual", and Mason was reporting advice from a former Pennsylvania governor. Quote the record exactly (C041). |
| 23 | Madison: "Oppressors can tyrannize only when they achieve a standing army, an enslaved press, and a disarmed populace" | `q9_bostopia_reply_draft.md:19`; MS 12667 | — | **Drop until sourced** | Widely reported as misattributed. Needs a primary source before any use (C042). |
| 24 | Lexington and Concord muskets were "the equivalent of an AR-15" | `q9_bostopia_reply_draft.md:104` | Risky under Bevis. | **Adapt** | Calling the AR-15 the military equivalent of the musket concedes the 7th Circuit's premise. Reframe: the musket was the common arm of the ordinary citizen; the AR-15 is the common rifle of the ordinary citizen. |
| 25 | Three-tier compounding: cultural, economic, statutory disarmament; ∏(1+δk) | MS 4138–4147, 12166–12181 | Second Amendment analysis does not use disparate impact (*Washington v. Davis* is in `markdown_cases/`). | **Drop** (doctrine) / keep for video | Framework argument; label as his framework. |
| 26 | ψm payment / political irony (Democratic law, Black women penalized) | MS 4187–4190, 12152 | — | **Drop** (doctrine) / video | Applies only where a grandfather clause exists. |
| 27 | Emergency preamble, Article 48, Question 9 | Reply:205–235; MS 12196 | — | **Drop** | Massachusetts-only. |
| 28 | License fee as poll tax; Bruen footnote 9 | `q9_louijeune_reply.md:53–56`; `citations.md` §33 | The cases concern a hardware ban. | **Drop** | Only a passing link to Illinois FOID costs, if any. |
| 29 | Sensitive places "felony trap" | `Repeal_Chapter_135.tex:53`; MS 9664 | Not at issue. | **Drop** | — |
| 30 | Redlining, lead, youth jobs, Baltimore, NYC | Reply:106–202; `q9_louijeune_reply.md`; `q9_youth_jobs.md` | Root-cause context only. | **Adapt** (video) / **Drop** (doctrine) | Boston data do not port. Dholakia et al. (2024) covers 202 cities; confirm Chicago is among them before a Cook County line (C029). |
| 31 | Healey never named the law; yes vote funds none of her programs | Reply:22–58; `q9_youth_jobs.md` | — | **Drop** | Massachusetts campaign specific. The pattern (officials defend a ban with programs the ban does not fund) can be re-tested against Cook County and Connecticut officials' statements. |

---

## 4. Empirical claims he made

Rule applied: "present" means the cited source text is in the repo or was opened and quoted in a repo source-check file. "Checkable" means a URL or citation exists but nobody opened it. Nothing below was verified for this file. `verdict` stays UNVERIFIED for every row, per the claims.csv convention; prior repo checks are recorded in `notes`.

Priority for the AR-15 work: rows C005–C022 and C026–C029, C041–C042.

```csv
id,claim,who_said_it,where,primary_source,verdict,notes,used_in
C005,"An estimated 24.4 million AR-15-platform rifles are in civilian hands",Emmanuel Theodore,"MS 11492; 11502; 11504","None cited in MS (NSSF estimate likely)",UNVERIFIED,"No \cite at any of the three lines. Overlaps C003. Replace with a sourced count and state funder and method",
C006,"Caetano held that 'hundreds of thousands' of civilian stun guns met the common-use threshold",Emmanuel Theodore,"MS 11504","Caetano v. Massachusetts, 577 U.S. 411 (2016); local copy Paper/research/markdown_cases/caetano_v_massachusetts_2016.md",UNVERIFIED,"Likely misattributed: the numbers argument appears in Alito's concurrence (local copy line 117 starts it); the per curiam does not hold a threshold. Fix before use",
C007,"Rifles of every type: 357 of 13,343 murder victims in 2025 (2.7%); 623 hands/fists/feet; 1,475 knives",Emmanuel Theodore,"MS 5196-5201","FBI Expanded Homicide Data Table 8, 2021-2025 (bib fbi_ehd_2025, accessed 2026-10-18)",UNVERIFIED,"Present as a bib entry with access date; table not stored in repo. Denominator is all murder victims. Overlaps C004",
C008,"Rifles were 3 percent of the gun murders in the FBI's 2024 count",Emmanuel Theodore,"Architecting_the_operation/podcasts/q9_bostopia_reply_draft.md:44","FBI Expanded Homicide Data (year and table not named)",UNVERIFIED,"Conflicts with C007 on year (2024 vs 2025) and denominator (gun murders vs all murders). Pick one",
C009,"The 1994 federal AWB had no measurable impact on crime during its decade",Emmanuel Theodore,"MS 11469; 11491","Koper, Woods & Roth (2004), DOJ/NIJ report (bib koper2004)",UNVERIFIED,"Checkable. Koper's wording is hedged; quote it exactly. Bib entry lacks URL and publisher",
C010,"AWB banned hardware tracks the Mount Carmel inventory: 136 firearms, 200,000+ rounds, 700+ magazines, AR-15 lower receivers",Emmanuel Theodore,"MS 11465","Treasury 1993 Waco report (bib treasury1993waco)",UNVERIFIED,"Inventory figures checkable; the 'retrospective inventory disarmament' motive is his inference. Recommend drop",
C011,"The MA Attorney General names the Ruger Mini-14 as not covered while the AR-15 is banned by name; both fire 5.56/.223",Emmanuel Theodore,"chapter135_rebuttal_reply.md:313-316; citations.md §17","mass.gov 'Enforcing the Massachusetts Assault Weapons Ban'; Guns.com 2016",UNVERIFIED,"HANDOFF.md lists as verified; no SOURCE_CHECK quote. Re-check status under Cook County and CT definitions",
C012,"H.R. 3115 (2025) exempts 'Ruger Mini-14 (w/o folding or telescoping stock or pistol grip)' and lists the Mini-14 Tactical as prohibited; introduced 2025-04-30 with 185 cosponsors",Emmanuel Theodore,"MS 4202-4210; 12286","H.R. 3115, 119th Congress, Appendix A (bib hr3115_awb_2025)",UNVERIFIED,"Checkable on congress.gov",
C013,"MA bans a semiautomatic centerfire rifle with a detachable feeding device and 2 of 5 features (folding/telescopic stock; thumbhole/pistol grip; forward grip; threaded barrel; heat shroud)",Emmanuel Theodore,"chapter135_rebuttal_reply.md:319; citations.md §18","G.L. c. 140, § 121 as amended by St. 2024, c. 135",UNVERIFIED,"Statute text quoted in citations.md. MA-only; template for comparing Cook County and CT definitions",
C014,"MA § 131M: first offense $1,000-$10,000 fine, 1-10 years, or both; exemption for firearms lawfully possessed on Aug 1, 2024 by an LTC holder, registered and serialized",Emmanuel Theodore,"chapter135_rebuttal_reply.md:259-265","G.L. c. 140, § 131M",UNVERIFIED,"Prior check: VERIFIED against live text, SOURCE_CHECK.md:118-167 (2026-09-25)",
C015,"Pre-2024 MA law already grandfathered assault weapons possessed on Sept 13, 1994",Kimi source check (adopted in Emmanuel's deck),"Paper/chapter135_rebuttal_video/SOURCE_CHECK.md:151-159","Wayback snapshot of G.L. c. 140, § 131M (2024)",UNVERIFIED,"Prior check: quoted verbatim 2026-09-25. Matters for the port: date-based grandfathering predates Chapter 135",
C016,"Gun ownership among Black women grew 87 percent in 2021 (NSSF)",Emmanuel Theodore,"chapter135_rebuttal_reply.md:280; MS 4169; q9_louijeune_reply.md:50","NSSF retailer survey via press (KRON4, NAAGA); bib nssf_black_gun_owners_2021",UNVERIFIED,"Retailer impressions, all firearms, reported by press; the primary NSSF release for this figure was not opened. citations.md §14 states the limit",
C017,"Black gun purchases rose 58 percent in 2020 over 2019",Emmanuel Theodore,"chapter135_rebuttal_reply.md:280; MS 4169","NSSF retailer survey (Jan 25, 2022 release)",UNVERIFIED,"Prior check: NSSF page opened in full, SOURCE_CHECK_3.md:127-140. MS says 'first six months of 2020'; script says the year. Align",
C018,"Of first-time buyers Jan 2019-Apr 2021, 21 percent were Black and 48 percent women",Emmanuel Theodore,"MS 4169","bib nssf_black_gun_owners_2021; nih_covid_guns_2022",UNVERIFIED,"Checkable; identify the NIH-hosted paper and its sample",
C019,"Black share of first-time buyers rose to 24.2 percent by 2024; NSSF-adjusted checks 16.4M (2022), 15.9M (2023), 15.2M (2024)",Emmanuel Theodore,"MS figure caption near 12203","NSSF (no specific release cited)",UNVERIFIED,"No specific source in caption text read",
C020,"English 2021 National Firearms Survey: 30.2% of gun owners (~24.6M) have owned an AR-15-style rifle; 42.2% of owners female; AR ever-ownership 34.0% Black owners vs 29.6% White owners",Emmanuel Theodore (citations.md §28),"citations.md §28; SOURCE_CHECK_3.md:110-125","English (2022), SSRN 4213687; Hanish declaration (Dec 1, 2022)",UNVERIFIED,"Prior check: pp.1-18 of 46 opened; the race table page did not render. Survey was commissioned for litigation; state funder and critique. Overlaps C003",
C021,"Pew 2023: 38% of White, 24% of Black adults own a gun; 56% of Black non-owners could see owning one",Emmanuel Theodore,"citations.md §19","Pew Research Center, 'Key facts about Americans and guns' (2024)",UNVERIFIED,"Checkable; national figures",
C022,"An adjustable stock fits smaller frames (length of pull); a pistol grip improves control; a forward grip steadies; a shroud prevents burns",Emmanuel Theodore,"chapter135_rebuttal_reply.md:322-331; MS 4155-4158","American Hunter (NRA); Pew Pew Tactical; Savage Arms; NRA adaptive program; Kopel (1994)",UNVERIFIED,"Prior check SOURCE_CHECK_3: length of pull VERIFIED; forward grip VERIFIED; pistol grip for limited hand/arm strength NOT FOUND; muzzle brake for smaller shooters NOT FOUND",
C023,"Fixed rifle stocks follow 50th-95th percentile male military anthropometric tables, typically 13.5-14.5 inch length of pull",Emmanuel Theodore,"Architecting_the_operation/podcasts/q9_longform_tweet.md:31","None",UNVERIFIED,"No source in repo. Do not use until sourced",
C024,"Rapid fire drives exterior barrel temperatures above 300 F",Emmanuel Theodore,"q9_longform_tweet.md:43","None",UNVERIFIED,"No source in repo",
C025,"About 60% of Massachusetts firearm homicides occur in four zip codes holding 4% of the population, and those zips match 1938 redlined areas",Emmanuel Theodore,"q9_longform_tweet.md:21","'CDC and state public health data' (unspecified)",UNVERIFIED,"No source in repo; high risk. MA-only; drop",
C026,"Across 50 states + DC, poverty correlates with firearm homicide r=+0.72 [0.56,0.83]; Giffords rank r=+0.29; rank coefficient -0.004 (p=0.89) after poverty and Gini",Emmanuel Theodore,"chapter135_rebuttal_reply.md:166; Paper/data/gun_laws_new_england/RESULTS.md:56-86","CDC NCIPC state data; Giffords scorecard; Census SAIPE; repo analysis.py",UNVERIFIED,"Present and reproducible in repo. Cross-section, crude rates; no causal claim",
C027,"Firearm homicide 2024: NH 0.8/100k (Giffords F); CT 1.9 (A); VT 1.9 (B-)",Emmanuel Theodore,"chapter135_rebuttal_reply.md:160; citations.md §22","CDC NCIPC (data.cdc.gov fpsi-y8tj); Giffords",UNVERIFIED,"Present in repo data folder. Connecticut is a party state: high value for Grant v. Higgins video; small counts in VT/NH",
C028,"RAND: supportive evidence child-access prevention laws reduce youth firearm homicide/self-injury; moderate evidence background checks reduce firearm and total homicides",Emmanuel Theodore,"chapter135_rebuttal_reply.md:169; citations.md §23","RAND Gun Policy in America",UNVERIFIED,"Prior check: VERIFIED SOURCE_CHECK.md:10-55. Also look up RAND's rating for assault-weapon bans (not in repo)",
C029,"Across 202 cities, redlined (D) areas had 5.51x the nonsuicide firearm death rate of A areas (2.07 adjusted)",Emmanuel Theodore,"q9_louijeune_reply.md:14-17; citations.md §29","Dholakia et al., Annals of Internal Medicine 177(5):592-597 (2024)",UNVERIFIED,"Checkable. Confirm Chicago is included before a Cook County line",
C030,"Boston 2019-2025: HOLC C and D areas ~7x the shooting rate of A+B; null after poverty and % Black controls",Emmanuel Theodore,"chapter135_rebuttal_reply.md:151; CARD_PROPOSAL_boston_holc.md","Repo analysis Paper/data/spatial/boston/RESULTS.md",UNVERIFIED,"Present and reproducible. Boston-only; drop for this case",
C031,"Police have no constitutional duty to protect individuals (DeShaney 1989; Castle Rock 2005)",Emmanuel Theodore,"Repeal_Chapter_135.tex:47; MS 10756","DeShaney v. Winnebago County, 489 U.S. 189; Castle Rock v. Gonzales, 545 U.S. 748",UNVERIFIED,"Checkable; holdings are narrower (due process) than the slogan. State the holding precisely",
C032,"Heller's closing paragraph says 'well-trained police forces provide personal security'",Emmanuel Theodore,"MS 10754","Heller, 554 U.S. 570 (2008), closing paragraph",UNVERIFIED,"Scalia attributes the view to 'some'; MS acknowledges this. Quote in context",
C033,"Jaime Caetano was a homeless domestic-abuse survivor prosecuted for carrying a stun gun; SCOTUS vacated unanimously",Emmanuel Theodore,"Repeal_Chapter_135.tex:47; MS 11481-11483","Caetano v. Massachusetts (2016)",UNVERIFIED,"Present in repo (markdown_cases); facts in Alito concurrence",
C034,"Commonwealth v. Canjura (SJC 2024) struck the MA switchblade ban under Bruen",Emmanuel Theodore,"Repeal_Chapter_135.tex:59; MS 11485","Commonwealth v. Canjura, 494 Mass. (2024)",UNVERIFIED,"Bib entry is a stub (author 'Anonymous'). Low priority; drop for this case",
C035,"The First Circuit in Worman v. Healey (2019) and Capen v. Campbell (2025) applied 'dangerous or unusual' and 'unusually dangerous'",Emmanuel Theodore,"MS 11502","Worman v. Healey, 922 F.3d 26 (1st Cir. 2019); Capen v. Campbell ('No. 23-cv-11009')",UNVERIFIED,"No bib entries. The Capen docket number has district-court form; confirm the circuit citation and the exact phrases",
C036,"Dred Scott: citizenship would let Black people 'keep and carry arms wherever they went'",Emmanuel Theodore,"Repeal_Chapter_135.tex:30","Dred Scott v. Sandford, 60 U.S. 393, 417 (1857)",UNVERIFIED,"Case memo present: Paper/research/case_integration_memos/dred_scott.md. Bruen quotes the same passage",
C037,"Ida B. Wells, 1892: 'A Winchester rifle should have a place of honor in every black home...'",Emmanuel Theodore,"Repeal_Chapter_135.tex:33","Wells, Southern Horrors (1892)",UNVERIFIED,"Checkable; confirm exact wording",
C038,"Reagan signed the 1967 Mulford Act, with NRA support, to disarm the Black Panthers",Emmanuel Theodore,"Repeal_Chapter_135.tex:38; MS 11428-11441","Winkler, Gunfight (2011) (bib winkler2011); Cal. Stats. 1967",UNVERIFIED,"Checkable; 'specifically to disarm' rests on legislative context",
C039,"New York's 1911 Sullivan Law targeted Italian and Jewish immigrants",Emmanuel Theodore,"MS 10819-10821; 11548","Winkler (2011)",UNVERIFIED,"Checkable; secondary history",
C040,"NFA 1934 $200 tax equals about $4,800 today",Emmanuel Theodore,"MS chapter 11 (per deep dive 23:119)","BLS CPI",UNVERIFIED,"Compute from CPI; low priority",
C041,"George Mason, Virginia 1788: 'To disarm the people is the best and most effective way to enslave them'",Emmanuel Theodore,"q9_bostopia_reply_draft.md:19,101","Elliot's Debates, vol. 3 (Virginia ratifying convention, June 14, 1788)",UNVERIFIED,"Record wording reportedly 'most effectual'; Mason relays advice given to Parliament by a Pennsylvania governor. Quote the record",
C042,"James Madison: 'Oppressors can tyrannize only when they achieve a standing army, an enslaved press, and a disarmed populace'",Emmanuel Theodore,"q9_bostopia_reply_draft.md:19; MS 12667","None given",UNVERIFIED,"Widely reported as misattributed. Do not use until a primary source is found",
C043,"Locke, Second Treatise §137: men who give a legislator absolute power 'have disarmed themselves, and armed him, to make a prey of them'",Emmanuel Theodore,"q9_bostopia_reply_draft.md:19","Locke (1689), Founders' Constitution transcription",UNVERIFIED,"Notes say the text was opened for that pass",
C044,"European traders imported 283,000-394,000 firearms per year into West Africa in the late 18th century",Emmanuel Theodore,"MS kinetic chapter (per deep dive 23:47)","Inikori (per MS)",UNVERIFIED,"Locate the MS line and Inikori citation before use",
C045,"Martin Luther King Jr. was denied a carry permit in Montgomery in 1956",Emmanuel Theodore,"MS 12184","bib mlk_permit_denied; goa_mlk_harvard",UNVERIFIED,"Checkable; one source is advocacy (GOA)",
C046,"Louisiana 1898 grandfather clause: Black registration 130,344 to ~5,320 in three years",Emmanuel Theodore,"chapter135_rebuttal_reply.md:244-250; citations.md §11","BlackPast; Guinn v. United States (1915)",UNVERIFIED,"Secondary summaries; citations.md states the limit. Video-only",
C047,"Healey invoked the emergency preamble on Oct 2, 2024, the same day petitioners crossed the suspension threshold",Emmanuel Theodore,"MS 12196","Foley Hoag blog; Ballotpedia",UNVERIFIED,"Conflicts with citations.md:97 (signatures filed Oct 9, certified Nov 22). MA-only; fix in MS",
C048,"Massachusetts was among the last jurisdictions where may-issue infrastructure concentrated; Bruen forced shall-issue for the LTC only",Emmanuel Theodore,"MS 12186; chapter135_rebuttal_reply.md:289-298","Boston Bar Journal; G.L. c. 140 § 121",UNVERIFIED,"Prior check SOURCE_CHECK_2A partly verified. MA-only",
```

Massachusetts-only claims not given ids (lead, youth jobs, wealth gap, gentrification, Baltimore, NYC, Smith & Wesson receipt, license cost): each has a card in `citations.md` §§5–8, 16, 20–21, 31–37 and, where checked, a verdict in SOURCE_CHECK_2B/4. None ports.

---

## 5. Gaps: what the AR-15 case needs that the Chapter 135 material lacks

**G1. Heller's M-16 dictum and the semi-auto line.** Respondents will quote Heller: "M-16 rifles and the like" may be banned. His pincer (MS 11500) never engages it. Needed: the dictum's text and context; *Staples v. United States*, 511 U.S. 600 (1994), on AR-15s as semi-automatic and traditionally lawful; the mechanical difference between select-fire and semi-auto.

**G2. The 7th Circuit's "Arms" exclusion.** *Bevis v. Naperville* (2023) and the Cook County panel decision hold military-style arms fall outside "Arms" at Bruen's first step. His material attacks the First Circuit's "dangerous or unusual" rewrite. The Cook County rebuttal must answer the text-step move directly, using Heller's "all instruments that constitute bearable arms" and *Caetano*.

**G3. Respondents' historical analogues.** Nothing in the Chapter 135 material analyzes Bowie-knife laws, slungshot laws, trap-gun laws, gunpowder-storage laws, or the 1927–1934 state machine-gun and semi-auto-capacity laws. Needed: each analogue's year, scope (carry vs possession vs sale), how it was enforced, and which were applied against freedmen. This is where his D2 racial-genealogy argument gains doctrinal force. Also needed: the 1791 vs 1868 vs 20th-century weighting debate after *Rahimi*.

**G4. Common-use metric.** He uses ownership counts only. The bench will ask about use: defensive gun uses with AR-15s, how often defenders fire many rounds, ownership concentration (how many rifles per owner), and whether "lawful purposes" includes target shooting and hunting. Needed: survey sources on both sides and their funders.

**G5. Cook County facts.** Ordinance text (ch. 54, 1993, amended 2006), its feature test, whether it lists the Mini-14, whether it grandfathered existing owners or required disposal, police exemptions, and the mootness question (Illinois' 2023 statewide ban overlapping the ordinance; any county amendment). The grandfather argument (port row 9) depends on this.

**G6. Connecticut facts.** Public Act 13-3 (2013), its one-feature test, the registration-certificate grandfathering and its deadline, the Mini-14's status, police exemptions, and the Second Circuit opinion under review. Pair with his own Connecticut homicide figure (C027).

**G7. Mass shootings.** Respondents' strongest empirical ground. His work covers total homicide shares and root causes. Needed: share of high-fatality mass shootings involving AR-style rifles, with definitions (each dataset counts differently), and the counter-evidence on magazine capacity versus rifle type.

**G8. Magazines.** If either case reaches large-capacity magazine limits, his material has nothing on magazines.

**G9. The Rahimi "principles" step.** His temporal argument (MS 14913) concedes Rahimi but never states the principle respondents will draw (a tradition of banning "especially dangerous" weapon classes once their misuse appears). Needed: the strongest statement of that principle and a direct answer.

**G10. The bench.** Kavanaugh's *Snope v. Brown* statement (2025), Thomas's *Friedman* dissent (2015), Alito's *Caetano* concurrence, and Barrett's and Gorsuch's history-method writings. His "Marbury Abdication" frame (port row 15) becomes a testable prediction once these are logged in `analysis/justice_tracker.md`.

**G11. The United States' position.** The Solicitor General supports the challengers. His left-framed argument meets an unusual alignment: a Republican administration on his side. The video needs a line on that, consistent with his "both parties" capture argument (`q9_bostopia_reply_draft.md:17`).

**G12. Remedy and scope.** Facial vs as-applied challenge, and what a win does to state bans in Massachusetts (his home) through the grandfather date. This is the bridge back to his Chapter 135 audience.
