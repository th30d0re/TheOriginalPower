/-
# State violence and disarmament: why no level of private violence justifies a ban

The question from the bench, in substance: is there any amount of violence that would justify
restricting these rifles? This file checks one answer: no, for any amount, given two premises
from *The Original Power*.

PREMISE 1, the system-efficacy axiom (Axiom 18.1, Eq. 18.3). A coercive system that works must
beat the uncoordinated baseline. Private, interpersonal violence is that baseline: scattered and
uncoordinated. So the harm a functioning state system can direct at a group exceeds the most that
private violence reaches.

PREMISE 2, arms check the state (the Divestment-Plus-Disarmament Loop, Ch. 19). An armed group
can resist the state's directed harm. Disarming the group removes that check, so the state's
directed harm lands in full.

WHAT THIS FILE CHECKS: from those two premises, plus the plain fact that a ban cannot prevent more
private violence than exists, a ban leaves the targeted group facing more total harm than it had
before. This holds at every level of private violence and at every trigger threshold. Lean also
shows that both premises are needed: drop either one and the conclusion fails.

WHAT IT DOES NOT CHECK: whether the premises are true. They are empirical and historical claims.
The evidence for them is the record (the Black Codes, Colfax, Cruikshank, discriminatory
licensing, and the cases in the video), and that record is argued in the manuscript, not here.
The harm units are ordinal bookkeeping, not measurements. A green build means the conclusion
follows from the premises. It does not make the premises true.
-/

namespace StateViolence

/-- One group, one state, one level of private violence. All quantities are harm to the group
(people the state's system targets), in the same units. -/
structure World where
  /-- The uncoordinated baseline: the most harm scattered private violence can reach. -/
  baseline : Nat
  /-- Harm the group suffers from the state while it can resist (armed). -/
  stateArmed : Nat
  /-- Harm the group suffers from the state once disarmed. -/
  stateDisarmed : Nat
  /-- The extra harm a functioning state system can direct at the group. -/
  directed : Nat
  /-- Private violence the ban prevents, at private-violence level `v`. -/
  prevented : Nat → Nat

/-- Total harm to the group with no ban, at private-violence level `v`. -/
def harmNoBan (w : World) (v : Nat) : Nat := w.stateArmed + v

/-- Total harm to the group under the ban: private violence falls by what the ban prevents, and
the group faces the state disarmed. -/
def harmBan (w : World) (v : Nat) : Nat := w.stateDisarmed + (v - w.prevented v)

/-- Premise 1, Axiom 18.1: a functioning coercive system beats the uncoordinated baseline. -/
def SystemEfficacy (w : World) : Prop := w.directed > w.baseline

/-- Premise 2, the disarmament loop: arms hold back the state's directed harm, so disarming lets
all of it land. -/
def ArmsCheckTheState (w : World) : Prop := w.stateArmed + w.directed ≤ w.stateDisarmed

/-- Bookkeeping facts, not premises of the framework: a ban cannot prevent more private violence
than exists, and private violence is uncoordinated, so it stays at or under the baseline. -/
def Bookkeeping (w : World) (v : Nat) : Prop := w.prevented v ≤ v ∧ v ≤ w.baseline

/-! ## The answer to the bench -/

/-- At any level of private violence, a ban leaves the targeted group worse off. -/
theorem ban_harms_the_group {w : World} (efficacy : SystemEfficacy w)
    (check : ArmsCheckTheState w) {v : Nat} (book : Bookkeeping w v) :
    harmBan w v > harmNoBan w v := by
  unfold harmBan harmNoBan
  unfold SystemEfficacy at efficacy
  unfold ArmsCheckTheState at check
  obtain ⟨hp, hv⟩ := book
  omega

/-- "Is there any amount of violence that would justify it?" A rule that bans once private
violence reaches a threshold `t` makes the group worse off every time it fires, whatever `t` is. -/
theorem no_threshold_justifies_a_ban {w : World} (efficacy : SystemEfficacy w)
    (check : ArmsCheckTheState w) :
    ∀ t v : Nat, t ≤ v → Bookkeeping w v → harmBan w v > harmNoBan w v :=
  fun _ _ _ book => ban_harms_the_group efficacy check book

/-! ## Scope: the premises are consistent, and each one is needed -/

/-- The premises can all hold at once, so the theorem is not true by contradiction. -/
theorem premises_are_consistent :
    ∃ w : World, SystemEfficacy w ∧ ArmsCheckTheState w ∧ Bookkeeping w 3 :=
  ⟨⟨5, 1, 8, 6, fun v => v⟩, by simp [SystemEfficacy], by simp [ArmsCheckTheState], by simp [Bookkeeping]⟩

/-- Drop Axiom 18.1 and the conclusion fails: if the state's directed harm were no bigger than the
baseline, a ban could leave the group better off. -/
theorem needs_system_efficacy :
    ¬ (∀ (w : World) (v : Nat), ArmsCheckTheState w → Bookkeeping w v →
        harmBan w v > harmNoBan w v) := by
  intro h
  have := h ⟨5, 0, 1, 1, fun v => v⟩ 5 (by simp [ArmsCheckTheState]) (by simp [Bookkeeping])
  simp [harmBan, harmNoBan] at this

/-- Drop the disarmament premise and the conclusion fails: if arms did not check the state,
disarming would cost nothing and a ban could leave the group better off. -/
theorem needs_arms_check :
    ¬ (∀ (w : World) (v : Nat), SystemEfficacy w → Bookkeeping w v →
        harmBan w v > harmNoBan w v) := by
  intro h
  have := h ⟨5, 0, 0, 6, fun v => v⟩ 5 (by simp [SystemEfficacy]) (by simp [Bookkeeping])
  simp [harmBan, harmNoBan] at this

end StateViolence
