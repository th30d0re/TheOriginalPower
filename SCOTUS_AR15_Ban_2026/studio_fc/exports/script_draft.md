# Argument Studio — script draft

> Justice Jackson · 1:26:01 · p. 104:17
> No, I understand what the line is. I'm talking about the operation of the gun. We -- I see the line. The line is we have semiautomatic handguns on one side, and we have automatic machine guns on the other side. And the question is, which bucket does this gun properly fit into? And I think you would have to -- you -- you said in response to Justice Kavanaugh it has something to do with common use. But, actually, isn't it about the way in which the gun operates, the effect of it in -- in use, how it is designed? Why wouldn't all those things make this closer to a machine gun, which you agree can be banned, than a handgun?

> General Sauer (U.S., supporting challengers) · 1:26:38 · p. 105:7
> Because it is in common use for lawful purposes. There are very few machine guns being held by law-abiding citizens for lawful purposes. There are tens of millions of AR-15 and similar rifles.

## Dangerous AND unusual

Kind: holding | Mode: pause-tape | In: 5205 (1:26:45) | Out: 5215 (1:26:55)

“…the historical tradition of prohibiting the carrying of ‘dangerous and unusual weapons.’”

Cite: District of Columbia v. Heller, 554 U.S. 570, 627 (2008)

Refs: 

---

> Justice Jackson · 1:26:47 · p. 105:12
> Thank you.

> Chief Justice Roberts · 1:26:48 · p. 105:13
> Thank you, General. Ms. Prelogar.

## If “and” becomes “or,” Heller breaks.

Kind: theorem | Mode: pause-tape | In: 5217 (1:26:57) | Out: 5229 (1:27:09)

Heller:   ¬Prot(a) ↔ D(a) ∧ U(a)
Rewrite:  ¬Prot(a) ↔ D(a) ∨ U(a)
Fact:     D(handgun) ∧ Prot(handgun)
∴ rewrite ⇒ ¬Prot(handgun)  ⊥

Cite: Lean: SecondAmendment.or_rewrite_contradicts_heller

Refs: T1

---

> Chief Justice Roberts · 1:26:48 · p. 105:13
> Thank you, General. Ms. Prelogar.

> Ms. Prelogar (Cook County, Connecticut) · 1:26:57 · p. 105:18
> Mr. Chief Justice, and may it please the Court: Our nation's history of arms regulation permits bans on unusually dangerous weapons. For seven centuries, lawmakers have enacted targeted regulations of specific arms that stand apart for their atypical lethality, from launcegays to Bowie knives to machine guns. AR-15 bans fit within that tradition because AR-15s are unusually dangerous. They're designed to allow one shooter to kill as many people as quickly as possible. Even an unskilled gunman can fire hundreds of rounds in minutes. They have immense power, range, and wounding capacity. AR-15s can blast through walls, car doors, and Kevlar vests, and they cause catastrophic wounds, producing blast waves inside the body that can shatter bones and pulverize organs. Those technical capabilities have led to unspeakable tragedies. AR-15-style weapons have been used in the overwhelming majority of the deadliest mass shootings, including in Las Vegas, Uvalde, and Newtown, Connecticut, where a shooter used an AR-15 to murder 20 first-grade students and six teachers at Sandy Hook Elementary. AR-15s also pose extraordinary danger to law enforcement, who are often outgunned and at severe risk because the weapon can penetrate body armor and helmets. Again, the numbers tell the story. AR-15s have disproportionately been used in the deadliest attacks on police officers. Petitioners rely on Heller and Bruen to claim that states are powerless to ban any arm in common use no matter how dangerous it is. But neither of those cases involved a targeted regulation of a specific unusually dangerous arm, so this Court had no need to do a deep dive into this regulatory tradition. And with the issue now squarely presented, Petitioners' test is profoundly ahistorical. Across centuries, many unusually dangerous weapons have been restricted even though they were commonly owned. And Petitioners' rule also contradicts common sense. It would require legislatures to act immediately to ban a weapon or forever lose the right to do so. It would displace the police powers in some states based on the regulatory decisions made in other states. And it would mean that a law's validity could turn entirely on the happenstance of when the law is challenged. No other constitutional right works that way. The Court should reject Petitioners' test. I welcome the Court's questions.

## 2 / 91

Kind: data | Mode: pause-tape | In: 5365 (1:29:25) | Out: 5375 (1:29:35)

historical laws that ban peaceful possession, inside Bruen's windows, race-neutral. Both are 1849 slungshot laws. Neither reached a firearm.

Cite: research/analogue_table.md

Refs: 

---

> Justice Alito · 1:42:13 · p. 122:22
> You -- you know, it's absolutely -- I mean, it's absolutely clear that any rifle is going to be a whole lot more accurate at distance than any handgun. As far as penetrating Kevlar vests, is that also true of ordinary hunting rifles?

> Ms. Prelogar (Cook County, Connecticut) · 1:42:26 · p. 123:3
> I think that hunting rifles potentially are able to penetrate Kevlar vests, but they're, of course, usually inherently limited with respect to capacity and magazine size. So most of them are outfitted with a fixed three- to five-round magazine, and you would never have the potential risk that officers face of having a hundred bullets or more sprayed in a matter of seconds.

## The reason moved. The ban didn't.

Kind: theorem | Mode: pause-tape | In: 6150 (1:42:30) | Out: 6162 (1:42:42)

P1  Penetrates(hunting_rifle)
P2  ¬Banned(hunting_rifle)
P3  Banned(AR15_5rd)
P4  ¬HighCap(AR15_5rd)
∴ ¬(∀a. Penetrates a → Banned a)
∴ ¬(∀a. Banned a → HighCap a)

Cite: Lean: Fallacies.penetration_not_the_predicate, Fallacies.reason_does_not_cover_ban

Refs: F1, C058
