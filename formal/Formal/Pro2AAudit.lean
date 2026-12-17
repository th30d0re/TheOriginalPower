/-
# Pro-2A side audit (Codex draft, compiled 2 Dec 2026)
Source: SCOTUS_AR15_Ban_2026/analysis/pro2a_audit.md
-/
namespace Pro2AAudit

-- P1 — Treating membership in a broad class as day-one common use
theorem p1_class_prevalence_does_not_transfer :
    ¬ (∀ (Arm : Type) (Member Common : Arm → Prop),
      (∃ a, Member a ∧ Common a) → ∀ b, Member b → Common b) := by
  intro h
  have impossible : false = true :=
    h Bool (fun _ => True) (fun a => a = true)
      ⟨true, trivial, rfl⟩ false trivial
  cases impossible

-- P2 — Adding a necessary militia-use condition
theorem p2_militia_requirement_conflict {Arm : Type}
    (Protected MilitiaUseful : Arm → Prop) (a : Arm)
    (required : ∀ x, Protected x → MilitiaUseful x)
    (protectedArm : Protected a)
    (noMilitaryUtility : ¬ MilitiaUseful a) : False :=
  noMilitaryUtility (required a protectedArm)

-- P3 — Low ownership treated as voluntary rejection
theorem p3_low_uptake_does_not_entail_rejection :
    ¬ (∀ (LowUptake VoluntaryRejection : Prop),
      LowUptake → VoluntaryRejection) := by
  intro h
  exact h True False trivial

-- P5 — Isolating features and overlooking their interaction
theorem p5_separate_comparators_do_not_supply_combination :
    ¬ (∀ (Arm : Type) (F G : Arm → Prop),
      (∃ a, F a) → (∃ a, G a) → ∃ a, F a ∧ G a) := by
  intro h
  obtain ⟨a, ha, hb⟩ :=
    h Bool (fun a => a = true) (fun a => a = false)
      ⟨true, rfl⟩ ⟨false, rfl⟩
  cases ha
  cases hb

-- P6 — Sliding from a protection against bans into immunity from state action
theorem p6_cannot_ban_does_not_mean_cannot_regulate :
    ¬ (∀ (MayBan MayRegulate : Prop), ¬ MayBan → ¬ MayRegulate) := by
  intro h
  exact h False True (fun hf => hf) trivial

-- P8 — Treating empirical dangerousness assessment as necessarily forbidden balancing
theorem p8_empirical_classification_does_not_entail_balancing :
    ¬ (∀ (EmpiricalClassification InterestBalancing : Prop),
      EmpiricalClassification → InterestBalancing) := by
  intro h
  exact h True False trivial

end Pro2AAudit
