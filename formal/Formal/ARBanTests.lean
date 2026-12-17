/-
# Second Amendment tests as logic — the AR-15 ban cases (argued 2 Dec 2026)

Source: `SCOTUS_AR15_Ban_2026/analysis/formal_logic.md`, theorems T1, T3, T4, T7.

WHAT THIS FILE CHECKS: that each conclusion follows from the stated tests and
premises. Each premise is a hypothesis of the theorem, so every assumption is
visible in the signature.

WHAT IT DOES NOT CHECK: whether a premise is true. "Every firearm is dangerous",
"a ban drives local possession to zero", "a .30-06 carries more energy than a
5.56" and "handguns can be converted" are empirical claims. They are verified
(or not) in `SCOTUS_AR15_Ban_2026/factcheck/claims.csv`, not here. Whether a
court is bound to read Heller this way is a legal question. Lean says nothing
about it. See `formal/README.md`.
-/

import Formal.SecondAmendment

namespace SecondAmendment

variable {Arm : Type}

/-! ## T1 — Heller's conjunction cannot be rewritten as a disjunction

Heller, 554 U.S. at 627: the right does not extend to "dangerous and unusual"
weapons. Heller also holds handguns protected, and a handgun is dangerous. -/

/-- The disjunctive rewrite (Worman, Capen) contradicts Heller's handgun holding. -/
theorem or_rewrite_contradicts_heller
    (Prot D U : Arm → Prop) (handgun : Arm)
    (hD : D handgun)                       -- a handgun is dangerous
    (hProt : Prot handgun)                 -- Heller: handguns are protected
    (orRule : ∀ a, ¬ Prot a ↔ (D a ∨ U a)) -- the rewritten test
    : False :=
  ((orRule handgun).mpr (Or.inl hD)) hProt

/-- Heller's own conjunctive test is consistent with the same facts:
a dangerous handgun in common use stays protected. -/
theorem and_rule_consistent
    (Prot D U : Arm → Prop) (handgun : Arm)
    (hU : ¬ U handgun)                      -- handguns are in common use
    (andRule : ∀ a, ¬ Prot a ↔ (D a ∧ U a))
    : Prot handgun := by
  apply Classical.byContradiction
  intro hNot
  exact hU ((andRule handgun).mp hNot).2

/-- Corollary: if every firearm is dangerous, the disjunctive test protects
no firearm at all. -/
theorem or_rewrite_empties_right
    (Prot D U Firearm : Arm → Prop)
    (allDangerous : ∀ a, Firearm a → D a)
    (orRule : ∀ a, ¬ Prot a ↔ (D a ∨ U a))
    : ∀ a, Firearm a → ¬ Prot a :=
  fun a hF => (orRule a).mpr (Or.inl (allDangerous a hF))

/-! ## T3 — common use measured inside the banning jurisdiction is circular -/

/-- If "unusual" means "not commonly possessed here", and a ban makes the arm
not commonly possessed here, then every ban of a dangerous arm passes the test.
The test rejects nothing. -/
theorem local_common_use_is_vacuous
    (Ban D CommonLocal : Arm → Prop)
    (banKillsLocalUse : ∀ a, Ban a → ¬ CommonLocal a)   -- empirical premise
    (allDangerous : ∀ a, D a)
    (Valid : Arm → Prop)
    (test : ∀ a, Valid a ↔ (D a ∧ ¬ CommonLocal a))     -- ban valid iff dangerous ∧ unusual (local)
    : ∀ a, Ban a → Valid a :=
  fun a hBan => (test a).mpr ⟨allDangerous a, banKillsLocalUse a hBan⟩

/-- With a national measure that the local ban cannot move, the test can
reject a ban: an arm in common national use defeats any local ban of it. -/
theorem national_common_use_constrains
    (Ban D CommonNational : Arm → Prop)
    (Valid : Arm → Prop)
    (test : ∀ a, Valid a ↔ (D a ∧ ¬ CommonNational a))
    (a : Arm) (hBan : Ban a) (hCommon : CommonNational a)
    : Ban a ∧ ¬ Valid a :=
  ⟨hBan, fun hV => ((test a).mp hV).2 hCommon⟩

/-! ## T4 — a ban justified by lethality must be upward-closed in lethality -/

/-- If the banned set were defined by lethality, anything at least as lethal as
a banned arm would also be banned. A ban that covers the AR-15 and leaves a more
powerful bolt-action rifle legal is therefore not a lethality rule. -/
theorem ban_is_not_a_lethality_rule
    (Banned : Arm → Prop) (L : Arm → Nat) (ar15 boltRifle : Arm)
    (hAR : Banned ar15) (hBolt : ¬ Banned boltRifle)
    (hL : L ar15 ≤ L boltRifle)             -- empirical premise (claims C049)
    : ¬ (∀ a b, Banned a → L a ≤ L b → Banned b) :=
  fun upClosed => hBolt (upClosed ar15 boltRifle hAR hL)

/-! ## T7 — "it can be converted" proves too much -/

/-- If convertibility to automatic fire made an arm bannable, then protected
handguns, which can also be converted, would be bannable. Heller holds them
protected, and a protected arm cannot be banned. -/
theorem convertibility_proves_too_much
    (Prot Convertible Bannable : Arm → Prop) (handgun : Arm)
    (rule : ∀ a, Convertible a → Bannable a)   -- the opponents' rule
    (hConv : Convertible handgun)              -- empirical premise
    (hProt : Prot handgun)                     -- Heller
    (protNotBannable : ∀ a, Prot a → ¬ Bannable a)
    : False :=
  protNotBannable handgun hProt (rule handgun hConv)

/-! ## Downstream of the text

The theorems above take "a protected arm cannot be banned" as given. These versions import the
amendment and derive it (`Amendment.protected_arm_cannot_be_banned`). -/

section FromTheText
open Amendment

variable {w : World} (text : SecondAmendment w) (h : Heller w)
  {p : w.Person} (person : w.ThePeople p)
include text person

/-- The result for these cases. Read "dangerous and unusual" as written, measure "unusual"
nationally, and no law may ban an arm in common use. -/
theorem common_arm_ban_is_void
    (Dangerous CommonNational : w.Thing → Prop)
    (andRule : ∀ a, h.Excluded a ↔ (Dangerous a ∧ ¬ CommonNational a))
    (ar15 : w.Thing) (arm : w.Arms ar15)
    (common : CommonNational ar15)          -- empirical premise
    : ¬ Bannable h ar15 :=
  protected_arm_cannot_be_banned text h person ar15
    ⟨arm, fun ex => ((andRule ar15).mp ex).2 common⟩

/-- T7 from the text: "it can be converted" would ban handguns, which the amendment protects. -/
theorem convertibility_contradicts_the_text
    (Convertible : w.Thing → Prop) (handgun : w.Thing)
    (rule : ∀ a, Convertible a → Bannable h a)
    (hConv : Convertible handgun)           -- empirical premise
    (arm : w.Arms handgun) (heller : ¬ h.Excluded handgun)
    : False :=
  convertibility_proves_too_much (fun a => w.Arms a ∧ ¬ h.Excluded a) Convertible (Bannable h)
    handgun rule hConv ⟨arm, heller⟩ (protected_arm_cannot_be_banned text h person)

end FromTheText

open Amendment in
/-- T1 from the text: change AND to OR, and the amendment can hold, word for word, while one valid
law bans every arm, including arms in common use. -/
theorem or_rule_permits_total_ban :
    ∃ (w : World) (h : Heller w) (Dangerous Unusual : w.Thing → Prop),
      SecondAmendment w ∧ (∃ p, w.ThePeople p) ∧ (∃ a, w.Arms a) ∧
      (∀ a, h.Excluded a ↔ (Dangerous a ∨ Unusual a)) ∧
      (∀ a, ¬ Unusual a) ∧
      ∃ law, w.Valid law ∧ ∀ a, h.Bans law a :=
  ⟨⟨Unit, Unit, Unit, fun _ => True, fun _ => True, fun _ _ _ _ => False, fun _ => True, True⟩,
    ⟨fun _ _ => True, fun _ => True, fun _ _ _ _ _ _ notEx => notEx trivial⟩,
    fun _ => True, fun _ => False,
    ⟨trivial, fun _ _ _ _ _ _ _ bad => bad⟩, ⟨(), trivial⟩, ⟨(), trivial⟩,
    fun _ => ⟨fun _ => Or.inl trivial, fun _ => trivial⟩, fun _ bad => bad,
    (), trivial, fun _ => trivial⟩

open Amendment in
/-- T3 from the text: count common use only where the ban applies, and every banned arm falls
into the exclusion. The amendment never reaches the ban. -/
theorem local_count_switches_off_the_text {w : World} (h : Heller w)
    (Dangerous CommonLocal : w.Thing → Prop)
    (localRule : ∀ a, h.Excluded a ↔ (Dangerous a ∧ ¬ CommonLocal a))
    (allDangerous : ∀ a, Dangerous a)
    (banKillsLocalUse : ∀ law a, h.Bans law a → ¬ CommonLocal a)   -- empirical premise
    : ∀ law a, h.Bans law a → h.Excluded a :=
  fun law a hBan => local_common_use_is_vacuous (fun a => ∃ l, h.Bans l a) Dangerous CommonLocal
    (fun a ⟨l, hl⟩ => banKillsLocalUse l a hl) allDangerous h.Excluded localRule a ⟨law, hBan⟩

end SecondAmendment
