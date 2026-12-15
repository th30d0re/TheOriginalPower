# Outline: Emmanuel's new thoughts (batch 1, 2026-12-03)

Frame: a code review of the Court's own precedent, firm and respectful, ending in patches. Each thread ties his notes to one framework idea and one open bug. Framework references: `research/framework_crosswalk.md` (F §), `research/ch135_port.md` (D#), `analysis/precedent_bugs.md` (BUG-#).

## Thread A: The law sorts rifles by shape
- Notes: 0:04:34, 0:14:30, 0:25:09, 0:55:15, 1:26:47, 1:35:54. Framework: D4, D3. Bugs: BUG-05 (what counts as a historical "why"), BUG-01.
- Argument: the justices keep asking about lethality. The statutes list parts. Kagan asks at 34:5 why one feature is the constitutional line; the statutes answer with stocks, grips and shrouds. Ask for one founding-era or Reconstruction law that banned keeping a gun because of its shape.
- Main turn at 0:04:34. One callback at 0:25:09 on Kagan's word "feature". One short callback at 0:55:15 on "super-dangerous qualities". Fold 0:14:30 and 1:35:54 into these or into Thread D. Do not repeat the Mini-14 in every turn.
- **Corrections he needs (do not write the original versions):**
  - The Mini-14 fires the same cartridge (.223/5.56) and takes detachable magazines, but **uses its own magazines, not AR-15 magazines**. Say "same cartridge, detachable magazine".
  - **Cook County, the lead case, bans the Mini-14 by name** (§ 54-211(7)(A)(xvii)). Connecticut names only the "Ruger Mini-14/5F folding stock model", so a fixed-stock Mini-14 is outside that list. The comparison belongs to Connecticut (*Grant*). Cook County then shows the list growing past the features.
  - "Most or all states copy this" is unproven. Check Massachusetts (Attorney General guidance), Illinois (PICA) and H.R. 3115. Name only what an opened source shows.

## Thread B: Who the banned parts help
- Notes: 0:20:23, 0:25:09, 0:55:15, 0:32:09. Framework: D3 (ergonomics), F § 1.8. Bug: BUG-03 (common use is measured by people's choice).
- Argument: an adjustable stock fits a smaller frame; a grip and a braced rifle help a shaky or injured hand. Patterson says this at 42:18. Use Emmanuel's own story of taking first-time shooters, many of them women, some supporters of bans, who preferred the rifle. Tell it as his experience, never as a statistic. A less controllable gun also raises the risk to bystanders.
- Free-speech parallel: *Heller*, 554 U.S. at 582, compares modern arms with modern forms of communication. The internet makes speech more effective and carries real risk to elections; the right came with it.
- 0:32:09 is ambiguous ("a missed opportunity to state handguns"). Draft the likeliest reading and put the question in STATE.md.

## Thread C: The many, the few, and the date on the receipt
- Note: 0:23:24. Framework: F § 1.10 (the grandfather clause as a temporal proxy), D5. Bugs: BUG-03, BUG-06.
- Argument, part 1: Sotomayor's "minority" line turned around. A very small share of owners commit the crimes; the ban reaches everyone else. **"99.999%" is unverified.** Use a share only if an opened source gives both numbers; otherwise say "the overwhelming majority" and cite what exists.
- Part 2: a ban has two designs. If it exempts current owners, two identical rifles get different legal status because of a date, which raises an equal-protection question (his argument; say that courts usually review date lines leniently). If it exempts nobody, it takes arms already lawfully kept.
- Check which design each law uses: Connecticut's pre-ban registration (§ 53-202d), and Cook County § 54-212(b)–(c). `framework_crosswalk.md` says both exempt pre-ban rifles; **that is not confirmed for Cook County**. If Cook County exempts nobody, the two consolidated cases show both designs side by side.
- Lexington and Concord: state it as history (April 1775, troops sent to seize the colonists' arms and powder). It must not read as a threat to the Court or anyone else.

## Thread D: The handgun distinction
- Notes: 1:24:10, 1:36:36, 1:37:00, 1:38:12, 1:38:50. Framework: F § 1.4 (who is trusted with arms). Bugs: BUG-02, BUG-03.
- Prelogar's answer (116:4) rests on magazines, range and wounding. Test each against real products: pistols with magazines over 20 rounds; an AR-pattern rifle in 9 mm, which fires the Glock 19's round; a pistol in 5.7x28 mm, the round of the P90 and PS90. Her own line, "They come in all kinds of varieties", describes the AR-15 too.
- **Corrections:** 5.7x28 mm is a small high-velocity round first made for the P90; do not call it a standard rifle round. Verify magazine sizes on the makers' pages. Longer barrels raise 9 mm speed somewhat. Concede honestly that a 5.56 rifle wounds differently from a 9 mm pistol, then show the statute does not use that line: it reaches 9 mm AR-pattern rifles (check both laws).
- 1:24:10 (Jackson, police safety): converted pistols are already machine guns and already illegal. That point can also support regulating handguns. Draft it only if it helps, and say why in STATE.md.
- Cut in at sentence ends inside her long answer (5777–5967 s); use the word timings.

## Thread E: "Or" breaks *Heller*
- Note: 1:03:54 ("we should comment on this"). Bugs: BUG-02, BUG-01. Theorem T1.
- Sotomayor at 78:20 says Scalia's historical sources used "or". Answer with respect: if "or" is the test, handguns are dangerous, so *Heller*'s own result fails. Then Sauer's answer on the M-16: "It's not in common use for lawful purposes."

## Already used
- 1:42:26, Prelogar on hunting rifles and Kevlar: in the script already.

## Size
8 to 11 new turns, 30 to 80 seconds each. Where an existing interjection already says it, propose a replacement for that turn instead of adding one beside it.

## His notes, word for word (dictated; expect speech-to-text errors)

**0:04:34** (274.0 s, id `7c0ac1ee-20cb-4a3c-8bfe-131c0f6971d0`)
> Okay, so around here I think the mini fourteen is what I'm gonna keep going to. Um which like can accept the same magazine. Um so I don't understand why the band does not address this, so the band that is being proposed is ineffective. So even if that's something that you'd want to do, it seems peculiar that The ban is in a way that it's more concerned of how the guns look and the feature. And I don't think that there's a historical tradition of guns being banned not for their lethality but how they look. And that's actually what's going on. And that should be the what we should be talking about here.

**0:14:30** (870.5 s, id `a525b5fb-f917-473a-8251-4bd37b7ed273`)
> why is she comparing thr AR-15 to handguns when we should be comparing it to other simiautomatic rifels like the mini-14 that takes the same magazene

**0:20:23** (1223.3 s, id `7517ff5e-b193-42a1-b065-b7c346f709ce`)
> You forget uh here just a sudomayor who AR fifteens really enable and they enable women and those with disabilities to shoot. I'll say this anecdotally. I've taken a lot of people to shoot for the s first time, a lot of women. A lot of people who support or supported AR fifteen bands. Until they shot an AR fifteen and a handgun and I asked them which one would you prefer to shoot and they all point to the AR-15 . Because rifles are easier to shoot. And a rifle that's adjustable and modular and stuff like that can be customized to be even easier to shoot. And you'll see that they attack how easy and how effective an AR-15 is, as if that's not what you need out of a tool. Right? Like the internet is a more effective way of communicating to people, right? Right? Like the First Amendment opens up advertising in a way now where we can affect people in ways that we haven't before, even with voting and stuff like that. That's a real risk to our democracy. Right? That that's that's a risk to our social norms, but it's something that's allowed, right? Because it's innovation in the field of communication You know, we don't necessarily then just strip right away. Like that's not how shit works.

**0:23:24** (1404.5 s, id `02713120-3b6d-4524-b329-770b30425918`)
> We should also mention if we want to talk percentages the percentage of AR fifteen owners that y uh own it lawfully and the percentage of those who commit crimes with it. I think it's like ninety nine point nine nine nine percent of owners are lawful owners. So it's like uh now we're we are talking about tyranny of the m minority. If you want to talk about tyranny of the minority, that's exactly what's going on here. because the minority of AR fifteen owners or um assault rifle owners or um AR fifteen style rifle owners are committing crimes and yet because of the actions of a few that happen to use those particular firearms and mass shooting incidents, um people want to restrict the right of that millions of lawful owners to to own them and and future owners specifically uh because of grandfathering that typically follows MVs. And specifically grandfathering is a big thing to bring up as well, which I'm not sure if I bring up that much yet, but we should definitely bring it up because that's equal protection because the states to ban it are we banning it just future sale are we banning it completely or just banning future sale of it? because if we're just banning future sale of it we have an equal protections problem and if we ban it completely we have a constitutional problem because the last time that was tried in Massachusetts and Lexington it didn't go so well we got a new government.

**0:25:09** (1509.5 s, id `bbcef6b7-076b-48d5-bd1a-1a75bbc74a94`)
> So I think it's very interesting here where Justice Kagan is talking about features, well some makes some more in in and some remains and some circumstances and stuff like that. Why isn't the result what we're actually discussing and the laws that we're actually discussing are features bands that don't have anything to do with the dangerousness for anybody outside of the person actually using it? Because if a let's say a stock is not adjustable and the knife that pulls out just the ball. That only makes the firearm dangerous more dangerous for the owner, right? Like and I guess more dangerous for bystanders because it allows the owner of the firearm to be less accurate with the firearm when using it in an emergency situation because of an arbitrary limitation on cosmetic parts that function and that's mostly gonna affect women and people with disabilities. Those other features are getting banned. It's not caliber level bands we're talking about here. Because as I believe they concede, that's not something that they can do.

**0:32:09** (1929.0 s, id `3a94b97a-c1c5-4ad2-84dd-e84e8f7aaa97`)
> This was a missed opportunity to s state handguns. Shotguns are uh good too, but handguns specifically, as I mentioned earlier, are a big thing here.

**0:55:15** (3315.0 s, id `85c61924-b88a-4c6c-8b8c-df78a0d734bb`)
> I think this is ironic considering that the bands that actually in practice they ban features very dangerous features like adjustable stocks that affect like the pool or pistol grip, um, or hand guards or magazines or and I get at least with magazines you can argue lethality, but for the other feature sets that are used to define a solid weapon in a band, it has nothing to do with lethality. Again, outside of um how dangerous it is for the user intended user to use a firearm, how easy it is for them to use it, and therefore how dangerous is the people who are the not intended targets, but are to the mercy of uh the ability of the tool wielder to be effective.

**1:03:54** (3834.8 s, id `2a6f4f0b-3067-45fe-999c-cba42da3de14`)
> we should comment on this.

**1:24:10** (5050.0 s, id `488aa6ad-e305-439d-b00d-570c550785e4`)
> I have to disagree with Justice Jackson here because you couldn't outfit a handgun like a clock with a switch which can turn into a fully automatic pistol which can do just as much damage if not more than a semi-automatic rifle. And is essentially a machine pistol.

**1:26:47** (5207.9 s, id `724120d2-d9bf-4a99-a5b6-cb2e1551ae60`)
> When I mentioned that Connecticut leaves it off its list, it's not just Connecticut. It's like most states, if not all, that have those um a AR bands because they're copy and paste. We should definitely um look this up. But they all have this limitation in the law. Like Massachusetts does as well. Illinois does as well. They all allow a mini fourteen while blocking AR style firearms, even though they can literally shoot the same magazine. And there are tactical versions of the mini fourteen that can essentially make it bit almost just as um effective. And and again, you still can make an AR-15 . Honestly, you just have to build it from scratch. And there's even devices that allow you to get around the restrictions with minimal effort outside of constructing the firearm itself.

**1:35:54** (5754.3 s, id `2a6414c3-8b01-4a42-bf10-143abea8879e`)
> Magazine size, which again the same magazine convinced that in Mini14 .

**1:36:36** (5796.8 s, id `189aaa83-856f-4fc7-bf92-03bc3a1eb791`)
> That you can explain the difference between um a semi-automatic Glock nineteen, let's say, and a semi-automatic AR fifteen chamber to nine millimeter that shoot the same caliber. You can get them in similar barrel lengths, believe it or not. Like let's say you go with a a Glock seventeen L or something like that versus like an AR fifteen chambered to nine mil with a short barrel that's equally like the size. They shoot the same caliber, but they're gonna be relatively just as lethal. You can actually put a brace on and now a stock on a Glock nineteen or like you get like uh conversion kits and stuff like that. For PDWs. So now we're in that same type of ball game, even though this is a pistol. Or AR pistols specifically, which is what you'd basically have. So what's the difference there?

**1:37:00** (5820.5 s, id `07a1f33a-030d-4a9f-9e62-9110005ab71f`)
> The case that she's making here about varieties and features also actually apply to the AR fifteen ironically.

**1:38:12** (5892.6 s, id `39dde3d3-f181-48d5-89e3-b297ff027548`)
> The most popular semi automatic handguns like the Glock uh nineteen and the SIG P365 both accept magazines that can hold you know, well over twenty or at least twenty one MAG uh rounds. So I'm not sure what she's talking about.

**1:38:50** (5930.8 s, id `caaae335-c4f2-4b3b-9929-8ca1c5495980`)
> What about the FN five seven that shoots uh P ninety rounds, right? Or PS ninety rounds. That's a rifle caliber uh bullet shot by a handgun. And there's other examples of this. You'd have an AR cham chain ridge in nine millimeter, for instance. You'd have a handgun chain ridden fifty AE, right? So like I don't know what she's saying is not lining up with the actual material. Situation with firearms.

**1:42:26** (6146.7 s, id `note-seed`)
> Prelogar concedes hunting rifles penetrate Kevlar; she moves the reason to magazine capacity.

# Batch 2

## Thread F: Where the violence came from
- Note: 1:55:44 (id `824f03ae-ad42-46c7-9268-99cf56901144`, 6944.2 s). Framework: F § 1.7 (the Prohibition Algorithm), F § 1.8 (engineered vulnerability: redlining, lead), `ch135_port.md` on poverty and lead. Bug: BUG-05 (the Court never asks where the "why" came from).
- The moment: Kavanaugh at 138:1 says most gun murders are with handguns, and that *Heller* protected handguns anyway. Prelogar then names old weapon bans.
- Argument: the murders offered as the reason for a ban have causes the government helped make or left in place: the drug war's illegal market, redlining, and lead exposure it knew about. A ban then charges lawful owners for the result. The history test asks "how" and "why"; ask the Court to look at the whole "why".
- Accuracy: say "helped produce" or "left in place". Show each link with an opened source: what officials knew about lead and when; the drug-war and market-violence link; redlining and violence. Lead and crime is a population-level finding with debate over its size. It never says what any one person did, and it never excuses a killing. The manuscript's own claims are his theory until a source is opened; label them "my framework".
- One turn, 45 to 80 seconds, at a sentence end near the note.

**1:55:44**
> Angie the murders are the results of uh the state manufactured war on drugs and the lead poisoning. Yeah, the state was also aware of that was going on and could not do all that we could do to stop.

# Batch 3

## Thread G: Jaime Caetano's right to protect herself
- Note: 1:26:45 (5205.0 s, id `2239f7fb-46d0-439e-804b-ecbca2baf168`). Bugs: BUG-09, BUG-02. Framework: F § 1.4 (no duty to protect), D3.
- Tell her story from Alito's concurrence, 577 U.S. at 412-413 (`research/opinions/caetano_577us411.pdf`), and name it as a concurrence: an abusive ex-boyfriend put her in the hospital; several restraining orders "proved futile"; a friend gave her a stun gun; he waited outside her work, nearly a foot taller and about a hundred pounds heavier; she showed it and he left. Massachusetts prosecuted her for having it. The Supreme Court unanimously vacated that judgment.
- His argument: a state that defends a woman's control of her own body punished her for protecting it. Say it firmly, as his view.
- **Corrections:** domestic abuse, not sexual assault (no source for that). Massachusetts banned private possession of stun guns outright then; check the statute in the opinion. A licence could not have saved her. The licence rule came later (2018): verify before using.
- Link to the case: the Court fixed her case and left the test undefined, so lower courts kept using the gap.
- Check what the turn at about 5207 s already says, and the `batch_01` replacement there, so two long turns do not collide. Propose the best place.

## Thread H: "The same rate of fire"
- Notes: 2:10:34 (id `ad701275-c71c-46c6-ac30-e6be471fe4e6`, 7834.6 s) and 2:12:00 (id `845f7436-0079-40b5-9717-37d0309580cd`, 7920.4 s). Bug: BUG-01, BUG-10.
- Prelogar, 155:22: "with bump stocks you can achieve the same rate of fire". Answer with *Garland v. Cargill* (2024): the Court held that a bump stock does not turn a semiautomatic rifle into a machine gun. Open the opinion. Then: an accessory is a separate object; regulate the accessory and leave the rifle.
- His point on accuracy: a bump-fired rifle is less accurate. Use it only with a source, and as a short line. **Do not discuss forced-reset triggers, how any device works, or whether one is better or safer.** Say in STATE.md that this part of his note was left out, and why.
- 2:12:00: what she says about semiautomatic accuracy is just as true of a Mini-14. **Cook County bans the Mini-14 by name.** Connecticut does not list the fixed-stock model. So the point works for Connecticut only. One sentence, because the Mini-14 is already used twice.
- Jackson then asks why the military uses the M-16 on semiautomatic (157:14). Use it if it helps.

**1:26:45**
> Okay, tell it over to Massachusetts. We need to actually um explain this one a little bit. Like what in the world was actually going wrong. Because if the way I understand it, a woman was defending herself from being sexually assaulted in the great state of Massachusetts where we suppose where they have sexual autonomy and and bondable autonomy for a woman. She was punished for exercising her autonomy because she would have a license to possess a firearm which she needed to possess a stun gun like a taser in Massachusetts and they had they fought her all the way into the Syrian court. How dare she protect her sexual autonomy? How could you defend autonomy and defend gun control like this? But this is the case precedent.

**2:10:34**
> Well that might be similar where bump stocks you get a similar rate you cannot get a similar accuracy with bun stock with bump stocks. Perhaps FRTs are a better argument there, but even then the rate of fire is not typically the same. Um it's less reliable at least currently. Uh and it's honestly actually safer because it's more controllable. Yeah.

**2:12:00**
> I think I see saying her also applies in the main fourteen, which is not banned under these bands. So the points moot.


# Batch 8

## Thread P: The select-fire line is step one
- Note: 0:17:32 (1052.51 s, id `a7b881b7-33b1-4194-aa6e-758141461602`). Bugs: BUG-01 (military use), BUG-03 (common use).
- The moment: three of his turns already play at 1052.51 (lineage; Miller against Heller; "The patch is already written in your own reports"). That last turn says the select-fire line is the fix. He now says it is a first step and the full fix is parity: the militia right covers the arms a soldier carries, machine guns included.
- Argument, in order:
  1. His own correction: I called that line the fix. It is the first step. The full fix is parity.
  2. *Heller*, 554 U.S. at 627-628, saw the problem. Its words: a militia as effective as the old one "would require sophisticated arms that are highly unusual in society at large", and that this "cannot change our interpretation of the right". The Court wrote down the mismatch and left it open.
  3. Why machine guns are unusual: the 1934 tax and the 1986 freeze. A law made them rare, and then rarity became the reason they may be banned. Rifle bans start the same loop. (Details already play at 1:06:29 and 1:47:36; one or two sentences here.)
  4. What the right is for: defending yourself against scattered private violence, and against centralized violence, which is the government's own. Label the two terms as his framework. Tie the second to *Heller* at 598 (able-bodied men, trained and organized, "better able to resist tyranny"; open the page and quote it exactly).
  5. Why take the step anyway: a ruling that protects the AR-15 makes the next case easier to win.
- **Accuracy and limits:** no Supreme Court holding protects machine guns; *Heller* called a reading that would protect them "startling" (624; open it). Say plainly that this is his position and goes past current law. Keep it about courts and law: no call to action, nothing that reads as a threat, nothing on how any gun is made, converted or obtained.
- One turn, 45 to 70 seconds.

**0:17:32**
> No, I say this fixes it, but it really doesn't because the only way to actually fix this is to get actual parity, which means civilians do actually get access to machine guns because it's military parity, that's the entire point. Um the only reason why machine guns were able to be restricted is because of like the NFA tax and stuff like that and by banning them in the same way that the AR fifteen is banned. But you know, you have to take it step by step. The w making it so that you can't b ban an AR fifteen will make it easier so that you can't ban a machine gun, but realistically you should be able to do both in one swoop. Uh and this is a good point and reason why because you know you do get military parity. So it was weapons that were used uh full in military surface. You know. Um home like the self defense is one aspect of it. You know, defending against stochastic um and centralized violence is what the Second Amendment allows. So centralized violence being that of the government itself.

## Stage note (the stage builder has this; nothing to write)
- 0:27:58 (id `0028e782-2a96-46bb-a2c4-2b28f68f641f`): show Connecticut and New Hampshire on a map during that line.

# Batch 9

## Thread Q: Banned until it's "unusual"
- Notes: 1:06:09 (id `eae57544-46e2-4961-8b22-5d4c20f3170c`) and 1:09:42 (id `a8f6ab3e-b104-497a-82cd-c0df983bb7a1`). Bug: BUG-03. One turn covers both.
- Where: at 4182.95, replacing "A fixed supply turns access into a wealth filter". The turn before it already gives the tax, the 1986 freeze, the pool size and the price. Do not repeat those numbers.
- Argument, in order:
  1. Sotomayor and Sauer are both wrong about why few people own machine guns. People were priced out. Sauer said (3952 s and 4141 s) that the people never took them up.
  2. The loophole, as a loop a listener can follow: a gun is dangerous, and ordinary. The government restricts it until few people can own it. Now it is dangerous and unusual. Now it can be banned. Any popular gun can be walked through that loop, and a legislature has a reason to move early, before a gun becomes common.
  3. Say it outright, as his view: this is class warfare. In effect, the National Firearms Act took machine guns from the working class and left them to the rich.
  4. The patch (keep it from the old turn): exclude rarity the government created from any common-use count.
- **Accuracy:** "in effect", never a claim about what Congress intended, unless the opened 1934 hearings say it. The opened hearings give an organized-crime reason. The two-hundred-dollar tax in today's money is a strong line: use it only if you compute it from an opened Bureau of Labor Statistics price index page. No published data shows owners' incomes, so speak about price. Keep the old turn's last sentence that hands off to Justice Barrett. Nothing on how any gun is made, converted or obtained.
- 45 to 65 seconds. Natural spoken sentences that flow into each other; avoid a chain of clipped fragments.

**1:06:09**
> This is a loophole that I talk about a lot um in like some of the previous work. But essentially what's going on here is like I think they're both wrong. I think one of the reasons why machine guns are not in common use is because they've been banned for so long and they're so expensive that it's cost prohibitive for them to be in common use. Yeah, they may only be good for suppressive fire, but still for the range, that's so a good thing. The reason why people don't have machine guns is because they can't afford machine guns. You know, there's a lot of paperwork that you have to go through to be able to own machine guns, and then there's a lot of money you have to spend to be able to own machine guns. So that makes it so that the only people that can buy it are like very rich and you don't have the majority of Americans getting it. It's like it's not feasible for the majority of Americans to own machine guns, just financially speaking. Um And I think that needs to be highlighted. Like that's a like a bug because if something is dangerous, right, but it's not unusual until the government bans it and then it becomes un dangerous and unusual. Then it falls within the ban and the government can then just essentially ban everything outright, like uh I think Sodomajor was saying earlier, and it they'd be inclined to ban everything outright because it'd be their only opportunity to ban stuff. Okay.

**1:09:42**
> Should like just very just come out and say this is like class warfare. They're trying to disarm uh the working class from owning machine guns is effectively what the NFA did pertaining to machine guns.

## Not for the writer
- 1:30:03 (id `0c628781-3cfc-4f36-83c8-f468ad4387ef`): "rock in a sock" is a short. 1:32:10 (id `2223d58f-433b-410b-b022-28c7f3a0482f`): the scorecard needs its graphic. The stage builder has both.

# Batch 11: the machine-gun thesis, and one continuous review

## What Emmanuel asked for (2026-12-03)
> I think parity is a big part of the Second Amendment. The court for decades now has ignored that part of the Second Amendment is resisting tyranny, which is exactly why you would need an AR-15 or an M4 or M16. Tyranny requires that parity, and a lot of the bugs are resulting of them trying to tiptoe around machine guns. So they have to end up contradicting themselves. There's no way they clear it up without clearing up machine guns. My entire tone should reflect that.
> Citing a page about able-bodied men, when that is a quote: we should just cite it directly.
> We redefine what Lean is a bunch of times.
> Each time we address a bug as if it's the first time we're seeing it. Say "we keep running into the same bug", then compare the places.
> Should not be using whitelist or blacklist.
> We should change our closing speech.

## Design
1. **Thesis, stated early and paid off at the end.** Each bug is a place where the Court steps around machine guns. BUG-01 (military use), BUG-02, BUG-03 (common use, frozen supply) and BUG-10 show it best. Tie a bug to machine guns only where the text of an opinion supports it; leave BUG-04, BUG-06 and BUG-08 as they are.
2. **The Court's own words.** Quote Heller, 554 U.S. at 598, exactly, as the Court speaking: "when the able-bodied men of a nation are trained in arms and organized, they are better able to resist tyranny." No page numbers spoken aloud when a direct quote works. Drop "in my framework" from that turn.
3. **What the Court did with it.** A search of the opinions on file found no mention of tyranny in Caetano, Bruen, Staples or Snope. McDonald has four and Rahimi has one; open each and see who wrote it. Say only what the opened pages support ("the Court wrote that sentence in 2008 and has never built a test on it" needs that check).
4. **Select-fire is the first step.** The closing speech says "As a first step, name the line", then names parity as the full fix.
5. **Continuity.** `studio_next/public/data/bugs.json` lists every turn that meets a bug, with `visit` = which time it is. First visit: introduce it. Later visits: say it is back, name the earlier place in a few words, and say what is the same or different. Vary the phrasing. Never "bug" for its own sake.
6. **Lean** is explained once, at its first use (8.75 s). Every later turn says "the proof" or "our proof" with no definition.
7. "unanchored whitelist" becomes "unanchored list of exceptions".
8. Redlining now counts areas graded C or D: Chicago R is point one, down from point two seven (most of the city was graded C or D, so it separates few neighborhoods). Lead point eight eight and poverty point seven nine are unchanged.

## Limits
- The tyranny argument is about what the right protects and how courts should test it. No call to action, no threat, nothing that reads as encouraging violence against anyone, and nothing on how a gun is made, converted or obtained.
- It is his position that machine guns are covered. No Supreme Court holding says so, and Heller, at 624, called a reading of Miller that might protect them "startling". Say so once, plainly.
