/-
# Argument forms from the 2 Dec 2026 AR-15 argument, checked

Source quotes: `SCOTUS_AR15_Ban_2026/transcript/attributed.md` (machine transcript; verify
against the official transcript before citing). Analysis: `analysis/fallacies.md`.

Two kinds of result:

* **Invalidity** — `¬ (∀ model, premises → conclusion)`, proved by exhibiting one concrete
  model (over `Bool`) where the premises hold and the conclusion fails. This shows the
  inference FORM is not logically valid. It does not show the conclusion is false.
* **Inconsistency** — the speaker's stated premises plus a holding the Court must respect
  derive `False`. Then at least one premise has to go.

WHAT THIS DOES NOT CHECK: that the speaker meant the form we attribute. That is a reading
of the transcript, recorded with the quote in `analysis/fallacies.md`.
-/

import Formal.SecondAmendment

namespace Fallacies

/-! ## F1 — Moving the predicate (Prelogar, 1:48:28)

Alito asked whether ordinary hunting rifles also penetrate Kevlar. Answer: they "potentially
are able to," but are limited by a "fixed three to five round magazine." The stated reason
for banning becomes magazine capacity. The challenged laws ban by model and features, so an
AR-15 holding a 5-round magazine is still banned. -/

/-- If capacity is the reason, the ban must cover only high-capacity arms. One banned arm
with low capacity (an AR-15 with a 5-round magazine) shows the reason does not justify the
classification. -/
theorem reason_does_not_cover_ban {Arm : Type}
    (Banned HighCap : Arm → Prop) (ar15_5rd : Arm)
    (hBanned : Banned ar15_5rd)          -- statute: named model / features, any magazine
    (hLow : ¬ HighCap ar15_5rd)          -- fact: 5-round magazine
    : ¬ (∀ a, Banned a → HighCap a) :=
  fun h => hLow (h ar15_5rd hBanned)

/-- And penetration cannot be the reason either: it is shared with unbanned hunting rifles. -/
theorem penetration_not_the_predicate {Arm : Type}
    (Banned Penetrates : Arm → Prop) (huntingRifle : Arm)
    (hPen : Penetrates huntingRifle)     -- conceded: "potentially are able to penetrate"
    (hLegal : ¬ Banned huntingRifle)
    : ¬ (∀ a, Penetrates a → Banned a) :=
  fun h => hLegal (h huntingRifle hPen)

/-! ## F2 — Special pleading on handguns (Prelogar, 1:42:19)

She says semi-automatic handguns fall outside the tradition that supports banning AR-15s.
If the operative reason is a capacity/lethality property P, and a protected handgun has P,
the rule "P → bannable" contradicts Heller unless P is redefined. -/

theorem handgun_exception_is_inconsistent {Arm : Type}
    (P Bannable Prot : Arm → Prop) (semiAutoHandgun : Arm)
    (rule : ∀ a, P a → Bannable a)       -- the stated reason, applied evenly
    (hP : P semiAutoHandgun)              -- e.g. detachable 15+ round magazine
    (heller : Prot semiAutoHandgun)       -- Heller
    (protNotBannable : ∀ a, Prot a → ¬ Bannable a)
    : False :=
  protNotBannable semiAutoHandgun heller (rule semiAutoHandgun hP)

open Amendment in
/-- The same result from the amendment's text: the stated reason, applied evenly, would ban a
handgun the text protects. -/
theorem handgun_exception_contradicts_the_text {w : World} (text : SecondAmendment w)
    (h : Heller w) {p : w.Person} (person : w.ThePeople p)
    (P : w.Thing → Prop) (semiAutoHandgun : w.Thing)
    (rule : ∀ a, P a → Bannable h a)
    (hP : P semiAutoHandgun)
    (arm : w.Arms semiAutoHandgun) (heller : ¬ h.Excluded semiAutoHandgun)
    : False :=
  handgun_exception_is_inconsistent P (Bannable h) (fun a => w.Arms a ∧ ¬ h.Excluded a)
    semiAutoHandgun rule hP ⟨arm, heller⟩ (protected_arm_cannot_be_banned text h person)

/-! ## F3 — Frequency of defensive use substituted for common use (Sotomayor, ~0:10:50, 0:25:21)

"How many people carry those in public for self-defense?" / "It's used very infrequently for
both of those things." Heller's test is common possession for lawful purposes. The inference
"possessed commonly for lawful purposes → used frequently in self-defense" is invalid. -/

/-- Counter-model: an arm commonly possessed for lawful purposes that is rarely fired in
defense. So low defensive frequency cannot refute common use. -/
theorem common_use_does_not_imply_frequent_defense :
    ¬ (∀ (Arm : Type) (CommonUse FrequentDefense : Arm → Prop),
        ∀ a, CommonUse a → FrequentDefense a) := by
  intro h
  have := h Bool (fun _ => True) (fun _ => False) true trivial
  exact this

/-- Applied evenly, a frequency test also removes handgun protection whenever handguns are
rarely fired in defense — contradicting Heller. -/
theorem frequency_test_contradicts_heller {Arm : Type}
    (Prot FrequentDefense : Arm → Prop) (handgun : Arm)
    (test : ∀ a, Prot a → FrequentDefense a)
    (hRare : ¬ FrequentDefense handgun)   -- empirical premise; verify before use
    (heller : Prot handgun)
    : False :=
  hRare (test handgun heller)

/-! ## F4 — Carry rule offered for a possession ban (Sotomayor, 0:10:16)

"Mobs were prohibited from carrying weapons..." Patterson: "This case is about possession."
A tradition of carry restrictions does not license a possession ban: the burden of a
possession ban strictly exceeds the burden of a carry rule, so Bruen's "how" fails. -/

/-- Invalid form: "the state may restrict carrying X, therefore it may ban possessing X." -/
theorem carry_rule_does_not_license_possession_ban :
    ¬ (∀ (Arm : Type) (MayRestrictCarry MayBanPossession : Arm → Prop),
        ∀ a, MayRestrictCarry a → MayBanPossession a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial

/-- With Bruen's "how": an analogue justifies a law only if its burden is at least as heavy. -/
theorem lighter_burden_is_no_analogue
    (burden : String → Nat) (carryRule possessionBan : String)
    (heavier : burden carryRule < burden possessionBan)
    (Analogue : String → String → Prop)
    (how : ∀ h r, Analogue h r → burden r ≤ burden h)
    : ¬ Analogue carryRule possessionBan :=
  fun hA => Nat.lt_irrefl _ (Nat.lt_of_lt_of_le heavier (how _ _ hA))

/-! ## F12 (strengthened) — the right of self-protection cited against itself (Sotomayor, 0:28:49)

"It's the minority basically trumping the right of people to protect themselves."

Heller: the Second Amendment codifies an individual right whose central component is
self-defense — the right of each person to protect himself. DeShaney (1989) and Castle Rock
(2005): there is no constitutional right to protection by the state. So the only
constitutional "right of people to protect themselves" is the Second Amendment right itself,
held by every person, owners included. A ban restricts that right for owners. It cannot be
justified as vindicating that same right for others: what others gain is an interest in
safety from private violence, which DeShaney says is not a constitutional right.

READING NOTE: she may mean the majority's democratic choice to protect itself by
legislation (see F11). On that reading the argument is an appeal to majority (F12 as Codex
wrote it). On the literal reading, it is the self-refutation below. -/

/-- If the only constitutional right of self-protection is one every person holds against
the government, a law that burdens it for some holders cannot rest on that right. -/
theorem self_protection_cannot_justify_its_own_restriction {Person : Type}
    (SelfProtectRight : Person → Prop)        -- Heller: individual, held by each person
    (BurdenedByBan : Person → Prop)
    (Justifies : Prop)                         -- "the ban is justified by the right"
    (owner : Person)
    (hHeld : SelfProtectRight owner)           -- owners hold the right too
    (hBurden : BurdenedByBan owner)            -- the ban restricts their self-protection
    (rightLimitsGov : ∀ p, SelfProtectRight p → BurdenedByBan p → ¬ Justifies)
    : ¬ Justifies :=
  rightLimitsGov owner hHeld hBurden

/-- No positive constitutional right to protection (DeShaney): a claimed "right" to be safe
from other people's arms is not a constitutional interest, so it cannot outweigh one. -/
theorem no_positive_right_no_trump {Person : Type}
    (ConstRightToStateProtection : Person → Prop)
    (deShaney : ∀ p, ¬ ConstRightToStateProtection p)
    (Trumps : Prop)
    (onlyARightCanTrumpARight : Trumps → ∃ p, ConstRightToStateProtection p)
    : ¬ Trumps :=
  fun hT => match onlyARightCanTrumpARight hT with
    | ⟨p, hp⟩ => deShaney p hp

end Fallacies
