/-
# The Second Amendment, as a specification

"A well regulated Militia, being necessary to the security of a free State, the right of the
people to keep and bear Arms, shall not be infringed."   (ratified 1791)

WHAT THIS FILE CHECKS: the text is written once, as a definition. Lean then checks that the
definition is consistent, that it can reject a law, and what follows from it. The files about the
right import this one.

WHAT IT DOES NOT CHECK: a constitution is a rule people adopted. Lean cannot prove that the rule
is wise or that a court must read it this way. The text leaves "infringed" undefined, so it stays
an open predicate here. `Heller` below fills it in, and its premises are visible as fields.
-/

namespace Amendment

/-- "to keep and bear" -/
inductive Act | keep | bear

/-- The nouns and verbs of the sentence. Nothing here says how any of them applies. -/
structure World where
  Person : Type
  Thing : Type
  Law : Type
  ThePeople : Person → Prop                     -- "the people"
  Arms : Thing → Prop                           -- "Arms"
  Infringes : Law → Person → Act → Thing → Prop -- "infringed"
  Valid : Law → Prop                            -- the law may be enforced
  MilitiaNecessary : Prop                       -- "being necessary to the security of a free State"

/-- "the right of the people to keep and bear Arms, shall not be infringed" -/
def ShallNotBeInfringed (w : World) : Prop :=
  ∀ law, w.Valid law →
    ∀ p, w.ThePeople p →
      ∀ act a, w.Arms a →
        ¬ w.Infringes law p act a

/-- The whole sentence: the stated reason, and the command. -/
def SecondAmendment (w : World) : Prop :=
  w.MilitiaNecessary ∧ ShallNotBeInfringed w

/-! ## What the text alone proves -/

/-- The command has force: a law that infringes the right is void. -/
theorem infringing_law_is_void {w : World} (text : SecondAmendment w)
    {law : w.Law} {p : w.Person} {act : Act} {a : w.Thing}
    (person : w.ThePeople p) (arm : w.Arms a)
    (infringes : w.Infringes law p act a) : ¬ w.Valid law :=
  fun valid => text.2 law valid p person act a arm infringes

/-- The specification is consistent and does work: in one world it holds, one law stands, and
another law is void. -/
theorem text_is_consistent :
    ∃ w : World, SecondAmendment w ∧ (∃ l, w.Valid l) ∧ (∃ l, ¬ w.Valid l) := by
  refine ⟨⟨Unit, Unit, Bool, fun _ => True, fun _ => True,
    fun l _ _ _ => l = false, fun l => l = true, True⟩,
    ⟨trivial, ?_⟩, ⟨true, rfl⟩, ⟨false, by simp⟩⟩
  intro law valid _ _ _ _ _ infringes
  simp_all

/-- The militia clause read as a reason ("because") or as a condition ("if"): the command is the
same, since the sentence itself asserts that the militia is necessary. -/
theorem preface_does_not_change_command (w : World) :
    SecondAmendment w ↔
      (w.MilitiaNecessary ∧ (w.MilitiaNecessary → ShallNotBeInfringed w)) :=
  ⟨fun h => ⟨h.1, fun _ => h.2⟩, fun h => ⟨h.1, h.2 h.1⟩⟩

/-- A reading that protects only people serving in a militia. -/
def MilitiaOnly (w : World) (Serving : w.Person → Prop) : Prop :=
  ∀ law, w.Valid law →
    ∀ p, w.ThePeople p → Serving p →
      ∀ act a, w.Arms a → ¬ w.Infringes law p act a

/-- The militia-only reading is a different, weaker rule. It allows laws the text forbids. -/
theorem militia_only_is_a_different_rule :
    ¬ (∀ (w : World) (Serving : w.Person → Prop),
        MilitiaOnly w Serving → ShallNotBeInfringed w) := by
  intro h
  exact h ⟨Unit, Unit, Unit, fun _ => True, fun _ => True,
      fun _ _ _ _ => True, fun _ => True, True⟩ (fun _ => False)
    (fun _ _ _ _ serving => serving.elim) () trivial () trivial .keep () trivial trivial

/-! ## Heller's reading, added on top of the text -/

/-- What a court adds. `onlyExcuse` is the premise to defend: the "dangerous and unusual"
tradition is the only historical ground for a ban on possessing a class of arms, so any other
such ban infringes. The States dispute it. -/
structure Heller (w : World) where
  Bans : w.Law → w.Thing → Prop
  Excluded : w.Thing → Prop
  onlyExcuse : ∀ law p a, w.ThePeople p → w.Arms a →
    Bans law a → ¬ Excluded a → w.Infringes law p .keep a

/-- Some enforceable law bans this arm. -/
def Bannable {w : World} (h : Heller w) (a : w.Thing) : Prop :=
  ∃ law, w.Valid law ∧ h.Bans law a

/-- The bridge every downstream proof uses: the amendment forbids banning an arm that is outside
the exclusion. The earlier files assumed this step. Here it is proved from the text. -/
theorem protected_arm_cannot_be_banned {w : World} (text : SecondAmendment w) (h : Heller w)
    {p : w.Person} (person : w.ThePeople p) :
    ∀ a, (w.Arms a ∧ ¬ h.Excluded a) → ¬ Bannable h a :=
  fun a ⟨arm, notExcluded⟩ ⟨law, valid, bans⟩ =>
    infringing_law_is_void text person arm
      (h.onlyExcuse law p a person arm bans notExcluded) valid

end Amendment
