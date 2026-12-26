<!-- SEG 00 · Cold Open -->
Oral Argument (00:00)
<!-- VISUAL: chat -->
[clip:c00_cold_open_kevlar]

Emmanuel Theodore (00:32)
<!-- VISUAL: bug:BUG-05 -->
[emphasis] Let's stop the tape right there. [pause:800ms] Did you hear what Elizabeth Prelogar just said? Justice Alito asked one plain question. Do ordinary hunting rifles also penetrate Kevlar vests? Prelogar hedged, saying she thinks they potentially can. Then she pivoted straight to magazine size, saying most hunting rifles carry a fixed three- to five-round magazine. <!-- SOURCE: transcript/official_aligned.json#122:22-123:3 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 -->

Emmanuel Theodore (00:51)
<!-- VISUAL: statutes -->
Now let's read the two laws before the Supreme Court. Cook County bans named models and rifles with listed hardware like a telescoping stock, barrel shroud, or muzzle brake. Connecticut bans named centerfire models and centerfire rifles with a detachable magazine and one listed feature like a pistol grip or flash suppressor. Neither law sets a bore-size threshold or a muzzle-energy limit. Cook County sets no centerfire limit either. Both laws ban an AR-fifteen even with a five-round magazine. <!-- SOURCE: research/primary_sources.md#4-the-laws-at-issue --> <!-- SOURCE: research/platform_and_nfa.md#4-how-the-challenged-laws-define-what-they-ban-does-caliber-matter -->

Emmanuel Theodore (01:20)
<!-- VISUAL: title -->
If there's one video I wish got in front of the justices while they deliberate on Khaya versus Cook County, it's this one. We're going to do a code review of everything going on in the argument. I'm aiming for this to be the most detailed review of oral arguments on the internet. I'm Emmanuel Theodore from the Open Source Republic. The case is consolidated with Grant versus Higgins, argued December second, twenty twenty-six.

<!-- SEG 01 · The Codebase Under Review -->
Emmanuel Theodore (02:07)
<!-- VISUAL: holding:2a_text -->
Here is how this review works. Justices, the Constitution is the specification. Your Second Amendment opinions are the codebase that compiles that text into rules for lower courts and legislatures. Ten open bugs fire across this argument. We will play the official audio in order. At each pause, I will trace the exchange back to the bug in your opinions and state both the first step under current precedent and the full fix: parity.

Emmanuel Theodore (02:33)
<!-- VISUAL: holding:2a_text -->
You may ask, why review precedent like production software? Undefined terms become exploits in code and in precedent. For decades, this Court has stepped around machine guns and the anti-tyranny purpose named in Heller leaving gaps Cook County and Connecticut ran through. A person can go to prison for one rifle while an equally lethal rifle sits legal beside it.

Emmanuel Theodore (02:56)
<!-- VISUAL: holding:2a_text -->
Let's start with the specification itself. Congress proposed the Second Amendment in seventeen eighty-nine, and the States ratified it in seventeen ninety-one. Here is the enrolled original verbatim. A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed. In seventeen ninety-one, well regulated meant well trained and in working order. Heller, at page five ninety-seven, says the phrase implies nothing more than proper discipline and training, and it quotes Virginia's seventeen seventy-six declaration: a well-regulated militia, composed of the body of the people, trained to arms. In my reading, that militia is the people themselves, distributed and decentralized, meaning organized and spread across the country, and the operative clause secures the arms it depends on. The holder of the right is the people. The command binds the government. That structure sits on the root of the word power itself. Etymologists trace English power through Old French and Vulgar Latin to Latin posse, to be able, contracted from potis esse, with potis tied to a reconstructed root meaning lord or master. Capacity grew out of mastery. A constitution bounds who holds dominion over whom.

Emmanuel Theodore (00:00)
Justices, the founding generation spoke about arms from both sides of ratification. James Madison, defending the Constitution in Federalist Forty-Six, praised "the advantage of being armed, which the Americans possess over the people of almost every other nation." George Mason opposed ratification. On June fourteenth, seventeen eighty-eight, he reported advice once given to Parliament: "the British Parliament was advised by an artful man, who was governor of Pennsylvania, to disarm the people; that it was the best and most effectual way to enslave them." Patrick Henry, also an opponent, spoke the same day: "The great object is, that every man be armed. Every one who is able may have a gun." In seventeen eighty-nine, the Federalist writer Tench Coxe read Madison's proposed amendment the same way: "the people are confirmed by the next article in their right to keep and bear their private arms."

Emmanuel Theodore (00:09)
<!-- VISUAL: lean:Amendment -->
I wrote the Second Amendment in Lean, a proof assistant that checks logic the way a compiler checks code. In the code, the people, Arms, and infringed each become a name, and no valid law may infringe the right. Lean then proves the first consequence: a law that infringes is void. <!-- SOURCE: formal/Formal/SecondAmendment.lean#L22-L48 --> Let's look at the militia clause. The sentence itself says the militia is necessary. Whether you read it as a reason or a condition, the command comes out the same. A militia-only reading is a weaker, different rule. <!-- SOURCE: formal/Formal/SecondAmendment.lean#L60-L79 --> Lean cannot prove a constitution is wise, and the text leaves infringed undefined. Your opinions, Justices, fill it in. <!-- SOURCE: formal/Formal/SecondAmendment.lean#L11-L13 --> Downstream, our proofs about the right import this sentence. <!-- SOURCE: formal/Formal/SecondAmendment.lean#L7-L9 --> <!-- SOURCE: formal/Formal/ARBanTests.lean#L18 -->

Emmanuel Theodore (00:00)
We aren't the only ones compiling law. In December twenty twenty-six, the legal-tech company Lexifina published all federal law in force, plus the laws of twenty-three states, as Lean code. Their model parsed the Second Amendment three times and got the same rule every time: a right held by the people, which may not be infringed. The militia clause produced no rule of its own. Their checker also hunts for bugs, and Lexifina reports more than two thousand logic errors in federal law alone. Some sit in gun law. The Brady Act's temporary handgun waiting period ran out in nineteen ninety-eight, and section nine twenty-two still states it as a live rule. Washington's twenty twenty-three rifle ban still carries a ninety-day exception for gun dealers that expired that July. Their checker compares laws with each other. This review holds them up to the Constitution.

Emmanuel Theodore (03:43)
<!-- VISUAL: bug:BUG-01 -->
Now let's load the codebase. Miller in nineteen thirty-nine tied protection to ordinary military equipment and militia efficiency. <!-- SOURCE: research/primary_sources.md#31-united-states-v-miller-307-us-174-1939 --> Staples in nineteen ninety-four, written by Justice Thomas, was a statutory case. It described the civilian AR-fifteen as a semiautomatic firing one shot per trigger pull and noted such guns are widely accepted lawful possessions. <!-- SOURCE: research/primary_sources.md#32-staples-v-united-states-511-us-600-1994 -->

Emmanuel Theodore (04:04)
<!-- VISUAL: holding:heller627 -->
Heller in two thousand eight, written by Justice Scalia, struck down D.C.'s home handgun ban and held the right belongs to individuals for self-defense. Four lines drive this case. First, the Amendment extends on its face to all bearable arms, including modern arms. Second, reading Miller, Heller said the right excludes weapons outside typical lawful possession, using short-barreled shotguns as its example. Third, on page six twenty-seven, Heller cited banning dangerous and unusual weapons, then added M-sixteen rifles and the like may be banned. Fourth, on pages six twenty-eight and six twenty-nine, banning an entire class of arms overwhelmingly chosen for self-defense fails, and leaving other guns legal is no answer. <!-- SOURCE: research/primary_sources.md#21-district-of-columbia-v-heller-554-us-570-2008 -->

Emmanuel Theodore (04:43)
<!-- VISUAL: holding:mcdonald750 -->
Four more rulings completed the stack. McDonald in two thousand ten applied the right to the States through the Fourteenth Amendment. <!-- SOURCE: research/primary_sources.md#22-mcdonald-v-city-of-chicago-561-us-742-2010 --> Caetano in twenty sixteen, per curiam with no noted dissent, vacated the Massachusetts ruling upholding a stun-gun ban and sent the case back, reaffirming modern coverage and rejecting a warfare-utility limit. Let's watch one detail: the conjunctive reading of dangerous and unusual and the two-hundred-thousand stun-gun count sit in Justice Alito's two-justice concurrence. <!-- SOURCE: research/primary_sources.md#23-caetano-v-massachusetts-577-us-411-2016-per-curiam -->

Emmanuel Theodore (05:08)
<!-- VISUAL: holding:bruen17 -->
Bruen in twenty twenty-two ended balancing and set two steps. Plain text creates presumptive protection, and the government must prove consistency with historical tradition. Bruen pages twenty-seven through thirty set two metrics, how and why historical laws burdened self-defense, asking for a representative analogue with a more nuanced approach for dramatic technological change. <!-- SOURCE: research/primary_sources.md#24-new-york-state-rifle--pistol-assn-v-bruen-597-us-1-2022 --> Rahimi in twenty twenty-four upheld temporarily disarming a judicially identified physical threat. Roberts wrote the Amendment is never trapped in amber, while modern laws still fail when they burden the right beyond founding practice. <!-- SOURCE: research/primary_sources.md#25-united-states-v-rahimi-602-us-680-2024 -->

Emmanuel Theodore (05:40)
<!-- VISUAL: statutes -->
Now let's check the two statutes exploiting those opinions. Cook County enacted its ban in nineteen ninety-three, added features in two thousand six, and expanded its list in twenty thirteen. <!-- SOURCE: research/primary_sources.md#41-cook-county-illinois-blair-holt-assault-weapons-ban-code-of-ordinances--54-210-to-54-215 --> <!-- SOURCE: factcheck/claims.csv#C002 --> It bans possession, transfer and carry of roughly one hundred twenty-five named rifles. That list includes the AR-fifteen, AK rifles, the Galil, and the Ruger Mini-fourteen with no fixed-stock exception. It also bans any semiautomatic rifle taking a magazine over ten rounds with one listed feature. Those features include a pistol grip with no stock attached, a protruding forward grip, a telescoping stock, a barrel shroud, or a muzzle brake. Cook County sets zero centerfire limit and zero caliber limit for rifles. <!-- SOURCE: factcheck/claims.csv#C062 -->

Emmanuel Theodore (06:19)
<!-- VISUAL: statutes -->
Connecticut enacted its ban in nineteen ninety-three, rewrote it in twenty thirteen after Sandy Hook, and expanded it in twenty twenty-three. Possession is a class D felony carrying a mandatory one-year prison minimum, with a narrow pre-ban carve-out. Connecticut bans named centerfire models plus any semiautomatic centerfire rifle taking a detachable magazine with one of five features. Those include a telescoping stock, forward grip, flash suppressor, grenade launcher, or a pistol grip dropping a finger below the action. <!-- SOURCE: research/primary_sources.md#42-connecticut-conn-gen-stat--53-202a-to-53-202k-1993-law-rewritten-2013-after-sandy-hook-expanded-2023 --> Two statutory differences matter. Connecticut's twenty-thirteen named-rifle list and its feature test cover centerfire rifles only, leaving twenty-two long rifle rimfire ARs outside those two clauses. Connecticut also names only the folding-stock Mini-fourteen five-F, leaving a fixed-stock Mini-fourteen off the named list unless it trips the feature test. Neither law bans every semiautomatic rifle. Both ban named models and listed hardware. <!-- SOURCE: factcheck/claims.csv#C063 --> <!-- SOURCE: factcheck/claims.csv#C069 -->

<!-- SEG 02 · Who Argued, and What Was Asked -->
Emmanuel Theodore (07:12)
<!-- VISUAL: bug:BUG-08 -->
In June twenty twenty-six, the Court consolidated Khaya versus Cook County with Grant versus Higgins. <!-- SOURCE: research/primary_sources.md#case-status-supreme-court-dockets --> Two circuits used two different bugs to reach the same result. In Bevis versus Naperville, the Seventh Circuit ended the case at step one, holding AR-fifteens fall outside Arms entirely. In Grant versus Lamont, the Second Circuit assumed coverage and upheld Connecticut's ban at step two through a broad analogy. <!-- SOURCE: research/primary_sources.md#37-the-decisions-under-review --> <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 -->

Emmanuel Theodore (07:38)
<!-- VISUAL: roster -->
Three lawyers argued on December second, twenty twenty-six. Peter Patterson argued for the challengers, Solicitor General D. John Sauer for the United States, and Elizabeth Prelogar for Cook County and Connecticut. The question asks whether the Second and Fourteenth Amendments protect possessing AR-fifteen platform and similar semiautomatic rifles. <!-- SOURCE: research/primary_sources.md#case-status-supreme-court-dockets --> One note on mootness. Original petitioner Cutberto Viramontes was dismissed in November, leaving Khaya seeking an AK-pattern Galil. Yet mootness, standing, and the Galil came up zero times all morning. <!-- SOURCE: analysis/justice_map.md#mootness-the-galil-and-khayas-standing -->

<!-- SEG 03 · Patterson's Argument -->
Oral Argument (08:09)
<!-- VISUAL: chat -->
[clip:c01_patterson_opening_thomas_order]

Emmanuel Theodore (10:35)
<!-- VISUAL: bug:BUG-09 -->
Patterson opens straight on Heller. Plain text covers all bearable firearms, leaving a narrow exception for arms outside common lawful use. <!-- SOURCE: transcript/official_aligned.json#4:9 --> Justice Thomas asks for the order of the test, and Patterson lays it out. Step one is plain text. Step two puts the historical burden on the government. <!-- SOURCE: research/primary_sources.md#24-new-york-state-rifle--pistol-assn-v-bruen-597-us-1-2022 --> Let's notice the first precedent bug right underneath Patterson's opening. Caetano vacated Massachusetts's judgment without writing the common-use and conjunctive test into a binding majority holding. That analysis sits in Justice Alito's concurrence, joined only by Justice Thomas, so it never bound lower courts as a majority holding. The patch: adopt Justice Alito's Caetano concurrence framework as a holding of the Court. <!-- SOURCE: analysis/precedent_bugs.md#bug-09 --> Next, Thomas asks the sharpest question of the morning.

Oral Argument (11:17)
<!-- VISUAL: chat -->
[clip:c02_thomas_possession_in_home]

Emmanuel Theodore (12:17)
<!-- VISUAL: bug:BUG-05 -->
Let's pin that question to the top of the screen. What is the historical basis for banning mere possession in the home? <!-- SOURCE: transcript/official_aligned.json#6:12-6:22 --> That question targets the Court's unbounded-analogy bug. Bruen and Rahimi ask whether the modern burden compares to founding practice, yet neither opinion spells out a hard rule that a home-possession ban requires a possession-ban match. A public-carry limit imposes a far lighter burden than a felony ban inside your bedroom. <!-- SOURCE: analysis/formal_logic.md#2-the-bruen-test --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> The patch: a possession ban requires possession-ban analogues with at least an equal burden. When Prelogar steps up later, Thomas puts the same home-possession challenge to her, asking for one eighteenth- or nineteenth-century example. First, Sotomayor jumps in on public carry.

Emmanuel Theodore (04:41)
<!-- VISUAL: statutes -->
[emphasis] Let's pause right there. Justice Sotomayor frames the question around lethality, and the bench keeps comparing the AR-fifteen to a handgun. <!-- SOURCE: transcript/official_aligned.json#8:9 --> Let's compare it to another semiautomatic rifle. Connecticut leaves a fixed-stock Ruger Mini-fourteen off its named ban list and names only the folding-stock five-F model, even though the Mini-fourteen fires the same five-five-six and two-two-three cartridge from detachable proprietary Ruger magazines. <!-- SOURCE: https://www.cga.ct.gov/current/pub/chap_943.htm --> <!-- SOURCE: https://www.ruger.com/products/mini14RanchRifle/specSheets/5801.html --> Cook County bans the Mini-fourteen by name with zero fixed-stock exception. <!-- SOURCE: factcheck/claims.csv#C062 --> That brings back the unbounded-analogy bug from Justice Thomas's home-possession question. Justices, here is my respectful question: point to one founding-era or Reconstruction law banning home firearm possession based on shape or external hardware. <!-- SOURCE: research/analogue_table.md --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 -->

Oral Argument (12:55)
<!-- VISUAL: chat -->
[clip:c03_sotomayor_carry_mobs]

Emmanuel Theodore (14:26)
<!-- VISUAL: bug:BUG-05 -->
Let's give Justice Sotomayor fair credit here. She explicitly asked about regulating public carry of an AR-fifteen. Patterson then clarified that this case concerns possession in the home. <!-- SOURCE: transcript/official_aligned.json#8:9-9:5 --> <!-- SOURCE: analysis/fallacies.md#f4--carry-rule-offered-for-a-possession-ban --> We dropped an early draft error note on her question because she tested a carry rule on its own terms. Even so, the exchange exposes that same analogy-burden bug. Public-carry authority fails to support a felony ban on keeping a rifle at home. The patch keeps carry rules in the carry bucket and requires possession-ban history for possession bans. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> Now let's watch Roberts and Kagan hit the biggest undefined function in Heller.

Oral Argument (15:05)
<!-- VISUAL: chat -->
[clip:c04_roberts_common_use_1990]

Emmanuel Theodore (17:23)
<!-- VISUAL: chat -->
Kagan follows right behind Roberts.

Oral Argument (17:25)
<!-- VISUAL: chat -->
[clip:c05_kagan_day_one]

Emmanuel Theodore (19:25)
<!-- VISUAL: bug:BUG-03 -->
[emphasis] Let's stop right there. That exchange is the challengers' costliest unforced error of the morning, sitting right on top of a critical bug in Heller. <!-- SOURCE: analysis/pro2a_audit.md#b1--a-coherent-answer-to-kagans-ownership-count-objection --> <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> Heller called common use without defining its unit, its denominator, or its geographic scope. Do you count rifles, owners, or population share? Nationally or inside the banning county? Roberts asked about a hypothetical nineteen ninety ban, supposing the rifles were outside common use then. Kagan asked whether a brand-new firearm is in common use on day one. Patterson gave four shifting answers, letting the bench paint common use as a race between buyers and lawmakers. <!-- SOURCE: transcript/official_aligned.json#9:20-15:18 -->

Emmanuel Theodore (20:03)
<!-- VISUAL: lean:T3 -->
We checked the circularity problem with our proof too. Let's keep its exact scope in mind. The proof checks mathematically that a conclusion follows from the premises and definitions we give it. It never checks whether an empirical premise is true or whether the Court must adopt a particular reading of precedent. <!-- SOURCE: formal/Formal/ARBanTests.lean#L1-L16 -->

Emmanuel Theodore (20:23)
<!-- VISUAL: lean:T3 -->
Our Lean proof shows that local common-use counting is circular, checked the way a compiler checks code. Given the assumptions that the arm is dangerous and that a local ban drives local lawful possession to zero, measuring common use inside the banning county lets every ban validate itself automatically. Cook County has banned these rifles since nineteen ninety-three. A local headcount measures the ban itself. Our companion proof takes national common use as a premise that one county leaves intact, and under that rule the local ban fails.

Emmanuel Theodore (20:54)
<!-- VISUAL: bug:BUG-03 -->
Here is the patch for the common-use bug, and the clean answer Patterson should have given. The Court could define common use as national lawful possession. It could exclude any rarity produced by the challenged ban. For a brand-new arm on day one with zero adoption history, route the question to Bruen step-two historical analogy. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> Next, Sotomayor raises hunting.

Oral Argument (21:15)
<!-- VISUAL: chat -->
[clip:c06_sotomayor_hunting_underpowered]

Emmanuel Theodore (22:02)
<!-- VISUAL: calibers -->
[emphasis] Let's pause right there. Sotomayor claimed the AR-fifteen pulverizes whatever it hits and destroys the animal. Patterson replied that some states restrict its standard round for big game because it is relatively underpowered compared to traditional hunting rifles. <!-- SOURCE: transcript/official_aligned.json#22:4-22:10 --> In court, the State calls the rifle too lethal for civilians. At the podium, Patterson pointed out that some states restrict its standard round for big game on the ground that it makes a humane kill hard. <!-- SOURCE: analysis/live_notes.md#n1--sotomayor-too-powerful--patterson-underpowered-for-hunting -->

Emmanuel Theodore (22:28)
<!-- VISUAL: calibers -->
Let's look at how state game rules actually work. Ohio specifies straight-walled cartridges from point three-five-seven to point five-one-five for deer under rules verified effective July twenty twenty-six. Michigan ended its southern limited-firearm deer zone in twenty twenty-six, opening the Lower Peninsula to bottleneck cartridges. Meanwhile, wound ballistics from high velocity stays a live empirical fight we revisit when Prelogar takes the podium. <!-- SOURCE: research/platform_and_nfa.md#33-straight-wall-and-minimum-caliber-deer-rules-for-the-350-legend--450-bushmaster-story --> <!-- SOURCE: factcheck/claims.csv#C050 -->

Emmanuel Theodore (23:07)
<!-- VISUAL: calibers -->
The engineering reality goes deeper than caliber. The AR-fifteen is a modular platform. Under federal regulations, the serialized lower receiver is the legal firearm. <!-- SOURCE: research/platform_and_nfa.md#31-the-lower-receiver-is-the-legal-firearm --> By swapping the upper, bolt, and magazine, one lower receiver can run a wide range of cartridges, from twenty-two long rifle and five-five-six to straight-wall deer rounds like three-fifty Legend, and vendor listings even offer pistol-caliber and single-shot uppers. <!-- SOURCE: research/platform_and_nfa.md#32-calibers-on-the-ar-15-lower-by-changing-the-upper-bolt-andor-magazine --> <!-- SOURCE: factcheck/claims.csv#C068 --> I run twenty-two long rifle through nine-millimeter from one backpack kit myself. Eugene Stoner's core gas-system patent issued in nineteen sixty and ran out in the late nineteen seventies, letting many makers build compatible rifles under their own model names while Colt kept the AR-fifteen trademark. <!-- SOURCE: research/platform_and_nfa.md#2-patents-the-trademark-and-the-open-platform -->

Emmanuel Theodore (23:46)
<!-- VISUAL: bug:BUG-10 -->
Formal logic catches the statutory mismatch. A true lethality ban must cover every rifle at least as lethal as the rifles it prohibits. If you assume a legal hunting rifle exceeds a banned five-five-six AR-fifteen in muzzle energy, the statute fails that test. That checks the logic from that premise, while velocity-driven wound ballistics stays an empirical fight we revisit under Prelogar. <!-- SOURCE: formal/Formal/ARBanTests.lean#L80-L90 --> This hits the Court's split-description bug between Staples and Heller. Leaving Staples unreconciled with Heller let states treat a modular platform as a single ballistic weapon while Cook County wrote no caliber limit for rifles and Connecticut set only a centerfire line with no energy limit. The patch: cite Staples in describing the arm and test what the statute actually bans. <!-- SOURCE: analysis/precedent_bugs.md#bug-10 --> Next, Sotomayor raises Heller's M-sixteen line.

Oral Argument (24:34)
<!-- VISUAL: chat -->
[clip:c07_sotomayor_m16_heller]

Emmanuel Theodore (26:20)
<!-- VISUAL: bug:BUG-01 -->
Here, we should concede the military lineage openly. As Staples itself noted, the AR-fifteen is the civilian semiautomatic version of the military's selective-fire M-sixteen. Standard firearms histories trace the name to ArmaLite, a Fairchild division — Fairchild held Eugene Stoner's gas-system patent — which scaled down its AR-ten into a select-fire rifle in the late nineteen fifties. According to those histories, Colt acquired the rights around nineteen fifty-nine, the Air Force and Army adopted the M-sixteen in the early nineteen sixties, and Colt introduced the civilian semiautomatic Sporter around nineteen sixty-three to sixty-four.

Emmanuel Theodore (26:46)
<!-- VISUAL: bug:BUG-01 -->
That exchange lands dead center on the Court's military-use bug. Miller tied the short-barreled shotgun claim to militia efficiency and ordinary military equipment, rejecting it because that evidence was missing. On pages six twenty-seven and six twenty-eight, Heller remarked in dicta that weapons most useful in military service — M-sixteen rifles and the like — may be banned. The code returns true and false for the same input and never says what "and the like" covers. Combine Miller's militia rule with the Seventh Circuit's exclusion of military-useful arms in Bevis, and the protected set shrinks close to empty — an arm has to serve a militia while lacking military usefulness. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/formal_logic.md#rewrite-r3--military-use-exclusion-o-bevis-7th-cir-the-decision-under-review -->

Emmanuel Theodore (27:18)
<!-- VISUAL: holding:staples603 -->
The first step is already written in your own reports. The Court could name the line Heller left unstated: select-fire capability, the federal machine-gun line. In Staples, Justice Thomas drew that boundary cleanly: the civilian AR-fifteen fires one shot per trigger pull, while the M-sixteen is selective fire. <!-- SOURCE: research/primary_sources.md#32-staples-v-united-states-511-us-600-1994 --> <!-- SOURCE: factcheck/claims.csv#C067 --> In Snope, Justice Kavanaugh wrote that semiautomatic rifles and handguns are distinct from automatic firearms like the M-sixteen. <!-- SOURCE: research/primary_sources.md#35-snope-v-brown-605-us-982-2025-kavanaugh-j-statement-respecting-denial-of-certiorari-thomas-j-dissenting --> Promote that statement into a holding and cite Staples. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-10 -->

Emmanuel Theodore (17:32)
<!-- VISUAL: bug:BUG-01 -->
That select-fire patch is step one. My position is parity, covering the arms a soldier carries, machine guns included. No Supreme Court holding protects machine guns, and Heller called a reading of Miller that might protect them startling. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.624 --> In Heller, this Court wrote that, quote, when the able-bodied men of a nation are trained in arms and organized, they are better able to resist tyranny. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.598 --> Since two thousand eight, no majority opinion has built a test on that sentence. In McDonald, tyranny appears only in dissents from Justices Stevens and Breyer. <!-- SOURCE: research/opinions/mcdonald_561us742.pdf#p.888,890,919,932 --> In Rahimi, it appears only in a Kavanaugh footnote on British rule. <!-- SOURCE: research/opinions/rahimi_602us680.pdf#p.722 --> In Caetano, Bruen, and Snope, it never appears. <!-- SOURCE: research/opinions/caetano_577us411.pdf --> <!-- SOURCE: research/opinions/bruen_597us1.pdf --> <!-- SOURCE: research/opinions/snope_605us_orders.pdf --> Heller admitted the mismatch: an effective militia today, quote, would require sophisticated arms that are highly unusual in society at large, and this, quote, cannot change our interpretation of the right. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.627-628 --> Congress taxed machine guns in nineteen thirty-four and froze new civilian ones in nineteen eighty-six. <!-- SOURCE: research/platform_and_nfa.md#5-machine-guns-under-federal-law --> Law made them rare, then rarity justified bans. Rifle bans run that loop. Step one still counts: protecting the AR-fifteen makes the next case easier to win. Now hear Justice Alito on civilian versions of military rifles. <!-- SOURCE: transcript/official_aligned.json#24:19-26:7 -->

Oral Argument (27:52)
<!-- VISUAL: chat -->
[clip:c08_alito_garand_m14]

Emmanuel Theodore (28:58)
<!-- VISUAL: bug:BUG-01 -->
That is the same military-use clash from Sotomayor's M-sixteen clip, pulled from the opposite side. As Patterson told Justice Alito, the Civilian Marksmanship Program sold surplus military semiautomatic M-one Garands to civilians, alongside civilian M-fourteen variants. <!-- SOURCE: transcript/official_aligned.json#24:19-26:7 --> That undercuts the military-ancestry exploit cleanly. No Supreme Court holding strips a semiautomatic rifle of Second Amendment protection based on military lineage alone. Even at step one, drawing the line at select-fire capability keeps civilian semiautomatics on the protected side. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 -->

Emmanuel Theodore (20:27)
<!-- VISUAL: bug:BUG-03 -->
Justice Sotomayor, let's look at who these rifles help. In my view, an adjustable stock fits a smaller frame, and a pistol grip on a braced rifle helps a shooter with limited hand strength, an injury, or a disability hold the muzzle steady. <!-- SOURCE: research/ch135_port.md#2-his-doctrine-in-his-words --> At the range, I have taken many first-time shooters out, many of them women, including people who backed AR-fifteen bans beforehand. After firing both a handgun and an AR-fifteen, they picked the rifle because a lightweight, adjustable rifle is easier to control and aim. Heller rejected locking rights to eighteenth-century tools, citing Reno versus ACLU on the internet. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.582 --> <!-- SOURCE: https://tile.loc.gov/storage-services/service/ll/usrep/usrep521/usrep521844/usrep521844.pdf --> In my reading, Second Amendment protection travels with modern ergonomics too. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

Oral Argument (29:26)
<!-- VISUAL: chat -->
[clip:c09_sotomayor_not_hunting_not_sd]

Emmanuel Theodore (31:15)
<!-- VISUAL: bug:BUG-03 -->
We keep running into the common-use bug from Roberts and Kagan's day-one exchange. There, the missing unit was timing. Here, Sotomayor shifts it to firing frequency, arguing the rifle falls outside self-defense because people shoot it rarely. Her best reply is that use implies active firing. Seat belts, fire extinguishers, and the Court marshals' sidearms protect people daily without firing a shot. Some tyranny is already here. The Declaration of Independence sets a further threshold in these words: "when a long train of abuses and usurpations, pursuing invariably the same Object evinces a design to reduce them under absolute Despotism, it is their right, it is their duty, to throw off such Government." If these rifles are rarely fired in defense, that's good news. It means the country is still short of that threshold. The error is conflating lawful use with defensive shootings, and Justice Sotomayor has already said these rifles are used for "target practice, which is what many of these types of rifles are being used for." Training and practice at the range are lawful use, and simply owning a rifle protects. Heller protected handguns based on typical lawful possession, without ever asking for a shooting count.

Emmanuel Theodore (00:00)
Justices, the rifle guarding your building is an F N SCAR. It runs on a short-stroke gas piston. A standard AR-fifteen sends the gas back into the bolt carrier, a design called direct impingement. Piston uppers for the AR-fifteen are sold off the shelf. Brownells sells the BRN-one-eighty, a short-stroke piston upper based on the AR-one-eighty, the semi-automatic version of the nineteen-sixties AR-eighteen. It drops onto any standard mil-spec AR-fifteen lower. Palmetto State Armory sells the Jackal, a long-stroke piston upper for a mil-spec lower with its own buffer kit. Cook County's ordinance treats all of these rifles the same way. It counts the stock, the barrel shroud, the muzzle brake, the forward grip and the magazine capacity. The gas system appears nowhere in its list.

Emmanuel Theodore (31:47)
<!-- VISUAL: lean:F3 -->
Logic separates the two ideas cleanly: commonly owning a firearm for lawful purposes carries no requirement of frequent defensive firing. Patterson told the Court that eighty to ninety percent of owners cite self-defense, though he was cut off before naming his survey source. <!-- SOURCE: formal/Formal/Fallacies.lean#L61-L84 --> <!-- SOURCE: factcheck/claims.csv#C051 --> The patch is straightforward. The Court could define common use by national lawful possession and state that defensive-firing frequency is irrelevant. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> Now let's listen to Sotomayor's next exchange right after it.

Emmanuel Theodore (00:00)
The cheapest AR-fifteen I have seen, about five hundred dollars, blocks some who want one. The banning states hold a third of the population. Illinois requires a statewide FOID card from the state police before any purchase. Connecticut requires a statewide long-gun eligibility certificate. Cook County bans these rifles outright on top of the state rules. State-run background checks, paperwork, waiting, and the chance of denial add steps. Every step loses people. As a developer, I know friction can steer users. Apps measure where they drop off. Some companies keep subscribers: easy start, with cancel buried several taps deep. Harry Brignull calls that a roach motel. Richard Thaler and Cass Sunstein call it sludge. That friction cuts ownership, and the low ownership is portrayed as a choice. That is the common-use trap. You ban the rifle and common use falls. Then you cite that fall to keep the ban.

Emmanuel Theodore (22:53)
<!-- VISUAL: bug:BUG-03 -->
Justice Sotomayor calls this a minority. Let's ask who actually commits the crimes. <!-- SOURCE: transcript/official_aligned.json#30:24 --> In his twenty twenty-five Snope statement, Justice Kavanaugh noted an estimated twenty to thirty million AR-fifteens in American hands. <!-- SOURCE: research/opinions/snope_605us_orders.pdf#p.982 --> Counsel cited roughly four hundred twenty annual murders with rifles of any type, and FBI tables group all rifles together with no AR-fifteen breakout. <!-- SOURCE: transcript/official_aligned.json#44:7 --> <!-- SOURCE: factcheck/claims.csv#C004 --> A vanishingly small criminal minority commits those homicides, while the overwhelming majority of owners stay peaceful. A categorical ban strips a lawful tool from millions of peaceful citizens and every future owner. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

Emmanuel Theodore (22:53)
<!-- VISUAL: bug:BUG-03 -->
Both lawyers dropped the ball on the denominator right here. Justice Sotomayor divided eighteen million owners by two hundred seventy-seven million Americans to call the group a small percentage, and Patterson answered on that same share-of-population footing. <!-- SOURCE: transcript/official_aligned.json#30:14 --> <!-- SOURCE: transcript/official_aligned.json#30:19 --> Heller asks whether an arm is in common use for lawful purposes, meaning typically possessed by law-abiding citizens for lawful purposes. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.624-625 --> That inquiry already assumes the rifle is owned and compares lawful owners and users against unlawful users. Let's check the arithmetic once on the homicide figures just cited. Dividing roughly four hundred twenty annual murders with any rifle by the low end of twenty million rifles, even counting every rifle homicide as an AR-fifteen, comes out to about two thousandths of one percent. <!-- SOURCE: research/opinions/snope_605us_orders.pdf#p.982 --> <!-- SOURCE: transcript/official_aligned.json#44:7 --> <!-- SOURCE: factcheck/claims.csv#C004 --> Subtract that tiny fraction from one hundred percent, and more than ninety-nine point nine nine percent stay on the lawful side. Cutting the pool in half to ten million owners for multi-rifle households still leaves more than ninety-nine point nine nine percent lawful on the homicide count. I'd ask the Court to measure lawful use against unlawful use inside the pool of owners.

Emmanuel Theodore (23:13)
<!-- VISUAL: ruling:heller627 -->
Listen to the switch. Justice Sotomayor says a legislature can take out, quote, an unusual and dangerous, or dangerous weapon. <!-- SOURCE: transcript/official_aligned.json#31:8 --> She starts with both words, then switches to dangerous alone. Heller's words are dangerous and unusual. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.627 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> Every firearm is dangerous, so a test of dangerous alone reaches every firearm, including the handguns Heller protects.

Oral Argument (32:13)
<!-- VISUAL: chat -->
[clip:c10_sotomayor_minority_trumping]

Emmanuel Theodore (33:12)
<!-- VISUAL: bug:BUG-03 -->
[emphasis] Let's stop right on that sentence: Then it's the minority basically trumping the right of people to protect themselves. <!-- SOURCE: transcript/official_aligned.json#30:24 --> That exploit runs straight through the missing denominator in Heller's common-use test. Sotomayor compares eighteen million owners to two hundred seventy-seven million people and treats a constitutional right like a popular vote. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> <!-- SOURCE: analysis/fallacies.md#f12-strengthened-emmanuel-2-dec -->

Emmanuel Theodore (33:32)
<!-- VISUAL: lean:F12 -->
Let's look at a couple of readings of her sentence. On the majoritarian reading, every individual right in the Bill of Rights exists to stop a majority from voting away a minority's protected liberty. Under a majority-ownership denominator, fewer than a third of American adults own any gun, so the entire Second Amendment vanishes. As a matter of logic, majority opposition never negates a constitutional protection. <!-- SOURCE: formal/Formal/FallaciesSweep.lean#L95-L101 -->

Emmanuel Theodore (33:57)
<!-- VISUAL: lean:F12 -->
Now let's read her literal words: the right of people to protect themselves. Under Heller and McDonald, individual self-defense is the central component of the Second Amendment right held by law-abiding citizens. Meanwhile, DeShaney versus Winnebago County holds the state owes no general constitutional duty to protect individuals from private violence outside custody. Town of Castle Rock versus Gonzales holds citizens have no due-process property interest in police enforcement of a restraining order. <!-- SOURCE: factcheck/claims.csv#C052 --> <!-- SOURCE: analysis/pro2a_audit.md#b5--the-individual-self-defense-right-and-the-state-protection-distinction --> The banning side holds a legislative safety interest. The only constitutional right to self-protection on the board is the Second Amendment right the ban removes. On the literal reading, the quote invokes self-protection to strip self-protection. From those doctrinal premises, the contradiction follows directly. Patterson missed a huge chance by never naming DeShaney or Castle Rock. <!-- SOURCE: formal/Formal/Fallacies.lean#L108-L147 --> The patch fixes Heller's denominator: count lawful national ownership without requiring a majority of all adults. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> Next, Kagan presses Patterson on day-one machine guns and empirical evidence.

Emmanuel Theodore (25:17)
<!-- VISUAL: bug:BUG-05 -->
Let's hold onto Justice Kagan's word: feature. She asks why one mechanical feature draws a constitutional line. <!-- SOURCE: transcript/official_aligned.json#34:5 --> Let's apply that question to both laws here, just as we saw with the Mini-fourteen. Neither statute sets a caliber limit or a muzzle-energy threshold. <!-- SOURCE: research/platform_and_nfa.md#4-how-the-challenged-laws-define-what-they-ban-does-caliber-matter --> Both turn on external hardware: telescoping stocks, pistol grips, protruding forward grips, and barrel shrouds. <!-- SOURCE: research/primary_sources.md#4-the-laws-at-issue --> Those parts keep a rifle steady on a smaller shoulder and shield the support hand from barrel heat. <!-- SOURCE: research/ch135_port.md#2-his-doctrine-in-his-words --> Stripping them leaves the cartridge untouched and reduces accuracy in an emergency. In my view, that hits women and people with disabilities hardest and raises bystander risk. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 -->

Emmanuel Theodore (00:00)
<!-- VISUAL: armory strip-down on ar15_cad.glb: stock, pistol grip, forward grip, shroud lift off one by one as named; then fin grip + fixed stock; "1 piece of plastic → class D felony, 1 year mandatory" badge citing § 53-202c -->
Let's strip those parts off the rifle, one at a time. The telescoping stock comes off, then the pistol grip, the forward grip, and the barrel shroud. What is left fires the same cartridge at the same speed, and in Connecticut that stripped rifle is legal to own. The parts we removed are the ones that help you hold it steady and keep your hand off a hot barrel. Put one of them back on, one piece of plastic, and Connecticut calls it a class D felony, with one year in prison that the judge cannot suspend, and up to five years. Nobody was harmed to earn that sentence. The people firing guns on our streets never meet this rule, because reaching them means solving root causes.

Emmanuel Theodore (25:17)
Let's build the Massachusetts version. State law gives a rifle with a detachable magazine one feature from its list. I'll keep the pistol grip. So the sliding stock, the threaded barrel, and the barrel shroud all have to go. The statute itself says that shroud is designed to shield the bearer's hand from heat. Take it off, and my hand sits next to a bare barrel. The same law bans the AR-fifteen by name, plus copies made with the ability to accept a detachable magazine. So people build the rifle from parts, and they lock the magazine in as they build it. That rifle never had a detachable magazine, on any day of its life. The magazine comes out only when you open the rifle. Even then, the statute never defines the word detachable, so nobody can promise you that rifle is legal. And if a round jams, I have to open the rifle to get the magazine out. Every one of those changes makes the rifle hotter to hold and harder to make safe. Everyone standing next to me shares that risk.

Oral Argument (34:59)
<!-- VISUAL: chat -->
[clip:c11_kagan_ar15_vs_mg_day_one]

Emmanuel Theodore (37:12)
<!-- VISUAL: chat -->
Now hear Kagan's follow-up on empirical evidence.

Emmanuel Theodore (27:58)
<!-- VISUAL: bug:BUG-05 -->
Justice Kagan is asking about evidence, so look at Connecticut's own. The gun-control group Giffords gives Connecticut an A and New Hampshire an F. In twenty twenty-four, New Hampshire had point eight gun homicides for every hundred thousand people. Connecticut had one point nine. Across the states, gun homicide follows poverty closely. The weak link to strict gun laws disappears once you count poverty and inequality. That's a correlation, and RAND does find that some specific laws help, like background checks. Federal law already requires licensed dealers to run them. In my opinion, three-D printed firearms will wear that tool down over time. <!-- SOURCE: https://www.law.cornell.edu/uscode/text/18/922 (t)(1) --> Either way, Bruen tells you to decide this case on text and history. <!-- SOURCE: transcript/official_aligned.json#37:5 --> <!-- SOURCE: research/opinions/bruen_597us1.pdf#p.17 --> <!-- SOURCE: ../Paper/data/gun_laws_new_england/RESULTS.md --> <!-- SOURCE: ../Paper/chapter135_rebuttal_video/SOURCE_CHECK.md#claim-a--rand-gun-policy-in-america-card-26 -->

Oral Argument (37:15)
<!-- VISUAL: chat -->
[clip:c12_kagan_empirical_evidence]

Emmanuel Theodore (38:53)
<!-- VISUAL: bug:BUG-03 -->
Kagan caught the challengers in two real errors, both exposed because the Court left common use and military use undefined. <!-- SOURCE: analysis/pro2a_audit.md#a-logical-fallacies-and-invalid-inferences --> First, claiming day-one common use purely from membership in the broad class of semiautomatic rifles fails as a matter of logic. Class popularity never transfers automatically to a brand-new member without a justified rule. <!-- SOURCE: formal/Formal/Pro2AAudit.lean#L7-L15 --> Second, calling Staples's semiautomatic distinction the exhaustive constitutional line overstates a statutory mens rea decision. Then Kagan asked whether the state cannot act, no matter what empirical evidence exists. Patterson answered yes, so long as the rifles stay widely owned and legal. <!-- SOURCE: transcript/official_aligned.json#37:5 --> <!-- SOURCE: transcript/official_aligned.json#37:20 --> I'd go further. Yes, even then, the state cannot ban them. In my view, the record also shows that the state wields the most violence of all. Violence on that scale is systemic, and a ban leaves people to face it disarmed. <!-- SOURCE: formal/Formal/StateViolence.lean --> The state can still prosecute the people who commit the crimes. <!-- SOURCE: formal/Formal/Pro2AAudit.lean#L43-L48 -->

Emmanuel Theodore (39:34)
<!-- VISUAL: lean:T7 -->
Justice Kagan's machine-gun comparison brings back both the military-use clash from Sotomayor's M-sixteen clip and the common-use gap from Roberts and Kagan's day-one questions. Here she adds convertibility, and our proof shows convertibility proves too much. This is strictly a legal point. Under federal law, converting a semiautomatic firearm or possessing a conversion part is already a felony. Staples involved a modified AR-fifteen and noted the parties' assumption that virtually all semiautomatic rifles and handguns can be converted, while press summaries of ATF reports highlight rising recoveries of pistol conversion switches. <!-- SOURCE: research/platform_and_nfa.md#8-glock-switches-and-handgun-conversions --> <!-- SOURCE: factcheck/claims.csv#C060 --> Given the premises that handguns can be converted and that Heller protects handguns, making convertibility a ban trigger lets states ban Heller-protected handguns too, contradicting Heller. <!-- SOURCE: formal/Formal/ARBanTests.lean#L92-L105 --> As a first step, we should draw the military-use line at select-fire function and keep felony conversion laws intact. Genuinely new day-one arms then route to Bruen step-two history. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> Next, Justice Gorsuch asks about a lineage approach to the day-one problem.

Emmanuel Theodore (31:07)
<!-- VISUAL: bug:BUG-01 -->
Justice Gorsuch just floated that a court might say a machine gun fails the common-use test the day it reaches the market: very useful for militia purposes, but not for self-defense. <!-- SOURCE: transcript/official_aligned.json#41:10 --> Let's look at the rifle the Court keeps naming in these cases: the M-sixteen. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.627 --> In Staples, this Court itself described the M-sixteen as a selective-fire rifle whose selector switch lets the operator choose semiautomatic or automatic fire. <!-- SOURCE: research/opinions/staples_511us600.pdf#p.603 --> The selector also has a safe setting. Leave the switch on semiautomatic, and the M-sixteen operates as a semiautomatic rifle, firing one aimed shot per trigger pull. Every reason a semiautomatic rifle serves self-defense applies directly to an M-sixteen set on semiautomatic, alongside its militia role. The Court could test that day-one exclusion against the rifle's actual firing modes, because an M-sixteen meets both halves of Justice Gorsuch's own standard.

Oral Argument (40:39)
<!-- VISUAL: chat -->
[clip:c13_gorsuch_linear_descendant]

Emmanuel Theodore (42:52)
<!-- VISUAL: bug:BUG-09 -->
Gorsuch is testing a possible fix for the common-use bug from the bench. He asks Patterson whether a modern arm should be judged as a linear descendant of arms recognized in common use for self-defense and militia purposes. <!-- SOURCE: transcript/official_aligned.json#39:3-41:21 --> Let's watch one edge case in that phrasing. Making both self-defense and militia utility mandatory together would drop an arm used strictly for personal self-defense, like Caetano's stun gun. That collides with Caetano's per curiam holding that warfare utility is never required. <!-- SOURCE: formal/Formal/Pro2AAudit.lean#L17-L23 --> Treating dual lineage as a sufficient safe harbor avoids that edge case, and adopting Justice Alito's Caetano concurrence as a binding holding closes the Caetano gap for good. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-09 --> Next, Justice Kavanaugh ties the case straight back to Heller.

Emmanuel Theodore (32:24)
<!-- VISUAL: holding:heller627 -->
My point here is plain: a braced rifle is easier to control and aim than a handgun, because shoulder support and a longer sight radius steady your shots compared to unsupported hands. Patterson touched that idea for Justice Kavanaugh, noting a shaking hand and bracing a rifle, then missed a major chance to invoke Heller's own reasoning. <!-- SOURCE: transcript/official_aligned.json#42:14-42:18 --> In Heller, Justice Scalia listed why citizens choose a handgun for home defense: easier storage within quick reach, harder for an attacker to redirect or wrestle away, easier for someone lacking the upper-body strength for a heavy long gun, and usable with one hand while dialing the police. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.629 --> Heller's own logic protects choosing an ergonomic rifle for reliable control too. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

Oral Argument (43:36)
<!-- VISUAL: chat -->
[clip:c14_kavanaugh_handguns_magazines]

Emmanuel Theodore (45:46)
<!-- VISUAL: bug:BUG-08 -->
Kavanaugh echoes his Heller Two dissent and his twenty twenty-five Snope statement noting twenty to thirty million AR-fifteens legal in forty-one states. He also locks onto the record that magazines are outside this case. <!-- SOURCE: research/primary_sources.md#35-snope-v-brown-605-us-982-2025-kavanaugh-j-statement-respecting-denial-of-certiorari-thomas-j-dissenting --> That highlights the Court's decade-old open-ticket bug. Thomas and Scalia flagged this exact issue in Friedman in twenty fifteen. Justice Kavanaugh then wrote in his Snope statement that the Court should and presumably will address the AR-fifteen issue soon. <!-- SOURCE: analysis/precedent_bugs.md#bug-08 --> Audit Patterson's answer too. He told the Court that handguns account for over seven thousand murders a year against about four hundred twenty for rifles of any type, an argument that carries weight under Heller page six twenty-nine. Let's keep two limits in mind: FBI tables report rifles of all types with no AR-fifteen breakout, and raw totals blend prevalence with concealability without isolating per-incident lethality. <!-- SOURCE: analysis/fallacies.md#o1--aggregate-misuse-equated-with-intrinsic-dangerousness --> <!-- SOURCE: factcheck/claims.csv#C004 --> The patch: close the decade-old ticket now and anchor common use in national lawful ownership. Next, Justice Barrett asks what tools legislatures keep against mass shootings.

Oral Argument (46:41)
<!-- VISUAL: chat -->
[clip:c15_barrett_schools_sensitive]

Emmanuel Theodore (48:09)
<!-- VISUAL: bug:BUG-07 -->
Patterson hesitated on schools as sensitive places, a clear unforced error. Heller already named schools and government buildings as presumptively lawful sensitive places on pages six twenty-six and six twenty-seven. <!-- SOURCE: analysis/pro2a_audit.md#b11--giving-barrett-and-kavanaugh-a-concrete-account-of-permissible-responses --> Let's look at the precedent bug behind Barrett's question. Heller shipped a list of presumptively lawful exceptions without an individual historical analysis for each entry, plus an open-ended footnote calling the list only examples. Leaving an open list unanchored invites loose extensions. The patch: require each listed exception and any proposed extension to pass Bruen on its own historical record. That gives a median justice like Barrett clear tools without guessing. <!-- SOURCE: analysis/precedent_bugs.md#bug-07 --> Finally for Patterson, Justice Jackson presses military ancestry.

Oral Argument (48:52)
<!-- VISUAL: chat -->
[clip:c16_jackson_descended_from]

Emmanuel Theodore (50:41)
<!-- VISUAL: bug:BUG-01 -->
Justice Jackson targets Gorsuch's linear-descendant framing, pulling back two bugs we met earlier: military use from Sotomayor's M-sixteen clip and Alito's Garands, plus the Staples-versus-Heller split from hunting rifles. If the AR-fifteen started in military development, she asks why place it in the civilian rifle line over the M-sixteen line. <!-- SOURCE: transcript/official_aligned.json#54:11-55:19 --> Patterson replied quickly without uniting Staples, trigger function, and Alito's Garand record. <!-- SOURCE: analysis/pro2a_audit.md#b3--military-lineage-and-functional-operation --> Both clashes come from stepping around machine guns in Heller without reconciling Staples. As a first step, we should concede military lineage, cite Staples, and make select-fire capability the holding line. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-10 -->

<!-- SEG 04 · General Sauer -->
Emmanuel Theodore (51:17)
<!-- VISUAL: roster -->
Solicitor General D. John Sauer argues for the United States supporting the challengers. Let's watch two tracks here. First, he repairs Patterson's answer to the common-use bug. Second, he stumbles on Reconstruction history, machine-gun uptake, and body armor. First, Justice Thomas pins down the step-two burden.

Emmanuel Theodore (47:49)
<!-- VISUAL: holding:heller598 -->
Heller already explained why the people keep arms. On page five ninety-eight, Justice Scalia wrote that tyrants got rid of the people's militia by taking away the people's arms, quote, enabling a select militia or standing army to suppress political opponents. Now let's look at who keeps AR-fifteens under these laws. Cook County exempts police and the military on duty. Connecticut exempts sworn police officers even off duty. An ordinary citizen who buys one today faces criminal charges. Justices, that's the imbalance your own opinion warned about. <!-- SOURCE: transcript/official_aligned.json#60:4 --> <!-- SOURCE: research/opinions/heller_554us570.pdf#p.598 --> <!-- SOURCE: https://www.supremecourt.gov/DocketPDF/25/25-238/370875/20250827115014594_25-%20Petition.pdf#Pet.App.38a-39a --> <!-- SOURCE: https://www.cga.ct.gov/current/pub/chap_943.htm -->

Oral Argument (51:35)
<!-- VISUAL: chat -->
[clip:c17_thomas_sauer_burden]

Emmanuel Theodore (54:00)
<!-- VISUAL: bug:BUG-03 -->
Sauer took too long to answer Thomas's direct burden question, then delivered the clean fix Patterson missed. <!-- SOURCE: analysis/pro2a_audit.md#b10--answering-thomass-allocation-of-burden-question-directly --> National common lawful use operates as a step-two safe harbor. A brand-new arm with zero ownership record falls through to ordinary Bruen step-two historical analogy. That is the exact patch for Heller's undefined common-use function. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> Next, Justice Kagan presses Sauer for a standalone dangerousness veto.

Emmanuel Theodore (55:18)
<!-- VISUAL: statutes -->
Let's listen to Justice Kagan's phrase: super-dangerous qualities. <!-- SOURCE: transcript/official_aligned.json#68:13 --> Let's compare those words to the hardware list in both laws. Magazines sit outside the question granted here. <!-- SOURCE: transcript/official_aligned.json#45:5 --> The remaining ban triggers are an adjustable stock, a pistol grip, a forward grip, and a barrel shroud. <!-- SOURCE: research/primary_sources.md#4-the-laws-at-issue --> Those parts help an ordinary defender hold and aim the rifle reliably. Removing them lowers control and puts innocent bystanders at greater risk from missed shots. <!-- SOURCE: research/ch135_port.md#2-his-doctrine-in-his-words --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 -->

Emmanuel Theodore (55:18)
<!-- VISUAL: holding:2a_text -->
Listen to the phrase Justice Kagan let slip: a lack of "fitfulness for ordinary people." Swap the word ordinary for the word Black, and that sentence is American history. In Dred Scott, Chief Justice Taney warned that citizenship would let Black people "keep and carry arms wherever they went." He ruled them outside the people, and that kept the right away from them. In my reading, her phrase moves the same line, and now ordinary people stand outside it. So let's go to the plain text: the right of the people. Heller says that phrase means "all members of the political community." If ordinary people fall outside the people, who is left inside? The Second Amendment leaves some words undefined, and that is the opening here. A Court opinion can fill a gap in the text. On this question the text already answers. It says the people. <!-- SOURCE: transcript/official_aligned.json#68:13 --> <!-- SOURCE: research/history_2a.md#4.5 --> <!-- SOURCE: research/opinions/heller_554us570.pdf#p.580 -->

Oral Argument (54:25)
<!-- VISUAL: chat -->
[clip:c18_kagan_sauer_too_dangerous]

Emmanuel Theodore (56:17)
<!-- VISUAL: bug:BUG-02 -->
Kagan tested hand-grenade launchers. Sauer answered that the weapon has to be in common use for lawful purposes. <!-- SOURCE: transcript/official_aligned.json#69:5-69:15 --> Kagan's questioning targets the Court's undefined operator bug in dangerous and unusual. Because Heller never locked down the connector and Caetano's conjunctive reading stayed in a concurrence, she pushes for a standalone too-dangerous veto outside ownership counts. The patch: hold dangerous and unusual conjunctive and adopt Caetano's framework as binding law. <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-09 -->

Emmanuel Theodore (00:00)
Let's take the grenade launcher on its own terms. A grenade launcher can hit people the shooter never aimed at, so the risk argument is stronger there. Even so, the real question is whether a law answers harm or tries to predict it. In my view, the law should punish the act. Someone who uses a grenade launcher for terror should face terrorism charges and the full weight of the law. Someone who uses one only against an attacker, on their own land with no bystanders, should answer for any property damage. Possession by itself harms no one. Free adults deserve deference over the tools they keep, within reason. A possession ban tries to make a reactive law proactive, and its weight falls on people who did nothing.

Emmanuel Theodore (00:00)
Dexter Taylor shows where a possession-only rule leads. Taylor is a Black software engineer from Bushwick, Brooklyn. He built his own firearms at home as a hobby: eight rifles, including AR-fifteen-style rifles, and five pistols. In April twenty twenty-two, an NYPD and ATF task force raided his apartment. In twenty twenty-four, a Brooklyn jury convicted him on weapons charges, most of them for possession, plus New York's new ban on unfinished frames and receivers. According to his lawyer, Justice Abena Darkeh told the defense, quote: "Do not bring the Second Amendment into this courtroom. It doesn't exist here. So, you can't argue Second Amendment. This is New York." In New York City, every handgun needs a license and every rifle needs a permit, each costing hundreds of dollars in fees, and Taylor had neither. Justice Darkeh sentenced him to ten years in state prison for what he owned, and he is appealing.

Emmanuel Theodore (00:01)
Let's look at what the state did here. Nobody was hurt. Nobody was threatened. There was no victim. His top charge, second-degree weapon possession, is classified as a violent felony anyway. That is manufactured violence, quite literally. The violence exists only on paper, and the only party claiming it is the state. Chief Justice Marshall wrote in Marbury versus Madison that a law repugnant to the Constitution is void. Bruen protects law-abiding, responsible citizens. In my reading, a void law cannot make a peaceful man unlawful, so by the Constitution's own measure, Taylor is the law-abiding citizen in this story. Under Bruen, New York carries the burden. It has to show a historical tradition of imprisoning peaceful people for arms they built at home. Estimates of gunsmiths in colonial America run from three hundred fifty to three thousand. The licensing law behind this case dates to nineteen eleven, more than forty years after the Fourteenth Amendment. I have found no founding-era law that made possession alone a violent felony.

Oral Argument (56:53)
<!-- VISUAL: chat -->
[clip:c19_roberts_sauer_colfax_boston]

Emmanuel Theodore (58:38)
<!-- VISUAL: bug:BUG-04 -->
[emphasis] Let's stop the tape. That exchange pairs a weak analogy from Sauer with a massive missed opening on Reconstruction history. <!-- SOURCE: analysis/fallacies.md#o2--multi-actor-historical-massacres-treated-as-the-analogue-for-a-lone-shooter --> <!-- SOURCE: analysis/pro2a_audit.md#b4--robertss-lone-shooter-question-and-the-actual-reconstruction-relevance --> Roberts asked for a founding-era lone-shooter analogue. Sauer cited Boston, Colfax, New Orleans, and Hamburg. Roberts exposed the gap in seconds because Boston involved multiple shooters. As a matter of logic, sharing a tragic outcome alone never establishes a relevant legal analogy, and here actor count and mechanism are completely different. <!-- SOURCE: formal/Formal/FallaciesSweep.lean#L104-L109 -->

Emmanuel Theodore (59:04)
<!-- VISUAL: history:colfax1873 -->
Now let's look at the history Sauer named and left half-told. As McDonald recounts, on Easter Sunday in eighteen seventy-three, an armed white force slaughtered dozens of Black citizens in the Colfax Massacre in Louisiana, including prisoners marched out and summarily executed, with contested historical estimates running from roughly sixty-two to over one hundred fifty Black dead. <!-- SOURCE: research/history_2a.md#59-colfax-massacre-13-april-1873-grant-parish-louisiana--secondary-death-toll-contested --> Federal prosecutors charged attackers with depriving Black citizens of the right to keep and bear arms. In United States versus Cruikshank in eighteen seventy-six, the Supreme Court threw out the convictions. Holding the Second Amendment bound only Congress, Cruikshank collapsed federal protection against disarmament. <!-- SOURCE: research/history_2a.md#510-united-states-v-cruikshank-92-us-542-1876--secondary-standard-text-check-pin-cite-553 --> Three years later, as Justice Thomas recounted in McDonald, a white militia attacked Black militiamen in the Hamburg Massacre of July eighteen seventy-six in South Carolina, where historians report six Black men were killed, several after capture. <!-- SOURCE: research/history_2a.md#511-hamburg-massacre-july-1876-south-carolina--secondary -->

Emmanuel Theodore (60:01)
<!-- VISUAL: bug:BUG-06 -->
Sauer should have conceded single-shooter novelty up front and held the government to Bruen's comparable-burden floor. Then he could have shown what Reconstruction proves under McDonald. Mobs attacked Black citizens while local officials tolerated coercive disarmament. Congress answered with the eighteen sixty-six Freedmen's Bureau Act and the Fourteenth Amendment to secure equal armed self-defense. <!-- SOURCE: research/history_2a.md#55-freedmens-bureau-act-of-16-july-1866-ch-200-14-14-stat-173-17677--secondary-quoted-in-mcdonald-561-us-at-773 --> Asking why a citizen would ever face multiple attackers is a privileged question. Black Americans answer that question from Colfax and Hamburg, from Wilmington in eighteen ninety-eight, and from civil-rights histories of the Deacons for Defense in the nineteen sixties. Those Black citizens would have loved an AR-fifteen with a thirty-round magazine to drive those mobs back. <!-- SOURCE: analysis/live_notes.md#n2--sotomayor-how-many-people-actually-use-it-for-self-defense --> This exchange hits three open bugs: the unresolved base date, the unbounded analogy test, and the missing discrimination filter. The patch picks the base date, keeps the burden floor strict, and filters racial disarmament out of tradition. <!-- SOURCE: analysis/precedent_bugs.md#bug-04 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-06 -->

Emmanuel Theodore (60:37)
<!-- VISUAL: bug:BUG-06 -->
Sauer let this one go. Chief Justice Roberts asked if the Boston Massacre had more than one shooter, and Sauer answered, "Yes, indeed." He could have turned that around on the spot. Facing more than one shooter is exactly when a defender needs a tool that can stop more than one. Sauer had already said it, moments earlier: "The people must be armed to defend themselves from that." <!-- SOURCE: transcript/official_aligned.json#73:22-75:15 -->

Emmanuel Theodore (60:37)
<!-- VISUAL: bug:BUG-06 -->
Let's stay right on Chief Justice Roberts's question about the Boston Massacre: more than one shooter. <!-- SOURCE: transcript/official_aligned.json#75:8-75:15 --> That question points out that historical massacres involved groups of attackers. In my view, facing more than one armed attacker is an even stronger reason for a lawful defender to have a semiautomatic rifle with a standard thirty-round magazine. <!-- SOURCE: transcript/official_aligned.json#126:3 --> <!-- SOURCE: research/platform_and_nfa.md#32-calibers-on-the-ar-15-lower-by-changing-the-upper-bolt-andor-magazine --> By comparison, a standard Glock nineteen handgun holds fifteen rounds, half the AR-fifteen's standard thirty-round capacity. <!-- SOURCE: transcript/official_aligned.json#125:11-126:3 --> As I see it, against several armed threats at once, a rifle beats a handgun on every practical measure: shoulder support and a longer sight radius steady your aim under stress, a rifle round carries more energy than common pistol rounds, and thirty rounds give a defender margin against multiple attackers without running dry mid-reload. When history shows armed groups attacking disarmed communities, I'd ask the Court to treat defense against multiple armed threats as core self-defense.

Emmanuel Theodore (00:00)
Justice Kagan asked whether an arm would stay protected no matter how dangerous it proved to be. Justice Jackson pressed the same words. My answer is that no amount of private violence justifies disarming a targeted people, and George Mason helps explain why. On June fourteenth, seventeen eighty-eight, he told Virginia's convention that Parliament had been advised to disarm the people as, quote, the best and most effectual way to enslave them. Mason would know. He enslaved people at Gunston Hall. Since sixteen eighty, Virginia law had barred enslaved people from carrying a gun. A man who held people in slavery named disarmament as the way to enslave. Colfax and Cruikshank show the same pattern after emancipation. The Original Power turns that pattern into two premises. First, a working system of coercion does more harm than scattered private violence. Second, arms check that system, so disarming a group lets its full force land. I wrote both premises into Lean. From them, Lean proves that a ban leaves the targeted group facing more harm at every level of private violence, whatever threshold triggers it. Lean also shows that dropping either premise breaks the proof. Lean can't prove the premises themselves. The history in this section is the evidence for them. Bruen gives the same answer by its own route. Heller refused interest balancing, and Bruen ended it in Second Amendment cases. Asking how dangerous an arm must become before a ban is allowed invites interest balancing back in.

Emmanuel Theodore (63:35)
<!-- VISUAL: bug:BUG-09 -->
Let's pause here on Sauer citing Justice Alito's Caetano concurrence, joined by Justice Thomas. An abusive ex-boyfriend had put Jaime Caetano in the hospital, and restraining orders failed, so a friend gave her a stun gun. When he waited outside work, nearly a foot taller and close to one hundred pounds heavier, she showed it and he left. Massachusetts convicted her under its outright private stun-gun ban. In twenty eighteen, after its high court struck that ban, the state began licensing stun guns like firearms. Today a Massachusetts resident needs a firearms license to own one. That license requires a basic firearms safety course, and Chapter one thirty-five of twenty twenty-four writes live fire into that course. The live fire is with handguns, and in the classes I have taken, stun guns never came up. Under DeShaney and Castle Rock, the state owed her no duty of protection. In my view, a state defending bodily autonomy contradicted itself by punishing her for defending hers. The Court could write Justice Alito's Caetano framework into binding law.

Emmanuel Theodore (64:29)
<!-- VISUAL: lean:T1 -->
[emphasis] Let's take Justice Sotomayor's textual point with full respect on the undefined-connector bug from Kagan's grenade question. She notes that historical sources Scalia cited used the word or, and she is right: Blackstone's seventeen sixty-nine Commentaries wrote dangerous or unusual weapons, quoted in Bruen. <!-- SOURCE: transcript/official_aligned.json#78:20 --> <!-- SOURCE: research/opinions/bruen_597us1.pdf#p.46 --> Let's test what happens if or becomes the rule. Every firearm is dangerous, so handguns lose protection and Heller breaks, a result our proof confirms directly. <!-- SOURCE: analysis/formal_logic.md#3-hellers-exclusion--and-the-three-rewrites --> That is why Heller wrote dangerous and unusual and Alito read it conjunctively in Caetano. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.627 --> <!-- SOURCE: research/opinions/caetano_577us411.pdf#p.417 --> Then hear Sauer's reply on the M-sixteen: It's not in common use for lawful purposes. <!-- SOURCE: transcript/official_aligned.json#79:9 --> Congress taxed machine guns in nineteen thirty-four and froze new civilian supply in nineteen eighty-six, making them rare and then using rare as the reason to ban them. <!-- SOURCE: research/platform_and_nfa.md#5-machine-guns-under-federal-law --> <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

Oral Argument (61:01)
<!-- VISUAL: chat -->
[clip:c20_sotomayor_sauer_conversion]

Emmanuel Theodore (63:27)
<!-- VISUAL: Cargill trigger cycle, semi-auto model -->
Justice Sotomayor, your own Court has already drawn this mechanism. In Garland versus Cargill, the majority printed six pictures of an AR-fifteen trigger, and the Court put the animation on its website. Watch the part called the disconnector. After the shot, it catches the hammer, and it holds on for as long as the shooter holds the trigger back. The next shot needs a new trigger movement. Now read footnote four. The machine gun version has one more part, called an auto sear. It lets the hammer go again while the trigger is still held. One hold, many shots. That extra part is what crosses the line Congress drew. <!-- SOURCE: research/opinions/cargill_602us406.pdf#p.416-421 -->

Emmanuel Theodore (63:27)
<!-- VISUAL: bug:BUG-07 -->
Sotomayor grouped three distinct items together, and Sauer offered a tentative guess on bump stocks without separating accessories from unmodified rifles. <!-- SOURCE: analysis/pro2a_audit.md#b9--conversion-devices-and-the-unmodified-firearm --> Let's look strictly at the federal statutory definitions. Under federal law, a machine gun shoots automatically more than one shot by a single function of the trigger. An auto sear designed solely to convert a firearm is already a banned post-eighty-six machine gun. In Garland versus Cargill in twenty twenty-four, the Court held six to three that bump stocks fall outside that statute. Why? Because the trigger must release and reset for each shot. And in May twenty twenty-five, DOJ settled its Rare Breed Triggers litigation over forced-reset triggers. Those devices mechanically reset the trigger after each shot, and Rare Breed agreed not to develop or design forced-reset triggers for pistols. <!-- SOURCE: research/platform_and_nfa.md#7-bump-stocks-and-forced-reset-triggers-conceptual-only --> That runs into the Court's military-use and untested-exceptions bugs. As a first step toward parity, we should keep the select-fire boundary clean for rifles, and make any accessory rule stand on its own Bruen record. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-07 --> Next, Gorsuch and Sauer discuss why civilians rarely own machine guns.

Oral Argument (64:34)
<!-- VISUAL: chat -->
[clip:c21_gorsuch_sauer_mg_uptake]

Emmanuel Theodore (66:29)
<!-- VISUAL: bug:BUG-03 -->
Let's check Sauer's claim that the people have not taken up machine guns in any significant numbers. <!-- SOURCE: transcript/official_aligned.json#84:23 --> The logic catches that slip immediately. Low observed uptake fails to prove voluntary rejection when federal law freezes supply and drives up price. Pre-nineteen-thirty-four demand remains an empirical question. <!-- SOURCE: formal/Formal/Pro2AAudit.lean#L25-L30 --> Let's look at the federal freeze. The nineteen thirty-four National Firearms Act imposed a two-hundred-dollar machine-gun transfer tax. Congress kept that tax at two hundred dollars even after dropping it to zero for suppressors and short-barreled rifles on January first, twenty twenty-six. Then on May nineteenth, nineteen eighty-six, federal law froze civilian-transferable machine guns strictly to those already registered. Press reports citing a twenty sixteen ATF records response put that fixed civilian pool near one hundred seventy-six thousand guns, and secondary dealer summaries place transferable M-sixteens in the tens of thousands of dollars. <!-- SOURCE: research/platform_and_nfa.md#5-machine-guns-under-federal-law --> <!-- SOURCE: factcheck/claims.csv#C059 -->

Emmanuel Theodore (67:22)
<!-- VISUAL: T8 -->
That common-use bug from Roberts, Kagan, and Sotomayor returns here on machine guns themselves. Those prices explain why few people own them. Solicitor General Sauer told the Court twice that the people never took them up. Federal restrictions had already priced ordinary buyers out. <!-- SOURCE: transcript/official_aligned.json#80:20 --> <!-- SOURCE: transcript/official_aligned.json#84:23 --> Let's follow the loophole. Let's start with a firearm that is dangerous and ordinary, then restrict it until very few people can legally buy or afford one. Once law makes it rare, it becomes dangerous and unusual and can be banned outright. Any popular gun can be walked through that loop, giving lawmakers a reason to move early before it becomes common. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> In my view, this is class warfare. The National Firearms Act and the supply freeze priced machine guns away from the working class and left them to the rich. <!-- SOURCE: analysis/formal_logic.md#t8--the-machine-gun-registry-as-a-price-filter-class-then-race --> The patch excludes government-created rarity from any common-use count. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

Emmanuel Theodore (69:43)
Earlier, Sauer explained how machine guns came to be banned. He said, quote: you see the Capones, you know, that gangsters are using them. Al Capone was the son of Italian immigrants, and that picture has a history. In nineteen eleven, New York's Sullivan Act made it a crime to carry a handgun without a license. The first person convicted was Marino Rossi, an Italian immigrant. He said he carried a gun because he feared the Black Hand, a name for extortion gangs. The judge gave him a year in Sing Sing and told him, quote: It is unfortunate that this is the custom with you and your kind. In nineteen twenty-four, a Tennessee senator wanted a federal law on pistols in interstate commerce. He put a Memphis report in the Congressional Record to support it. A speaker in that report asked, quote: Can not we, the dominant race, upon whom depends the enforcement of the law, so enforce the law that we will prevent the colored people from preying upon each other? In nineteen fifty-six, after his house was bombed, Doctor Martin Luther King Junior asked for a pistol permit. The sheriff in Montgomery refused. Historians dispute why New York passed the Sullivan Act. The pattern in how officials used their discretion is plain to me. When one official decides who is worthy, a permit law works as a ban for the people that official dislikes.

Emmanuel Theodore (69:43)
Now follow the violence. Washington banned alcohol, and an illegal market took over the trade. The killing rate peaked in nineteen thirty-three, the last year of Prohibition. Six months after repeal, Congress passed the National Firearms Act. The committee report gave its reason, quote: The gangster as a law violator must be deprived of his most dangerous weapon, the machine gun. I see the same loop in the eighties and nineties. Government redlining helped build poor, segregated neighborhoods. The drug war kept the trade illegal, and the crack market brought guns and killing into those neighborhoods. Then politicians used that violence to sell new gun bans. In my view, the government helped create the chaos, and then used the chaos as its reason to take a right.

Emmanuel Theodore (69:43)
Here's the bait and switch. The first nineteen thirty-four bill covered pistols and revolvers. In the FBI count for twenty nineteen, handguns were used in at least six of every ten gun murders. Rifles of every kind were confirmed in fewer than four of every hundred. Before the bill passed, Congress took them out. The committee report says the law taxes any other gun that may be concealed on the person, quote: except a pistol or revolver. So a law about guns you can hide left out the gun that hides best. The report even defends keeping a pistol, quote: for his own protection without any restriction. Fifty-four years later, a gun-control group wrote the next step down. In nineteen eighty-eight, Josh Sugarmann argued that so-called assault weapons were a new topic, and that the public's confusion about machine guns could help pass restrictions. In my reading, the handgun was the problem they named, and the rifle was the gun they could reach.

Emmanuel Theodore (69:43)
Now look at the power they used. Attorney General Homer Cummings told Congress in nineteen thirty-four, quote: we have no inherent police powers to go into certain localities and deal with local crime. So they reached for a tax. Two hundred dollars matched the average cost of a machine gun, which made it a one hundred percent tax. Congressman Fred Vinson asked whether the bill used the taxing power to do indirectly what Congress could not do directly. The Justice Department answered that the Supreme Court had approved the same method for narcotics. In nineteen thirty-seven, in Sonzinsky, the Court upheld a tax from that law and said that looking into Congress's, quote, hidden motives, was beyond the courts.

Emmanuel Theodore (69:43)
That tax is now undoing the law. In twenty twenty-five, the One Big Beautiful Bill cut it from two hundred dollars to zero for suppressors, short-barreled rifles and short-barreled shotguns. If a law rests on the power to tax, what holds it up when the tax is zero? In August twenty twenty-six, a federal judge in Texas answered: nothing in the taxing power, and nothing in the commerce power either. On October ninth, the ATF said it would no longer require its approval or registration for those guns, anywhere in the country. The machine gun kept its two hundred dollar tax and its registry. Congress could bring the other taxes back. For now, the part of the law that lost its tax has lost its foundation.

Emmanuel Theodore (69:43)
Then came the freeze. On April tenth, nineteen eighty-six, Congressman William Hughes offered the machine gun ban with minutes left on the clock. He asked for five more minutes to explain it, and another member objected. Charles Rangel, in the chair, called a voice vote, said the ayes had it, and moved on. The Congressional Record shows no recorded vote on that amendment. The floor video shows the same thing: the ayes have it, said twice, and then the next question. Two of Rangel's other voice calls around it did go to a recorded count, and the count reversed him both times. The House then passed the whole bill, with the ban inside, two hundred ninety-two to one hundred thirty. So we know who voted for the package. Nobody can look up who voted for the ban.

Emmanuel Theodore (69:43)
In my view, this is how Congress gets out of doing its job. We elect members, and we judge them by their votes. A recorded vote puts a name next to a choice, and we can answer that name at the next election. A big package hides the one vote that matters. When this ban stood alone, it got a voice vote and no count. When the count came, the ban sat inside a bill that many gun owners wanted. A member who liked the ban could go home and say, I voted for gun rights. I can't show you that anyone planned it that way. I can show you who it protected: every member who backed the ban and never had to say so. <!-- SOURCE: research/hughes_amendment.md -->

Emmanuel Theodore (69:43)
Courts have upheld that ban under Congress's power over interstate commerce. In United States versus Rybar, in nineteen ninety-six, one judge dissented: Samuel Alito, who now sits on this Court. The ban reaches a machine gun that never crosses a state line. One year earlier, in Lopez, the Supreme Court had struck down a federal ban on guns near schools for that kind of overreach. Alito asked, quote: Was United States versus Lopez a constitutional freak? Or did it signify that the Commerce Clause still imposes some meaningful limits on congressional power? He added that states could still regulate machine guns, and that Congress could repair the law by tying it to commerce. In my view, Washington stretched two powers, taxing and commerce, to choke off a right it had no direct power to touch.

Oral Argument (67:57)
<!-- VISUAL: chat -->
[clip:c22_barrett_sauer_how_why]

Emmanuel Theodore (70:05)
<!-- VISUAL: bug:BUG-05 -->
The level-of-generality bug we saw on Justice Thomas's home-possession question and Justice Sotomayor's public-carry exchange comes back here, and this time a justice calls it out from the bench. Let's listen to what Justice Barrett flags to Sauer. She asks whether courts could judge this ban through Bruen's how-and-why framework, and notes that treating broad public safety as the why swallows the Second Amendment because all guns are dangerous. <!-- SOURCE: analysis/justice_map.md#justice-barrett --> That echoes her Rahimi concurrence, warning against reading historical principles so broadly that they water down the right. <!-- SOURCE: research/primary_sources.md#25-united-states-v-rahimi-602-us-680-2024 --> Earlier we saw lower courts stretch carry rules to cover home bans; here Barrett names the missing ceiling on why. The patch caps the generality of why and enforces a burden floor on how so lighter carry rules never license home bans. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> Next, Justice Jackson closes Sauer's time on body armor and precedent buckets.

Emmanuel Theodore (85:01)
<!-- VISUAL: lean:T7 -->
Justice Jackson, I disagree respectfully that rifles are, quote, inflicting damage that handguns really can't. <!-- SOURCE: transcript/official_aligned.json#101:12 --> One rifle round hits harder than a pistol round and defeats soft body armor. <!-- SOURCE: factcheck/claims.csv#C065 --> A Glock with a switch fires automatically, and federal law already classes the switch itself as a machine gun. <!-- SOURCE: research/platform_and_nfa.md#5-machine-guns-under-federal-law --> <!-- SOURCE: research/platform_and_nfa.md#8-glock-switches-and-handgun-conversions --> Total damage also depends on round count and speed, so in my view a switched Glock can do as much damage as a semiautomatic rifle, or more. In FBI data from twenty twenty-one to twenty twenty-five, killers of police officers used eighty-two handguns, thirty-four rifles, and seventy firearms of unknown type. <!-- SOURCE: https://cde.ucr.cjis.gov/LATEST/resources/reports/Officers%20Killed%20and%20Assaulted%20in%20the%20Line%20of%20Duty%2C%202025.pdf#p.10 --> Our proof showed that if the worst thing a gun can be turned into decides protection, handguns lose protection and Heller breaks. That test cannot be the rule. <!-- SOURCE: formal/Formal/ARBanTests.lean#L92-L105 -->

Oral Argument (70:40)
<!-- VISUAL: chat -->
[clip:c23_jackson_sauer_armor_why_here]

Emmanuel Theodore (73:03)
<!-- VISUAL: chat -->
Right after that, Jackson puts two precedent buckets on the table.

Oral Argument (73:08)
<!-- VISUAL: chat -->
[clip:c24_jackson_sauer_which_bucket]

Emmanuel Theodore (74:26)
<!-- VISUAL: bug:BUG-10 -->
The United States entered this case as amicus curiae, Latin for friend of the court. The federal government is outside the case as a party; it filed a brief and received argument time to give its own view. Sauer answered Jackson that the federal government appeared to defend the original understanding. Yet Sauer dropped the ball on Jackson's capability claim. She asked about piercing body armor and steel protecting officers, and he replied with aggregate handgun fatalities, leaving armor penetration untouched.

Emmanuel Theodore (74:49)
<!-- VISUAL: statutes -->
Here is the engineering answer. Armor penetration depends on the cartridge, projectile, barrel length, and armor rating. Under the National Institute of Justice standard, Type Three-A vests are rated for handgun rounds, while Type Three and Type Four plates are rifle-rated. Ordinary speech stays distinct from federal armor-piercing statutes. <!-- SOURCE: factcheck/claims.csv#C065 --> Ballistics follows the cartridge and barrel across an AR-fifteen, a Mini-fourteen, or a bolt-action rifle. <!-- SOURCE: factcheck/claims.csv#C064 --> Now let's trace that Mini-fourteen from our first clip across actual ban texts. Connecticut names only the folding-stock five-F. <!-- SOURCE: factcheck/claims.csv#C063 --> Illinois names the Tactical M-fourteen slash twenty-C-F. <!-- SOURCE: https://isp.illinois.gov/StaticFiles/docs/Home/AssaultWeapons/PICA%20Identification%20Guide.pdf --> Massachusetts follows the nineteen ninety-four federal Appendix A, which explicitly listed the non-folding Mini-fourteen as exempt. <!-- SOURCE: https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter140/Section121 --> <!-- SOURCE: https://www.govinfo.gov/content/pkg/STATUTE-108/pdf/STATUTE-108-Pg1796.pdf --> Pending federal House bill thirty-one fifteen bans the tactical Mini-fourteen while exempting a fixed-stock model without a pistol grip. <!-- SOURCE: https://www.govinfo.gov/content/pkg/BILLS-119hr3115ih/html/BILLS-119hr3115ih.htm --> Cook County bans the Mini-fourteen by name, while both Cook County and Connecticut leave bolt-action two-two-three and thirty-aught-six rifles legal with zero armor-penetration or muzzle-energy limits. <!-- SOURCE: factcheck/claims.csv#C062 --> As a first step toward parity, we should cite Staples, draw the select-fire line, and test the statute actually written. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-10 -->

<!-- SEG 05 · Prelogar -->
Emmanuel Theodore (75:46)
<!-- VISUAL: roster -->
Now Elizabeth Prelogar steps to the podium for Cook County and Connecticut. Let's listen closely to her first two sentences.

Oral Argument (75:54)
<!-- VISUAL: chat -->
[clip:c25_prelogar_opening]

Emmanuel Theodore (78:22)
<!-- VISUAL: bug:BUG-02 -->
[emphasis] Freeze right on her first two sentences. Sentence one: Our nation's history of arms regulation permits bans on unusually dangerous weapons. Sentence two: For seven centuries, lawmakers have enacted targeted regulations of specific arms that stand apart for their atypical lethality, from launcegays to Bowie knives to machine guns. <!-- SOURCE: transcript/official_aligned.json#105:18 -->

Emmanuel Theodore (78:37)
<!-- VISUAL: lean:T1 -->
Sentence one brings back the undefined connector in dangerous and unusual that we met when Justice Kagan pressed Sauer on hand-grenade launchers. Heller tied Miller's common-use limit to prohibiting dangerous and unusual weapons while trying to keep M-sixteens outside the right, leaving the connector loose and leaving Justice Alito's conjunctive reading in a concurrence. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.627-628 --> The Second Circuit in Grant used that gap to uphold Connecticut's ban as targeting unusually dangerous weapons, and Prelogar opens with that exact collapsed phrase. <!-- SOURCE: analysis/formal_logic.md#3-hellers-exclusion--and-the-three-rewrites --> <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> Our proof shows that turning AND into OR, given that handguns are dangerous and protected under Heller, contradicts Heller's handgun holding. Assuming every firearm is dangerous, an OR rule protects zero firearms. Unusually dangerous deletes common use altogether, replacing the people's choices with a judge-chosen cutoff and re-importing the balancing Bruen abolished. <!-- SOURCE: formal/Formal/ARBanTests.lean#L22-L55 -->

Emmanuel Theodore (00:00)
Justices, Ms. Prelogar says these rifles blast through walls. Walls are the test a homeowner cares about. U.S. Customs staff ran a wall test that Gunsite published: two interior walls, then two exterior walls. Four of the seven handgun loads went through all four walls. Neither expanding two-twenty-three load did, the soft point or the hollow point. Full-metal-jacket two-twenty-three went through every wall. The test did not report barrel length, and I found no test with a short barrel. Every gun in a home can send a round through a wall. The bullet decides how far it goes.

Emmanuel Theodore (89:25)
<!-- VISUAL: lean:T1 -->
Now let's import the amendment into that OR rule. Lean, which checks logic like a compiler, builds a world where the amendment still holds, word for word, and one valid law bans every arm, even arms in common use. The right stays on paper and protects nothing. Let's restore the AND. Let's count common use nationally. Accept two premises: the AR-fifteen is an arm in common use, and dangerous-and-unusual is the only historical ground for banning a class of arms. Then the ban is void. The States dispute that second premise.

Emmanuel Theodore (79:18)
<!-- VISUAL: bug:BUG-04 -->
Sentence two exploits the unresolved founding-date bug and tests Bruen's English-law boundary. Bruen never excluded all English history, and Heller itself cited the sixteen eighty-nine English Bill of Rights. Yet Bruen warned that remote medieval evidence long predating seventeen ninety-one carries little weight. It discounted the Statute of Northampton beyond affray and called Henry the Eighth's fifteen forty-one Crossbows Act obsolete and incompatible with Heller. <!-- SOURCE: research/analogue_table.md#what-bruen-says-about-english-law --> Prelogar also attributes cartridge ballistics to platform statutes that set no muzzle-energy or bore-size limits — Cook County sets no rifle caliber limit at all, and Connecticut draws only a centerfire line. The patch holds dangerous and unusual conjunctive and strikes unusually dangerous as a test. It also picks seventeen ninety-one or eighteen sixty-eight as the base date. <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-04 --> Right after her opening, Thomas drops his signature question.

Emmanuel Theodore (91:06)
<!-- VISUAL: history:guinn1915 -->
She just compared Connecticut's law to old weapon bans that grandfathered in existing weapons. Let's remember where that phrase comes from. In eighteen ninety-eight, Louisiana made voters pass new tests, unless they, their father, or their grandfather could already vote by the start of eighteen sixty-seven. The clause never mentioned race. The date did that work. In nineteen fifteen, in Guinn versus United States, this Court struck down Oklahoma's version of the same trick. Guinn is a voting case, so I'm drawing an analogy. The tool is the same, though. A date decides who keeps a right, and yesterday's inequality gets locked in. <!-- SOURCE: transcript/official_aligned.json#109:22 --> <!-- SOURCE: https://macmillan.yale.edu/glc/state-constitution-louisiana-1898-suffrage-and-elections --> <!-- SOURCE: https://tile.loc.gov/storage-services/service/ll/usrep/usrep380/usrep380145/usrep380145.pdf#p.147-148 --> <!-- SOURCE: https://tile.loc.gov/storage-services/service/ll/usrep/usrep238/usrep238347/usrep238347.pdf#p.364-365 --> <!-- SOURCE: https://www.cga.ct.gov/current/pub/chap_943.htm -->

Emmanuel Theodore (91:06)
<!-- VISUAL: statutes -->
Connecticut ran that exact grandfathering design across three cutoffs—nineteen ninety-three, twenty thirteen, and twenty twenty-three—letting prior owners register for a certificate of possession under section fifty-three dash two-oh-two-d. <!-- SOURCE: https://www.cga.ct.gov/current/pub/chap_943.htm --> Courts usually review grandfather clauses leniently, as in City of New Orleans versus Dukes. <!-- SOURCE: https://tile.loc.gov/storage-services/service/ll/usrep/usrep427/usrep427297/usrep427297.pdf --> Cook County took the opposite path under sections fifty-four dash two-twelve and two-thirteen, exempting zero private citizens and giving owners sixty days to remove the rifle, render it inoperable, or surrender it to the Sheriff for destruction. <!-- SOURCE: https://www.supremecourt.gov/DocketPDF/25/25-238/370875/20250827115014594_25-%20Petition.pdf --> Heller recounts King George the Third disarming colonists before British troops marched to Lexington and Concord in April seventeen seventy-five. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.594 --> <!-- SOURCE: https://www.masshist.org/revolution/lexington.php --> Together, these two cases put both ban designs on the table. <!-- SOURCE: analysis/precedent_bugs.md#bug-06 -->

Oral Argument (80:12)
<!-- VISUAL: chat -->
[clip:c26_thomas_prelogar_home_ban]

Emmanuel Theodore (82:57)
<!-- VISUAL: bug:BUG-05 -->
[emphasis] That exchange is the historical core of the case. Thomas asked for a single eighteenth- or nineteenth-century American law banning firearm ownership in the home. <!-- SOURCE: transcript/official_aligned.json#108:4 --> Prelogar offered public affray laws and slungshots, which Thomas called a rock in a sock. She added a machine-gun ban, and sale bans on small concealable handguns.

Emmanuel Theodore (83:19)
<!-- VISUAL: scorecard -->
Let's put the ninety-one-row analogue scorecard on screen. We audited every historical law and case relied on across respondents' briefs, Grant, and Bevis, plus two requested racial controls. <!-- SOURCE: research/analogue_table.md#scorecard --> Here are our counting rules up front. The denominator of ninety-one includes cases and requested controls. Possession is coded generously to include intent-limited rules. The seventeen ninety-one window runs through eighteen oh one, and the eighteen sixty-eight window runs from eighteen thirteen through eighteen seventy-one.

Emmanuel Theodore (83:47)
<!-- VISUAL: scorecard -->
Let's run the three filters. First, regulates possession, even counting intent-limited rules: forty-five out of ninety-one. Most remaining entries are public-carry laws, transfer taxes, or misuse enhancements. Others are trap-gun rules like sixteen seventy New Plymouth and seventeen seventy-one New Jersey that banned setting string-rigged guns while leaving ownership legal. Second, inside the seventeen ninety-one or eighteen sixty-eight window: thirty-three out of ninety-one. All twenty-nine state machine-gun laws, the nineteen thirty-two D.C. act, and the nineteen thirty-four National Firearms Act sit in nineteen twenty-five through nineteen thirty-four. Every single one falls outside both windows. The opened nineteen thirty-four NFA hearings show an organized-crime rationale with no racial eligibility rule. Third, race-neutral in opened text: eighty-five out of ninety-one. That removes explicit racial statutes plus two vague references in Cook County's brief to ancient Athens and unnamed gunpowder laws.

Emmanuel Theodore (84:43)
<!-- VISUAL: bug:BUG-05 -->
Intersect all three filters and four rows survive out of ninety-one. They are Georgia eighteen thirty-seven, Nebraska Territory eighteen fifty-eight, New York eighteen forty-nine, and Vermont eighteen forty-nine. Georgia's Supreme Court in Nunn versus State struck down Georgia's broad ban beyond concealed carry, leaving three. Nebraska's eighteen fifty-eight code punished possession only with intent to assault, leaving two. Under the strict test — an operative, race-neutral, categorical ban on peaceful possession inside a constitutional window — the final count is two out of ninety-one. New York eighteen forty-nine and Vermont eighteen forty-nine. Both regulated slungshots. Neither reached a firearm. <!-- SOURCE: research/analogue_table.md#scorecard --> <!-- SOURCE: analysis/formal_logic.md#t5--8-measured--the-analogue-scorecard-researchanalogue_tablemd-codex-2-dec --> Two fair caveats apply here. Different date cutoffs shift boundary rows, and Bruen permits cross-weapon analogies when burden and justification align. Still, two slungshot laws out of ninety-one citations supply no American tradition of felony home bans on popular firearms. This is the exact exploit of the open base date and the unbounded analogy test. The patch decides seventeen ninety-one or eighteen sixty-eight and requires possession-ban analogues of equal burden for any possession ban. <!-- SOURCE: analysis/precedent_bugs.md#bug-04 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> Next, Justice Barrett puts the Heller handgun collision directly to Prelogar.

Oral Argument (85:55)
<!-- VISUAL: chat -->
[clip:c27_barrett_prelogar_handguns_q]

Emmanuel Theodore (86:50)
<!-- VISUAL: F2 -->
Barrett cleared magazines off the board and aimed straight at Heller. Let's listen to Prelogar try to carve semiautomatic handguns out of her rule.

Emmanuel Theodore (97:00)
<!-- VISUAL: calibers -->
[emphasis] Let's pause on Elizabeth Prelogar's two sentences: They come in all kinds of varieties. They have all kinds of different features. <!-- SOURCE: transcript/official_aligned.json#116:4 --> She meant handguns, and those exact words describe the AR-fifteen platform too. Let's compare a semiautomatic Glock nineteen and a semiautomatic AR-pattern rifle chambered in nine-millimeter Luger. Both fire the exact same pistol cartridge; a longer barrel raises velocity somewhat, and it stays nine-millimeter. <!-- SOURCE: https://eu.glock.com/en/products/pistols/g19-gen5 --> <!-- SOURCE: research/platform_and_nfa.md#32-calibers-on-the-ar-15-lower-by-changing-the-upper-bolt-andor-magazine --> <!-- SOURCE: https://en.wikipedia.org/wiki/9%C3%9719mm_Parabellum --> Cook County sets zero rifle caliber or centerfire limit and sweeps in AR-fifteen copies or duplicates. Connecticut covers any semiautomatic centerfire rifle with a detachable magazine and one listed feature, and nine-millimeter is centerfire. <!-- SOURCE: research/platform_and_nfa.md#4-how-the-challenged-laws-define-what-they-ban-does-caliber-matter --> Both laws can ban the nine-millimeter AR-pattern rifle while leaving the Glock nineteen legal. Neither statute writes a ballistic line into its text. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-10 -->

Emmanuel Theodore (99:15)
She compares a handgun bullet to, quote, an AR-fifteen bullet. An AR-fifteen is a rifle. The bullet comes from the cartridge, and she probably means two-two-three or five-five-six. The same platform also fires twenty-two long rifle, nine-millimeter, and three-hundred Blackout. A bolt-action hunting rifle can fire that same two-two-three, and both of these laws leave it alone. So her speed and her wounds describe a cartridge, and these laws ban a rifle. In my view, that shows how little she knows about the rifle she wants banned. If you ask the Court to take a gun from the people, learn what comes out of it. <!-- SOURCE: transcript/official_aligned.json#116:4 --> <!-- SOURCE: research/platform_and_nfa.md#3.2 -->

Emmanuel Theodore (99:15)
<!-- VISUAL: calibers -->
Let's test Prelogar's magazine and wounding claims against commercial firearms. <!-- SOURCE: transcript/official_aligned.json#116:4 --> First, magazines sit outside this case, as Justice Barrett just noted, and factory handguns take "high-capacity" magazines too: Glock lists fifteen rounds standard and an optional twenty-four-round factory magazine for the Glock nineteen, while FN's Five-Seven ships with twenty rounds standard. <!-- SOURCE: https://eu.glock.com/en/products/pistols/g19-gen5 --> <!-- SOURCE: https://fnamerica.com/products/pistols/fn-five-seven-mrd/ --> Second, concede honestly that high-velocity five-five-six wounds differently from nine-millimeter. Yet FN's Five-Seven pistol fires five-point-seven by twenty-eight millimeter, a high-velocity personal-defense-weapon round developed for the P-ninety and shared with the civilian PS-ninety carbine, while a nine-millimeter AR-pattern rifle can still be banned. <!-- SOURCE: https://fnamerica.com/products/rifles/fn-p90/ --> <!-- SOURCE: https://fnamerica.com/products/rifles/fn-ps90-standard/ --> Both laws still exempt police and military officers. <!-- SOURCE: https://www.supremecourt.gov/DocketPDF/25/25-238/370875/20250827115014594_25-%20Petition.pdf --> <!-- SOURCE: https://www.cga.ct.gov/current/pub/chap_943.htm --> Neither statute draws a consistent ballistic line between handguns and rifles. <!-- SOURCE: analysis/precedent_bugs.md#bug-02 -->

Oral Argument (86:59)
<!-- VISUAL: chat -->
[clip:c28_prelogar_handguns_answer]

Emmanuel Theodore (90:10)
<!-- VISUAL: bug:BUG-03 -->
[emphasis] Freeze right on her rescue line: today, semiautomatic firing is not outlier status. That is a very commonplace capability of most weapons. <!-- antithesis-ok: Prelogar's own words, p. 116:4 --> <!-- SOURCE: transcript/official_aligned.json#116:4 --> That is handgun special pleading built on an unstable comparator. Commonplaceness disappears when evaluating twenty-plus million AR-fifteens and reappears to rescue Heller-protected semiautomatic handguns. Prelogar's strongest reply is that her test uses a combined bundle of velocity, range, recoil, penetration, and sustained fire that handguns supposedly fail. <!-- SOURCE: analysis/fallacies.md#f2--handgun-special-pleading -->

Emmanuel Theodore (90:36)
<!-- VISUAL: lean:F2 -->
Let's watch two familiar bugs collide right here: the common-use gap from Roberts and Sotomayor's questions, and the unbounded analogy test Barrett just warned Sauer about. Commonplaceness vanished for twenty million AR-fifteens and returned to save semiautomatic handguns. The logic is unavoidable: whenever the stated ban trigger applies equally to a Heller-protected handgun, treating that trigger as enough to ban a weapon contradicts Heller. Avoiding that collision requires Prelogar's empirical bundle to hold together. The patch applies one national common-use standard evenly across semiautomatic handguns and rifles. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> Let's watch Justice Alito test her empirical bundle right now.

Oral Argument (91:08)
<!-- VISUAL: chat -->
[clip:c29_alito_prelogar_studies]

Emmanuel Theodore (92:54)
<!-- VISUAL: F1 -->
Alito cited Babak Sarani's study of twenty-three mass shootings in the Journal of the American College of Surgeons, which concluded that handgun events were more lethal than rifle events, though its fatality-rate difference did not reach statistical significance. He asked Prelogar for one study on the other side. She answered that she had no study to give from the podium. <!-- SOURCE: transcript/official_aligned.json#119:18-121:14 --> Now hear Alito's Kevlar exchange in chronological order and watch the predicate move.

Oral Argument (93:18)
<!-- VISUAL: chat -->
[clip:c00_cold_open_kevlar]

Emmanuel Theodore (93:50)
<!-- VISUAL: bug:BUG-05 -->
[emphasis] She just moved the reason, in full view. <!-- SOURCE: analysis/fallacies.md#f1--moving-the-predicate --> That is the same unbounded analogy bug Barrett warned about with Sauer, paired with the unusually-dangerous phrase from Prelogar's opening. Armor penetration was offered to separate AR-fifteens from ordinary arms. When Alito asked about hunting rifles, Prelogar said she thinks they potentially penetrate Kevlar too, then shifted to saying most carry fixed three- to five-round magazines. Both Cook County and Connecticut ban a named AR-fifteen even with a five-round magazine, and Connecticut regulates magazines in a separate statute outside this case. <!-- SOURCE: research/primary_sources.md#42-connecticut-conn-gen-stat--53-202a-to-53-202k-1993-law-rewritten-2013-after-sandy-hook-expanded-2023 --> Our proof confirms both halves from those premises: an unbanned hunting rifle that penetrates Kevlar refutes penetration as the rule, and a banned five-round AR-fifteen refutes high capacity as the rule. Prelogar's best reply is a cumulative profile, which still misses named-model bans carrying zero ballistic or capacity thresholds. When the test has no ceiling, the rationale keeps sliding whenever a line fails. The patch strikes unusually dangerous and judges the statute's actual burden under Bruen. <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> Next, Alito presses Glock nineteen capacity, firing speed, and muzzle energy.

Oral Argument (94:48)
<!-- VISUAL: chat -->
[clip:c30_alito_prelogar_glock_capacity]

Emmanuel Theodore (95:20)
<!-- VISUAL: chat -->
Prelogar guessed a standard Glock nineteen holds six rounds before Alito corrected her to fifteen. Now hear Alito finish his test on firing speed and muzzle energy.

Oral Argument (95:31)
<!-- VISUAL: chat -->
[clip:c31_alito_prelogar_speed_energy]

Emmanuel Theodore (97:23)
<!-- VISUAL: bug:BUG-10 -->
Both speakers carry a logic check on that exchange, and it brings back the Staples-versus-Heller split we saw on hunting rifles and on Justice Jackson's ancestry question. Earlier that split blurred rifle lineage; here it lets Prelogar attribute cartridge velocity and kinetic energy to platform statutes that cover many calibers without naming a single cartridge or energy limit. Logic flags that gap while leaving wound ballistics as an open empirical dispute. <!-- SOURCE: analysis/fallacies.md#f9--division-from-cartridge-effects-to-platform-classification --> Alito triggers a caveat on the challengers' side too. Isolating features across separate firearms fails logically to prove their combination creates zero combined effect. To his credit, Alito framed that question tentatively while asking for empirical proof. <!-- SOURCE: analysis/pro2a_audit.md#p5--isolating-features-and-overlooking-their-interaction --> The patch describes the arm accurately under Staples and stops unwritten cartridge claims from rescuing feature-list bans. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-10 -->

Oral Argument (98:14)
<!-- VISUAL: chat -->
[clip:c32_alito_jackson_unusual_design]

Emmanuel Theodore (100:06)
<!-- VISUAL: bug:BUG-02 -->
Jackson asks Prelogar whether unusual can mean technical design and capabilities, and Prelogar agrees. <!-- SOURCE: analysis/fallacies.md#f5--equivocation-on-unusual --> That question walks right into Heller's undefined operator bug and Caetano's non-binding concurrence. Heller page six twenty-seven tied the dangerous-and-unusual limit to Miller's common use at the time, and Justice Alito's Caetano concurrence stated that pairing directly. Logically, technical distinctiveness never entails statistical rarity. Jackson's strongest point is the historical claim that older courts sometimes treated unusual as standing apart in kind. The patch closes both bugs together: adopt Justice Alito's Caetano conjunctive framework as a holding and define unusual as the negation of common lawful use. <!-- SOURCE: analysis/precedent_bugs.md#bug-02 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-09 --> Next, Justice Gorsuch tests respondents' outlier rule against American firearms history.

Oral Argument (100:45)
<!-- VISUAL: chat -->
[clip:c33_gorsuch_prelogar_tech_changes]

Emmanuel Theodore (101:58)
<!-- VISUAL: chat -->
Now hear the Colt revolver exchange.

Oral Argument (102:01)
<!-- VISUAL: chat -->
[clip:c34_gorsuch_prelogar_colt]

Emmanuel Theodore (103:41)
<!-- VISUAL: bug:BUG-05 -->
[emphasis] Gorsuch pressed Prelogar on the Colt revolver, and the same unbounded analogy bug we saw on the ninety-one-law scorecard and the Kevlar pivot shows up across gun history. Prelogar said that if past regulators showed a weapon was an outlier, maybe they could have regulated it. The same test could have covered rifles replacing muskets and semiautomatic handguns replacing revolvers. <!-- SOURCE: transcript/official_aligned.json#133:12-137:20 --> Every major advance in protected arms looked unusually effective when it arrived. Earlier that missing generality ceiling let carry laws stand in for home bans; here it turns every technological advance into a bannable outlier. <!-- SOURCE: analysis/fallacies.md#f10--cherry-picked-historical-abstraction --> <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> The patch bounds Bruen's generality so routine advances in lawful arms never trigger a categorical ban.

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:waves -->
Justice Kavanaugh just mentioned the murders of the late eighties and early nineties. Let's look at the full century. American homicide rose twice. It reached nine point seven killings per hundred thousand people in nineteen thirty-three, the last year of Prohibition, and fell after repeal. It climbed again to ten point seven in nineteen eighty and ten point five in nineteen ninety-one, then fell by almost half by two thousand four. That last peak came three years before the nineteen ninety-four federal rifle ban. One honest limit: those early records covered only some states. <!-- SOURCE: transcript/official_aligned.json#138:1 --> <!-- SOURCE: studio_next/scripts/crime_charts.py --> <!-- SOURCE: research/crime_tables/ -->

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:waves -->
Why did homicide surge in both eras? Let's start with Prohibition. When the law bans a high-demand market, people lose the courts and settle disputes with violence. Asbridge and Weerasinghe in two thousand nine studied over eleven thousand Chicago homicides and found total killings rose twenty-one percent during alcohol Prohibition. <!-- STUDY: asbridge2009 --> My framework draws a direct parallel to the drug war. Outlawing drugs created a vast underground market enforced the same way. Werb and colleagues in twenty eleven reviewed fifteen studies and found fourteen reported that drug law enforcement worsened violence. <!-- STUDY: werb2011 --> <!-- SOURCE: https://doi.org/10.1111/j.1360-0443.2008.02466.x --> <!-- SOURCE: https://doi.org/10.1016/j.drugpo.2011.02.002 --> <!-- SOURCE: research/framework_crosswalk.md#17-the-prohibition-algorithm-the-core-manufactured-violence--disarmament-mechanism -->

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:youth -->
Let's look at who paid the heaviest price in that drug-war surge. This chart counts homicide victims, young lives cut short. From nineteen eighty-four to nineteen ninety-three, killings of Black boys aged fourteen to seventeen rose from eighteen to seventy-six per hundred thousand. For young Black men aged eighteen to twenty-four, the rate climbed from sixty-eight to one hundred eighty-four. For men over twenty-five, it barely changed. Blumstein and colleagues in two thousand linked that big-city spike to crack cocaine markets driving youth gun carrying and wider gun diffusion. <!-- STUDY: blumstein2000 --> <!-- SOURCE: studio_next/scripts/crime_charts.py --> <!-- SOURCE: research/crime_tables/ --> <!-- SOURCE: https://doi.org/10.1146/annurev.publhealth.21.1.505 -->

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:lead -->
Street markets hit that generation. Childhood lead hit it too. Lead in gasoline peaked in nineteen seventy. Violent crime peaked in nineteen ninety-one. Shifted twenty-two years, the lines track closely. Correlation cannot prove cause. Higney and colleagues in twenty twenty-two credit lead with seven to twenty-eight percent of the homicide drop. <!-- STUDY: higney2022 --> Chicago's own neighborhoods show it too. Areas with the most children testing high for lead from nineteen ninety-nine to two thousand three had about twenty-eight people shot per ten thousand a year, twenty-two years later. The lowest areas had about two. Lead never excuses a killing. <!-- SOURCE: studio_next/scripts/crime_charts.py --> <!-- SOURCE: research/crime_tables/ --> <!-- SOURCE: https://doi.org/10.1016/j.regsciurbeco.2022.103826 -->

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:fits -->
So what tracks gun violence best? A perfect match scores one. Across Chicago's seventy-seven neighborhoods, childhood lead scores point eight eight, and poverty scores point seven nine. Redlining counts areas graded C or D, and it scores point one by itself, because most of Chicago was graded C or D and that separates few neighborhoods. <!-- SOURCE: studio_next/scripts/crime_charts.py --> <!-- SOURCE: studio_next/public/data/crime.json --> Now let's compare the states. Poverty scores point seven two with gun homicide. Weak gun laws score point two nine, and that link disappears once you count poverty. This case is about banning one kind of rifle. <!-- SOURCE: ../Paper/data/gun_laws_new_england/RESULTS.md -->

Emmanuel Theodore (00:00)
<!-- VISUAL: crime:lead -->
Chicago is one city, so let's run the same test in five more. <!-- SOURCE: ../Paper/data/lead_gun_cities/RESULTS.md --> Milwaukee scores point seven three, and Philadelphia scores point five five. Minneapolis scores point four three, using calls about shots fired. New York and Detroit come in near zero, at point zero nine and point one two. Across the states, lead and gun homicide barely move together, and across counties they score point two three. Poverty scores point six six across the states and point five two across counties. <!-- SOURCE: ../Paper/data/lead_gun_cities/analysis_output.txt --> These lead numbers count only children who got a blood test, and clinics test higher-risk children more often. So Chicago's point eight eight is real, and it sits at the top of the range. Lead tracks gun violence strongly in some cities and weakly in others, and that is the honest size of the finding.

Emmanuel Theodore (00:00)
<!-- VISUAL: crime:lead-together -->
Let's put lead and poverty together. In Chicago, the two explain eighty-five percent of the difference in shootings between neighborhoods. <!-- SOURCE: ../Paper/data/lead_gun_cities/units.csv --> In Milwaukee and New York, they explain more than half. In Philadelphia and across the states, they explain a bit under half. Detroit is the outlier, at three percent, and poverty misses there too. Let's look at the dates. Detroit's blood tests are from twenty seventeen, after its shootings from twenty fourteen to twenty sixteen. In the lead research, the harm to young children shows up as crime about twenty years later. <!-- SOURCE: studio_next/scripts/crime_charts.py --> Chicago is the only city here measured with that gap: lead from nineteen ninety-nine to two thousand three, and shootings from twenty twenty-one to twenty twenty-five. The other cities measure lead within about ten years of the shootings, or in the same years.

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:levitt -->
Let's take that gun-law question to the nineteen nineties. In two thousand four, economist Steven Levitt asked why crime fell. Homicide fell forty-three percent from nineteen ninety-one to two thousand one. Gun control laws got zero credit. Concealed carry laws got zero too. The big credits went to more prison, legal abortion, the end of the crack wave, and more police. To be fair, he rated his own gun control estimate medium certainty. <!-- STUDY: levitt2004 --> <!-- SOURCE: research/crime_tables/review/levitt_table5_p184.png -->

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:partners -->
<!-- VISUAL: crime:relationship -->
Now let's step away from street markets and lead, and look inside the home. About one in three murdered women is killed by an intimate partner, so these numbers carry real human weight. From nineteen seventy-six to two thousand five, the rates moved on very different tracks. The rate for Black men fell eighty-nine percent. The rate for white women fell only twenty-four percent. The relationship mattered too. The rate of killings by a spouse fell by almost three quarters. The rate of killings by a boyfriend or girlfriend fell by about a fifth. <!-- SOURCE: studio_next/scripts/crime_charts.py --> <!-- SOURCE: research/crime_tables/population.csv -->

Emmanuel Theodore (115:59)
<!-- VISUAL: crime:weapon -->
Here is the strongest reply. The rate of women killed by partners with a gun fell by about two fifths from nineteen ninety-three to two thousand five, across the federal rifle ban. The table counts every gun together. Federal law began barring many domestic abusers from having any gun in nineteen ninety-four and nineteen ninety-six, under Title eighteen, section nine twenty-two g eight and g nine. This Court upheld the first in Rahimi. These waves followed markets, lead, and poverty. A rifle feature list addresses none of them, and Bruen asks about text and history. <!-- SOURCE: studio_next/scripts/crime_charts.py --> <!-- SOURCE: research/crime_tables/population.csv --> <!-- SOURCE: research/opinions/bruen_597us1.pdf#p.17 -->

Emmanuel Theodore (117:33)
<!-- VISUAL: maps -->
She mentioned old laws about gunfire in cities. So here's a city: Chicago, in Cook County. The colors are the government's own redlining map from the nineteen thirties. The white dots are people shot since twenty nineteen. In the two best grades, about eight people in ten thousand are shot each year. In the red areas, it's almost eighteen. If we compare neighborhoods with the same poverty today, the low grades still have more shootings in all five cities we checked. If we count segregation too, the gap fades in three of the five. My framework explains why: redlining helped build the poverty and the segregation. A rifle ban touches none of that. <!-- SOURCE: transcript/official_aligned.json#140:3 --> <!-- SOURCE: studio_next/scripts/map_cities.py --> <!-- SOURCE: studio_next/public/data/map_chicago.json --> <!-- SOURCE: studio_next/public/data/map_new_york.json --> <!-- SOURCE: studio_next/public/data/map_philadelphia.json --> <!-- SOURCE: studio_next/public/data/map_baltimore.json --> <!-- SOURCE: studio_next/public/data/map_boston.json --> <!-- SOURCE: ../Paper/chapters_src/11_the_containment_pullman_redlining_and_th.txt#the-optimization-redlining-as-the-containment-field-1934 -->

Oral Argument (104:19)
<!-- VISUAL: chat -->
[clip:c35_roberts_prelogar_20_million]

Emmanuel Theodore (105:26)
<!-- VISUAL: bug:BUG-03 -->
Roberts put the number at more than twenty million. He asked whether even wider lawful use would matter. Prelogar said no. That exchange explains why Roberts stays squarely in play. Heller page six twenty-nine hinged on lawful public choice, and respondents ask him to zero it out through the undefined common-use bug. <!-- SOURCE: transcript/official_aligned.json#142:19-143:1 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> The patch sets national lawful possession as a binding floor that states can never override. Right behind Roberts, Thomas sets a trap on eighteen ninety-three Florida.

Oral Argument (105:56)
<!-- VISUAL: chat -->
[clip:c36_thomas_prelogar_florida_1893]

Emmanuel Theodore (106:32)
<!-- VISUAL: bug:BUG-06 -->
Let's remember that Florida eighteen ninety-three question when Patterson returns for rebuttal. It points straight at the Court's missing filter for racially discriminatory historical laws. <!-- SOURCE: analysis/precedent_bugs.md#bug-06 --> Next, Sotomayor raises registered machine-gun counts.

Oral Argument (106:44)
<!-- VISUAL: chat -->
[clip:c37_sotomayor_prelogar_mg_count]

Emmanuel Theodore (107:36)
<!-- VISUAL: bug:BUG-09 -->
Let's check those counts, straight from the freeze loophole we saw with Gorsuch and Sauer. Press reports of a twenty sixteen ATF records response put the registry near one hundred seventy-six thousand civilian-transferable pre-eighty-six machine guns, alongside roughly three hundred thousand post-eighty-six restricted guns held by government agencies, police, or dealers. Congress froze that civilian pool in May nineteen eighty-six. <!-- SOURCE: research/platform_and_nfa.md#5-machine-guns-under-federal-law --> Sotomayor was showing how hard common use is to measure. Counting a federally frozen pool exposes Heller's common-use bug again, and leaving Caetano's concurrence non-binding keeps the math broken whenever machine guns come up. The patch adopts Justice Alito's Caetano framework as a holding and excludes government-frozen supply from common-use math. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-09 --> Now hear Kagan test a narrower off-ramp in her questioning.

Oral Argument (108:10)
<!-- VISUAL: chat -->
[clip:c38_kagan_prelogar_regulate_wazoo]

Emmanuel Theodore (110:33)
<!-- VISUAL: bug:BUG-05 -->
Kagan just asked Prelogar to react to a narrower possibility: telling Connecticut to drop the categorical possession ban while still regulating these rifles heavily. That was a bench question testing a boundary; neither Kagan nor Roberts signaled a vote there. <!-- SOURCE: analysis/justice_map.md#justice-kagan --> Let's watch two logical flaws in Prelogar's pushback. First, warning that requiring possession-ban analogues causes doctrinal trouble is an appeal to consequences. Adverse consequences alone never disprove a legal rule, while Rahimi consistency remains a separate doctrinal test. <!-- SOURCE: analysis/fallacies.md#f7--appeal-to-doctrinal-consequences --> Second, treating lower mass-shooting deaths during the nineteen ninety-four federal ban as causal proof overstates the evidence. DOJ's verified two thousand four Koper evaluation concluded a renewed ban's effect was likely small at best and perhaps too small for reliable measurement. It pointed to large-capacity magazines as the stronger factor, and later mass-shooting studies stay disputed on method. <!-- SOURCE: research/history_2a.md#76-what-the-federal-ban-did-the-doj-funded-koper-evaluations--verified-2004-report-read --> The patch enforces Bruen's burden floor against categorical home bans while testing lesser regulations individually on their own historical record. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-07 -->

Emmanuel Theodore (128:30)
<!-- VISUAL: statutes -->
She says you can still get an AR-style rifle if you take away the features. Let's look at who that hurts. A Harvard and Northeastern survey in the Annals of Internal Medicine estimates that eleven point two million adults became new gun owners from twenty twenty-one through twenty twenty-four. Almost half were women. Almost half were Hispanic or people of color. In twenty twenty-one, almost eighty-seven percent of gun retailers surveyed by the industry's trade group said more Black women were buying guns. Both counts cover every kind of gun. Now let's add these bans. Connecticut lets earlier owners keep rifles that newcomers can't buy. Both laws also list the telescoping stock, the part that fits a rifle to a smaller person. So the newest owners run into a date line, and smaller shooters lose the part that helps them. That is racism, sexism, and ableism working through one law.

Emmanuel Theodore (00:00)
Who needs an AR-fifteen? Why so many rounds? Why so much power? Each question assumes the state will come and protect you. That assumption comes from a privileged position. On September eleventh, eighteen fifty-one, under the Fugitive Slave Act of eighteen fifty, Maryland slaveholder Edward Gorsuch came with a deputy United States marshal and slave catchers to the Christiana, Pennsylvania farmhouse of William Parker, formerly enslaved, living free, to recapture four men who had escaped his plantation. Parker refused. His wife Eliza sounded a horn. Dozens of free Black neighbors, joined by some white Quakers, came armed. Gorsuch was killed, the marshal fled, and the four men escaped to Canada. The federal government charged forty-one people with treason. The first defendant was acquitted after about fifteen minutes, and the rest of the charges were dropped. The government was the danger. A rifle with more than three rounds would have helped the people defending their freedom. My ancestors would have loved an AR-fifteen in eighteen oh two, when Napoleon sent an army to take Saint-Domingue back. Both days called for those rounds.

Oral Argument (111:34)
<!-- VISUAL: chat -->
[clip:c39_kavanaugh_prelogar_40_states]

Emmanuel Theodore (113:20)
<!-- VISUAL: bug:BUG-08 -->
Justice Kavanaugh noted in his Snope statement that AR-fifteens are legal in forty-one of the fifty states, while at argument the lawyers and justices cited about forty states allowing them and roughly eleven prohibiting them depending on how bans are counted. <!-- SOURCE: factcheck/claims.csv#C001 --> That national map exposes both the missing scope in common use and a decade-old open ticket left unpatched since Friedman. The patch codifies national scope for common use and resolves the circuit split now. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-08 --> Now hear Jackson and Prelogar on the M-sixteen's selective-fire switch.

Oral Argument (113:47)
<!-- VISUAL: chat -->
[clip:c40_jackson_prelogar_m16_button]

Emmanuel Theodore (115:35)
<!-- VISUAL: bug:BUG-01 -->
[emphasis] There is the military-use bug and the Staples-Heller split in one sentence: It is identical to the M-sixteen except for the selective-fire button. <!-- SOURCE: transcript/official_aligned.json#155:22 --> We have tracked this pair from Sotomayor's M-sixteen clip through Alito's Garand record and Jackson's ancestry question, and stepping around machine guns drives every visit. Concede the history openly. As firearms histories recount, the original AR-fifteen began as a select-fire military design in the late nineteen fifties before Colt introduced the civilian semiautomatic Sporter around nineteen sixty-three to sixty-four. <!-- SOURCE: research/platform_and_nfa.md#1-origin-of-the-ar-15 --> Calling the selective-fire switch a minor button erases the exact mechanical dividing line in federal law and Supreme Court precedent. Staples separated one shot per trigger pull from automatic fire. Federal law defines a machine gun by firing multiple shots automatically from one trigger function. <!-- SOURCE: factcheck/claims.csv#C067 --> Logically, sharing physical features never puts two weapons in the same legal class. Prelogar's best reply is that aimed semiautomatic fire still delivers high lethality. As a first step, we should promote Justice Kavanaugh's Snope statement into a holding, making select-fire capability the boundary, and cite Staples. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 --> <!-- SOURCE: analysis/precedent_bugs.md#bug-10 --> Now hear Jackson's final exchange with Prelogar.

Emmanuel Theodore (132:23)
<!-- VISUAL: bug:BUG-01 -->
Let's hold onto two remaining claims from Prelogar and Justice Jackson's M-sixteen close. First, Prelogar said bump stocks match a machine gun's rate of fire. In Garland versus Cargill, Justice Alito wrote that Congress can amend the law to cover bump stocks, and commenters in the Justice Department's twenty eighteen Final Rule record noted bump stocks impede accuracy. Second, Prelogar and Jackson pivoted to accurate semiautomatic fire, the exact trait shared by the fixed-stock Mini-fourteen from our first clip, left off Connecticut's named list and banned by name in Cook County. The select-fire line from Staples is step one. Parity is the full fix.

Oral Argument (116:41)
<!-- VISUAL: chat -->
[clip:c41_jackson_prelogar_duly_enacted]

Emmanuel Theodore (118:26)
<!-- VISUAL: bug:BUG-03 -->
Two final exploits appear right before rebuttal, both running through the missing scope of common use. Jackson stresses striking down a duly enacted statute reflecting community will, and Prelogar warns against consumer choices in one state binding another. <!-- SOURCE: transcript/official_aligned.json#158:2 --> Logic exposes both gaps. Enacting a local ban fails to prove an arm is uncommon without circularity. Democratic enactment fails to prove constitutionality because judicial review exists to test duly enacted laws against the Constitution. Jackson can fairly answer that she was voicing institutional caution and federalism concerns. The patch defines common use nationally so local bans never validate themselves. <!-- SOURCE: analysis/fallacies.md#f6--circularity-from-a-local-ban-to-local-uncommonness --> <!-- SOURCE: analysis/fallacies.md#f11--democratic-enactment-as-constitutional-evidence --> <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

<!-- SEG 06 · Rebuttal -->
Emmanuel Theodore (119:07)
<!-- VISUAL: chat -->
Now Peter Patterson steps up for rebuttal. Let's listen closely when he answers Justice Thomas on eighteen ninety-three Florida.

Oral Argument (119:14)
<!-- VISUAL: chat -->
[clip:c42_patterson_rebuttal]

Emmanuel Theodore (121:36)
<!-- VISUAL: bug:BUG-03 -->
[emphasis] Let's check Patterson's opening line first. Calling the AR-fifteen the second-best-selling firearm for a decade is shorthand for tens of millions of lawful owners. Still, as a matter of logic, ordinal sales rank alone fails to prove constitutional protection. <!-- SOURCE: analysis/fallacies.md#o3--sales-rank-treated-as-constitutional-coverage --> That is another symptom of leaving common use without a defined unit.

Emmanuel Theodore (121:55)
<!-- VISUAL: bug:BUG-06 -->
Now unpack the racial-disarmament record Patterson touched briefly at the end, keeping every source qualification intact. <!-- SOURCE: analysis/pro2a_audit.md#b8--racial-history-was-raised-but-late-and-with-limited-specificity --> From the colonial era forward, American arms law tracked who held trust and who faced disarmament. Standard statute reprints cite a sixteen thirty-nine Virginia law ordering all persons except negroes to be provided with arms, and historians point to South Carolina's seventeen forty Negro Act disarming enslaved people after the Stono Rebellion. The federal Uniform Militia Act of seventeen ninety-two, quoted in Heller, enrolled every free able-bodied white male citizen and required a musket. After Nat Turner's eighteen thirty-one rebellion, as Justice Thomas recounted in McDonald, Southern legislatures tightened arms bans and licensing rules against free Black people. North Carolina's eighteen forty act was upheld by the same court that decided Cook County's affray case State versus Huntly a year earlier. In Dred Scott in eighteen fifty-seven, Chief Justice Taney listed keeping and carrying arms among the privileges citizenship would bring, and treated that whole bundle of rights as a reason to deny Black citizenship. <!-- SOURCE: research/history_2a.md#part-4-antebellum-17921860 -->

Emmanuel Theodore (122:51)
<!-- VISUAL: history:contested_bogus -->
One part of this history is hotly contested by scholars. Carl Bogus and Carol Anderson argue Madison drafted the Second Amendment partly to reassure Virginia slaveholders that Congress would leave slave patrols intact. Critics push back hard. Answering a popular version of the thesis in twenty thirteen, Paul Finkelman argued states already ran patrols under their own police power, and other critics note that no drafting record ties the text to patrols while Northern states pressed the same right for different reasons. That thesis remains an active scholarly dispute. <!-- SOURCE: research/history_2a.md#34-the-bogus-slave-patrol-thesis--contested -->

Emmanuel Theodore (123:20)
<!-- VISUAL: bug:BUG-06 -->
Reconstruction and Jim Crow are well-documented history. As McDonald quotes, Mississippi's eighteen sixty-five Black Code barred any freedman, free negro, or mulatto from keeping or carrying firearms, dirks, or Bowie knives without a county license. Congress answered with the eighteen sixty-six Freedmen's Bureau Act and the Fourteenth Amendment. Senator Jacob Howard introduced it as securing the personal right to keep and bear arms. <!-- SOURCE: research/history_2a.md#part-5-reconstruction-18651886 --> Then came facially neutral Jim Crow laws enforced unequally, including Florida's eighteen ninety-three repeating-rifle statute. In Watson versus Stone in nineteen forty-one, the Florida Supreme Court discharged Mose Watson on narrow statutory grounds, with Watson's race unstated. Concurring specially, Justice Rivers Buford wrote that the eighteen ninety-three and nineteen oh one act targeted Black laborers in turpentine and sawmill camps. He cited camp homicides too, and added it was never enforced against white men, while candidly noting he had no statistics. <!-- SOURCE: research/history_2a.md#61-facially-neutral-laws-unequal-enforcement-florida-18931901--verified --> Archival work sharpens the picture. Andrew Willinger's Wilmington, North Carolina study covered eighteen seventy-nine to nineteen oh eight. Eighty percent of concealed-carry prosecutions involved Black defendants in a county roughly fifty to sixty percent Black. On the other hand, historian Brennan Rivas's study of Texas's eighteen seventy-one carry law reported broad early enforcement before racial disparity surfaced in the eighteen nineties. And historians recount that after armed Black Panthers conducted open-carry patrols in Oakland and protested at the California Capitol in nineteen sixty-seven, California enacted the Mulford Act banning loaded public carry. <!-- SOURCE: research/history_2a.md#62-north-carolina-1879-concealed-carry-law-hard-enforcement-data--verified-draft-article-read --> <!-- SOURCE: research/history_2a.md#73-black-panthers-and-the-mulford-act-1967--secondary -->

Emmanuel Theodore (124:51)
<!-- VISUAL: bug:BUG-06 -->
Let's notice the exact boundary here. Cook County's ordinance and Connecticut's statute are facially neutral modern laws — Connecticut rewrote its ban in twenty thirteen after Sandy Hook — with zero racial motive alleged in the briefs. The racial record governs Bruen's historical filter. In Bruen, the Court noted a handful of enforcement examples all involved Black defendants targeted for selective or pretextual enforcement. It called them too slender a reed, yet announced no filtering rule. That left discriminatory laws free to enter the dataset as tradition. Here is our proposed patch, which goes beyond existing holdings. Any historical law whose text or proven enforcement targeted a racial class cannot supply the "why" for a modern restriction.

<!-- SEG 07 · What Both Sides Got Wrong -->
Emmanuel Theodore (125:35)
<!-- VISUAL: audit_both -->
Before we walk the full bug tracker, check what both sides got wrong at the podium. A real code review runs the same compiler on both branches.

Emmanuel Theodore (125:46)
<!-- VISUAL: audit_both -->
On the States' branch, four core failures stand out under formal logic. First, moving the predicate: Prelogar said hunting rifles potentially pierce Kevlar too, and a five-round AR-fifteen stays banned. Second, handgun special pleading: commonplaceness vanishes for AR-fifteens and returns to save handguns. Third, shrinking the selective-fire switch erases the statutory and Staples line between semiautomatics and machine guns. Fourth, invoking self-protection either lets a majority vote away a right or turns the Second Amendment against itself. Let's add firing-frequency substitution, testing unusual as design, local circularity, democratic pedigree, consequences, and nineteen ninety-four correlation. Under the strict peaceful-possession test, their wider record of carry, sale, and later machine-gun laws narrows down to two slungshot laws out of ninety-one citations. <!-- SOURCE: analysis/fallacies.md#10-line-summary -->

Emmanuel Theodore (126:26)
<!-- VISUAL: audit_both -->
Now let's run the same compiler on the challengers' branch. They made three weak inferences: equating aggregate handgun murders with intrinsic lethality, Sauer's multi-shooter Boston Massacre analogy, and Patterson's sales-rank leap in rebuttal. Our logic audit flagged five more issues on their side. First, transferring broad-class popularity automatically to day-one weapons. Second, accepting Gorsuch's dual-use framing without guarding against dropping Caetano's stun gun if made mandatory. Third, treating frozen machine-gun uptake as voluntary rejection. Fourth, isolating features without testing how they combine. Fifth, treating every empirical distinction as forbidden balancing. <!-- SOURCE: analysis/pro2a_audit.md#10-line-summary -->

Emmanuel Theodore (127:06)
<!-- VISUAL: audit_both -->
And the challengers dropped five costly balls. Patterson gave four shifting answers on day-one common use instead of a national safe harbor with a step-two fallback. Sauer initially brushed past Alito's historical fallback before returning to it later with Barrett, and he lacked an organized analogue inventory like our scorecard. Counsel leaned on raw ownership numbers without uniting Staples, trigger function, and civilian rifle lineage against Jackson's military-ancestry questions. Sauer met Jackson's body-armor claim with aggregate handgun totals instead of cartridge physics and statutory silence on muzzle energy and armor. And Sauer buried a decisive Reconstruction self-defense argument inside a broken Boston Massacre analogy. <!-- SOURCE: analysis/pro2a_audit.md#the-five-most-costly-dropped-balls-ranked --> The logical errors on both sides are checkable in Lean, while the empirical and record claims stand or fall on real-world sources.

<!-- SEG 08 · The Bug Tracker -->
Emmanuel Theodore (127:46)
<!-- VISUAL: bug:tracker_overview -->
[emphasis] Now let's put the full bug tracker on the table. [pause:800ms] Justices, in Rahimi page seven forty-one, Justice Jackson looked at two years of post-Bruen confusion and wrote one candid line. In my view, the blame may lie with us, not with them. <!-- SOURCE: research/primary_sources.md#25-united-states-v-rahimi-602-us-680-2024 --> That sentence is the spine of this review. Cook County and Connecticut wrote bans, yet they ran exploits against ten open bugs inside your own opinions. Three critical bugs decide this case. Four high-priority bugs drove the circuit rulings under review. Three more are technical debt. Let's walk all ten in order, bug one through bug ten. For each bug, we name where it lives, how it was exploited, and the exact patch. Every patch is our proposal unless I name an existing holding. <!-- SOURCE: analysis/precedent_bugs.md -->

Emmanuel Theodore (128:36)
<!-- VISUAL: bug:BUG-01 -->
Bug one, critical: military use returns true and false for the same input. Where does it live? Miller in nineteen thirty-nine tied its short-barreled shotgun ruling to ordinary military equipment and militia efficiency. Heller stepped around machine guns, calling a reading of Miller that might protect them startling, then remarked in dicta that weapons most useful in military service, M-sixteen rifles and the like, may be banned. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.624,627-628 --> The code never states which branch wins or what "and the like" covers. How was it exploited? In Bevis versus Naperville, the Seventh Circuit used that clash to push military-style rifles outside Arms entirely. At argument, Prelogar called the AR-fifteen identical to the M-sixteen except for the selective-fire button, and Jackson asked if it started automatic. Here is the first step. Concede the AR-fifteen's military lineage openly. Name the line Heller left unstated, drawn in Staples and in Justice Kavanaugh's Snope statement: select-fire capability, the federal machine-gun line. Semiautomatic rifles and handguns are distinct from automatic firearms such as the M-sixteen. Promote that statement into a binding holding, clearing the ground for parity. <!-- SOURCE: analysis/precedent_bugs.md#bug-01 -->

Emmanuel Theodore (129:44)
<!-- VISUAL: bug:BUG-02 -->
Bug two, critical: operator precedence in dangerous and unusual is undefined. It starts in Heller page six twenty-seven, which spoke of dangerous and unusual weapons without pinning down the connector, while Caetano's per curiam left the conjunctive reading inside Justice Alito's two-justice concurrence. With neither the connector nor unusual nailed down, the Second Circuit in Grant upheld Connecticut's ban as targeting unusually dangerous weapons, and Prelogar opened argument with that exact phrase. Justice Jackson then asked whether unusual can mean technical design and capabilities, and Prelogar said yes. Let's check the logic: given that a handgun is dangerous and protected by Heller, turning AND into OR breaks Heller's handgun holding, and assuming every firearm is dangerous, an OR rule empties protection altogether. The fix is clean. I'd ask the Court to hold the test conjunctive: a weapon must be both dangerous and unusual. Unusual would then mean the negation of common lawful use. Strike unusually dangerous as a substitute test. <!-- SOURCE: analysis/precedent_bugs.md#bug-02 -->

Emmanuel Theodore (130:40)
<!-- VISUAL: bug:BUG-03 -->
Bug three, critical: common use has no unit, no denominator, and no scope. Heller protected arms typically possessed by law-abiding citizens for lawful purposes. Justice Alito's Caetano concurrence cited two hundred thousand stun guns. Justice Kavanaugh wrote in his Snope statement at page nine eighty-two that Bruen and Rahimi left common use undisturbed. Yet the Court never defined how to run the function. Rifles, owners, or share of adults? Nationally or locally? Possession or defensive firing? Three exploits hit this bug. Assuming a local ban drives local lawful possession to zero, counting locally after a ban makes every ban self-validating, and Cook County banned these rifles in nineteen ninety-three. Sotomayor substituted firing frequency for possession and set eighteen million owners against two hundred seventy-seven million people. And Kagan pressed day-one ownership while Patterson shifted four ways. To close this gap, define common use as national lawful possession. Rarity created by the challenged ban or by federal freezes would not count. State that defensive-firing frequency is irrelevant, just as Heller protected handguns without counting shootings. Genuinely new day-one arms would go to Bruen step-two history. <!-- SOURCE: analysis/precedent_bugs.md#bug-03 -->

Emmanuel Theodore (131:47)
<!-- VISUAL: bug:BUG-04 -->
Bug four, high priority: the base date is unresolved. Is it seventeen ninety-one or eighteen sixty-eight? Bruen acknowledged an ongoing scholarly debate over whether seventeen ninety-one or eighteen sixty-eight controls, and left it open. Rahimi footnote one left it open a second time. A free start date lets litigants shop across centuries. At argument, respondents leaned heavily on late-nineteenth- and twentieth-century laws, and our ninety-one-law scorecard shifts at the margins by window. Let's notice the punchline: every state and federal machine-gun ban from nineteen twenty-five to nineteen thirty-four falls outside both dates. The remedy is simple: decide the date. Either answer shrinks the record states can invoke and stops century-shopping. <!-- SOURCE: analysis/precedent_bugs.md#bug-04 -->

Emmanuel Theodore (132:32)
<!-- VISUAL: bug:BUG-05 -->
Bug five, high priority: historical analogy accepts any level of generality. Bruen pages twenty-nine and thirty set how and why and asked for a representative analogue, never a twin. Rahimi said the Amendment is never trapped in amber. In their Rahimi concurrences, Justice Barrett warned about level of generality, and Justice Jackson called the method unsettled. Without a ceiling on why or a floor on how, any ban finds an analogue. Let's look at the exploit. The Second Circuit in Grant assumed coverage and upheld Connecticut's ban through carry, sale, and misuse rules. Auditing all ninety-one cited laws leaves only two strict possession-ban analogues: two eighteen forty-nine slungshot laws, zero firearms. And Gorsuch pressed Prelogar on whether her outlier test could have regulated the Colt revolver on arrival. Close this bug with two guardrails: require possession-ban analogues at least as heavy as the modern law for any possession ban — carry and sale rules can never license a felony home ban — and cap the generality of why so public safety never swallows the right. <!-- SOURCE: analysis/precedent_bugs.md#bug-05 -->

Emmanuel Theodore (133:37)
<!-- VISUAL: bug:BUG-06 -->
Bug six, high priority: racially discriminatory laws are never filtered out of tradition. You can trace the gap straight to Bruen, where the Court noted a handful of enforcement examples all involved Black defendants targeted for selective or pretextual enforcement, called them too slender a reed, and announced no rule. Without a filter, laws written or enforced to disarm a racial class keep slipping toward the historical record. The wider nineteenth-century Bowie-knife era includes explicit racial possession laws like North Carolina eighteen forty and Mississippi's eighteen sixty-five Black Code, outside the opened Connecticut appendices, sitting alongside Florida's eighteen ninety-three Winchester law discussed in Watson versus Stone, which Thomas raised and Patterson answered in rebuttal. Our proposed fix — and I want to be upfront that it is our proposal, outside current holdings — draws on Reconstruction history: Congress answered Black Code disarmament through the Freedmen's Bureau Act and the Fourteenth Amendment debates. Under that proposal, any historical law whose text or proven enforcement targeted a racial class cannot supply the "why" for a modern restriction. <!-- SOURCE: analysis/precedent_bugs.md#bug-06 -->

Emmanuel Theodore (134:42)
<!-- VISUAL: bug:BUG-07 -->
Bug seven, technical debt: hard-coded exceptions without individual historical tests. Heller pages six twenty-six and six twenty-seven listed presumptively lawful measures: bans for felons and the mentally ill, sensitive places, and commercial sale conditions. Footnote twenty-six called those only examples and left the list open-ended. That leaves an unanchored list of exceptions with an open extension clause. When Justice Barrett pressed Patterson on schools at argument, Patterson first said the issue was outside the case before giving a qualified yes, showing how unclear the boundaries remain. To clean up this debt, require every listed exception and any proposed extension to pass Bruen on its own historical record, replacing guesswork with one uniform rule. <!-- SOURCE: analysis/precedent_bugs.md#bug-07 -->

Emmanuel Theodore (135:27)
<!-- VISUAL: bug:BUG-08 -->
Bug eight, high priority: the ticket has been open for a decade. Back in twenty fifteen, in Friedman versus Highland Park, Justice Thomas, joined by Justice Scalia, dissented from denial of review on an AR-fifteen ban. Ten years later, in Snope versus Brown, the Court denied review again, and Justice Kavanaugh wrote in his statement on page nine eighty-three that the Court should and presumably will address the AR-fifteen issue in the next Term or two. That is a known defect, acknowledged in print by the maintainers, left unpatched for ten years while the First, Second, Fourth, and Seventh Circuits upheld bans. This case is the fix. Resolve bugs one through five in one opinion right now, so the next ban cannot route around the ruling. <!-- SOURCE: analysis/precedent_bugs.md#bug-08 -->

Emmanuel Theodore (136:17)
<!-- VISUAL: bug:BUG-09 -->
Bug nine, technical debt: Caetano left its key doctrinal test outside the majority opinion. Its per curiam opinion, with no noted dissent, reaffirmed coverage for modern arms, rejected a warfare-utility limit, and sent the case back. Yet the conjunctive reading of dangerous and unusual and the two-hundred-thousand stun-gun count stayed inside Justice Alito's concurrence, joined only by Justice Thomas. A two-justice concurrence binds no circuit court as a majority holding, even though Patterson and Sauer both leaned on it at argument. Promote Justice Alito's Caetano framework into a binding holding of the Court. <!-- SOURCE: analysis/precedent_bugs.md#bug-09 -->

Emmanuel Theodore (136:57)
<!-- VISUAL: bug:BUG-10 -->
Bug ten, technical debt: the same object carries two conflicting descriptions in your own reports. In Staples versus United States in nineteen ninety-four, the Court described the AR-fifteen plainly as a civilian semiautomatic rifle firing one shot per trigger pull, adding that such guns have been widely accepted as lawful possessions. Fourteen years later, Heller tried to wall off machine guns by grouping M-sixteen rifles and the like for exclusion without reconciling Staples. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.627-628 --> At argument, that split let states and justices treat a civilian semiautomatic rifle as a military machine gun with a cosmetic switch. As a first step, we should pull the two opinions together: cite Staples in describing the arm and adopt select-fire capability as the holding line that reconciles Heller. That closes all ten issues in the tracker. <!-- SOURCE: analysis/precedent_bugs.md#bug-10 -->

<!-- SEG 09 · Where the Court Is Headed -->
Emmanuel Theodore (137:47)
<!-- VISUAL: justice_map -->
So where is the Court headed? Let's take everything in this next section as a prediction — a read of the questions and doctrinal hooks ahead of a twenty twenty-seven ruling. <!-- SOURCE: analysis/justice_map.md#bench-count -->

Emmanuel Theodore (137:57)
<!-- VISUAL: justice_map -->
Right now this looks like five to four to strike down the categorical possession bans, with a real chance of six to three. Four justices looked firmly on the strike side. Justice Thomas kept driving the burden to Bruen step two and asked Prelogar for even one eighteenth- or nineteenth-century American ban on owning a firearm in the home. Justice Alito walked through the M-one Garand lineage and pressed Prelogar on handgun lethality until she had no study to cite from the podium. Justice Gorsuch asked whether a linear-descendant test makes more sense than raw counts, and pressed Prelogar on whether her outlier theory could have regulated the Colt revolver when it arrived. And Justice Kavanaugh kept pulling the argument back to Heller's handgun holding, pointed to the roughly forty states where these rifles stay legal, and made sure magazines stayed out of the case. <!-- SOURCE: analysis/justice_map.md#summary-table -->

Emmanuel Theodore (138:39)
<!-- VISUAL: justice_map -->
On the other side, three justices sounded ready to uphold the bans. Justice Sotomayor focused on mass-casualty capability, military similarity to the M-sixteen, and the small share of Americans who own these rifles. Justice Jackson questioned why consumer popularity should settle a constitutional rule, asked whether unusual can refer to design and technical capabilities, and stressed the weight of striking down a duly enacted law. Justice Kagan sounded closer to uphold too — she asked Sauer why states could never ban a super-dangerous weapon on its own terms — yet her late question asking Prelogar about regulating these rifles heavily without banning home possession left a narrow off-ramp in sight. <!-- SOURCE: analysis/justice_map.md#summary-table -->

Emmanuel Theodore (139:07)
<!-- VISUAL: justice_map -->
That puts Justice Barrett and Chief Justice Roberts right in the middle. Barrett seemed to lean toward striking the categorical bans. Inside her how-and-why question to Sauer, she noted that treating broad public safety as the why swallows the Second Amendment, and she pressed Prelogar both on the missing American home-possession analogues and on how her test avoids colliding with Heller's handgun holding. What could still pull Barrett toward upholding them is a solid domestic possession-ban analogue, or a clean line separating AR-fifteens from semiautomatic handguns without turning dangerousness alone into a veto. On the challenger side, she wants to see concrete, lawful tools left for legislatures alongside our two-of-ninety-one scorecard. Chief Justice Roberts is the hardest read — the swing between five to four and six to three. He exposed Patterson's shifting answers on a nineteen ninety ban, poked a hole in Sauer's Boston Massacre analogy with one question about how many shooters were there, and then asked Prelogar whether even wider lawful ownership would matter at all. To land Roberts cleanly, the Court needs a workable common-use rule — national safe harbor plus step-two history for genuinely new arms — paired with an honest answer to lone-shooter novelty that still holds Bruen's burden floor. <!-- SOURCE: analysis/justice_map.md#bench-count -->

<!-- SEG 10 · Closing — The Patch Request -->
Emmanuel Theodore (140:02)
<!-- VISUAL: closing -->
[emphasis] Justices, let me close directly to the nine of you. [pause:800ms] You maintain this code. These ten bugs live inside your own opinions, and the biggest ones trace back to one habit: stepping around machine guns. The States found those gaps, and the bans in front of you ran straight through them. <!-- SOURCE: analysis/precedent_bugs.md#patch-request-closing-of-the-video-in-emmanuels-register -->

Emmanuel Theodore (140:19)
<!-- VISUAL: closing -->
Everything audited across these two hours rests on one constitutional principle. The Second Amendment limits government power. Heller and McDonald hold that it secures a pre-existing individual right with self-defense as its central component. In Heller, this Court wrote that, quote, when the able-bodied men of a nation are trained in arms and organized, they are better able to resist tyranny. <!-- SOURCE: research/opinions/heller_554us570.pdf#p.598 --> The Court wrote that sentence in two thousand eight and has never built a test on it. <!-- SOURCE: research/opinions/mcdonald_561us742.pdf#p.888,890,919,932 --> <!-- SOURCE: research/opinions/rahimi_602us680.pdf#p.722 --> <!-- SOURCE: research/opinions/caetano_577us411.pdf --> <!-- SOURCE: research/opinions/bruen_597us1.pdf --> <!-- SOURCE: research/opinions/snope_605us_orders.pdf --> Let's remember that older root behind the word power: potis, tied to lord and master. Holding capacity without asking another's permission separates a free citizen from a subject. Reconstruction proved why that matters when the state fails to protect or turns against its own citizens. Freedpeople targeted by Mississippi's eighteen sixty-five Black Code. Prisoners killed at Colfax in eighteen seventy-three and militiamen murdered at Hamburg in eighteen seventy-six. Black citizens facing unequal enforcement in Wilmington and under Florida's eighteen ninety-three license law. <!-- SOURCE: analysis/live_notes.md#n6--thesis-statement-for-the-video --> <!-- SOURCE: research/history_2a.md#the-defensible-version-of-the-thesis --> I'd test any arms law by what it removes from law-abiding citizens when the state owes them no general constitutional duty to protect them outside custody.

Emmanuel Theodore (141:22)
<!-- VISUAL: closing -->
[emphasis] Close these ten issues in Khaya and Grant. I'd ask you to define the terms: hold dangerous and unusual conjunctive, and anchor common use in national lawful possession, excluding rarity the government created. Pick the date: seventeen ninety-one or eighteen sixty-eight. And I'd ask you to hold that a home-possession ban requires possession-ban analogues of equal burden, keeping real legislative tools intact against dangerous individuals and criminal misuse. As a first step, we should name the line: select-fire capability separates protected civilian semiautomatics from machine guns, and cite Staples alongside Heller. That opens the door to the full fix. These contradictions clear only when the Court stops stepping around machine guns and brings parity back into the Second Amendment test. [pause:800ms] Review your own code. Code review complete. <!-- SOURCE: analysis/precedent_bugs.md#patch-request-closing-of-the-video-in-emmanuels-register --> <!-- SOURCE: research/opinions/heller_554us570.pdf#p.598,624,627-628 -->
