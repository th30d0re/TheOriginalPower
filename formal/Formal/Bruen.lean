/-
# Bruen's two steps and Rahimi, as a specification

New York State Rifle & Pistol Ass'n v. Bruen, 597 U.S. 1 (2022), pp. 17, 24, 27-30:
  Step 1. When the plain text covers the conduct, the Constitution presumptively protects it.
  Step 2. The government must show the law is consistent with the Nation's historical tradition.
          A historical law is a relevant analogue when it burdens armed self-defense in a
          comparable way ("how") and for a comparable reason ("why").
United States v. Rahimi, 602 U.S. 680 (2024): the Second Amendment is not "trapped in amber".
  Surety and going-armed laws support temporarily disarming a person a court found to be a
  credible threat.

WHAT THIS FILE CHECKS: with the two steps written once as a definition, (1) a law whose burden
exceeds every historical burden fails, and (2) a law that matches one analogue in both how and
why passes. WHAT IT DOES NOT CHECK: which historical laws exist, and how heavy each burden is.
Those are facts, given as inputs.
-/

namespace Bruen

/-- A law as Bruen measures it: how heavy its burden on armed self-defense is, and why it exists. -/
structure Law where
  how : Nat
  why : String

/-- Step 2's metrics: the modern law burdens no more than the historical one, for the same reason. -/
def Analogue (old law : Law) : Prop :=
  law.how ≤ old.how ∧ law.why = old.why

/-- The two steps. Uncovered conduct ends the case at step 1; covered conduct needs an analogue. -/
def Upheld (covers : Bool) (past : List Law)
    (law : Law) : Prop :=
  covers = false ∨ ∃ h ∈ past, Analogue h law

/-- A law that burdens the right beyond founding practice fails step 2. -/
theorem beyond_founding_practice_fails
    (past : List Law) (law : Law)
    (heavier : ∀ h ∈ past, h.how < law.how) :
    ¬ Upheld true past law := by
  intro hUp
  rcases hUp with hUp | ⟨h, mem, hHow, _⟩
  · exact Bool.noConfusion hUp
  · exact Nat.lt_irrefl _ (Nat.lt_of_lt_of_le (heavier h mem) hHow)

/-- Not trapped in amber: one analogue that matches how and why is enough. No historical twin is needed. -/
theorem one_analogue_suffices
    (past : List Law) (h law : Law)
    (mem : h ∈ past) (match_ : Analogue h law) :
    Upheld true past law :=
  Or.inr ⟨h, mem, match_⟩

/-- Rahimi: temporary disarmament of a judicially found threat passes through the surety laws. -/
theorem rahimi (surety order : Law)
    (hHow : order.how ≤ surety.how) (hWhy : order.why = surety.why) :
    Upheld true [surety] order :=
  one_analogue_suffices [surety] surety order (List.mem_singleton_self _) ⟨hHow, hWhy⟩

end Bruen
