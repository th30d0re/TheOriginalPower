/-
# Transcript fallacy sweep (Codex draft, compiled 2 Dec 2026)
Source: SCOTUS_AR15_Ban_2026/analysis/fallacies.md (quotes, timestamps, strength, counter-replies).
Invalid-form results show only that an inference is not logically valid; see Fallacies.lean header.
-/
namespace FallaciesSweep

-- F1 — Moving the predicate
theorem moved_predicate_does_not_cover_classification {Arm : Type}
    (Banned HighCapacity : Arm → Prop) (ar15LowCapacity : Arm)
    (hBanned : Banned ar15LowCapacity)
    (hLow : ¬ HighCapacity ar15LowCapacity) :
    ¬ (∀ a, Banned a → HighCapacity a) :=
  fun h => hLow (h ar15LowCapacity hBanned)


-- F2 — Handgun special pleading
theorem shared_predicate_conflicts_with_heller {Arm : Type}
    (P Bannable Protected : Arm → Prop) (handgun : Arm)
    (rule : ∀ a, P a → Bannable a)
    (hP : P handgun)
    (heller : Protected handgun)
    (holding : ∀ a, Protected a → ¬ Bannable a) : False :=
  holding handgun heller (rule handgun hP)


-- F3 — Defensive-use frequency substituted for common lawful use
theorem common_lawful_use_does_not_entail_frequent_defensive_fire :
    ¬ (∀ (Arm : Type) (CommonLawfulUse FrequentDefensiveFire : Arm → Prop),
        ∀ a, CommonLawfulUse a → FrequentDefensiveFire a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial


-- F4 — Carry rule offered for a possession ban
theorem carry_restriction_does_not_entail_possession_ban :
    ¬ (∀ (Arm : Type) (CarryRestrictable PossessionBannable : Arm → Prop),
        ∀ a, CarryRestrictable a → PossessionBannable a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial


-- F5 — Equivocation on “unusual”
theorem technical_outlier_does_not_entail_rarity :
    ¬ (∀ (Arm : Type) (TechnicalOutlier Rare : Arm → Prop),
        ∀ a, TechnicalOutlier a → Rare a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial


-- F6 — Circularity from a local ban to local uncommonness
theorem ban_does_not_establish_uncommonness :
    ¬ (∀ (Arm : Type) (Banned Uncommon : Arm → Prop),
        ∀ a, Banned a → Uncommon a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial


-- F7 — Appeal to doctrinal consequences
theorem adverse_consequences_do_not_disprove_correctness :
    ¬ (∀ (Rule : Type) (DifficultConsequences Correct : Rule → Prop),
        ∀ r, DifficultConsequences r → ¬ Correct r) := by
  intro h
  have hn := h Bool (fun _ => True) (fun _ => True) true trivial
  exact hn trivial


-- F8 — False analogy to machine guns
theorem shared_attributes_do_not_entail_shared_legal_class :
    ¬ (∀ (Arm : Type) (SharesManyAttributes SameLegalClass : Arm → Arm → Prop),
        ∀ a b, SharesManyAttributes a b → SameLegalClass a b) := by
  intro h
  exact h Bool (fun _ _ => True) (fun _ _ => False) true false trivial


-- F9 — Division from cartridge effects to platform classification
theorem component_property_does_not_classify_platform :
    ¬ (∀ (Cartridge Platform : Type)
        (Dangerous : Cartridge → Prop) (Uses : Platform → Cartridge → Prop)
        (Bannable : Platform → Prop),
        ∀ p c, Uses p c → Dangerous c → Bannable p) := by
  intro h
  exact h Bool Bool (fun _ => True) (fun _ _ => True)
    (fun _ => False) true true trivial trivial


-- F11 — Democratic enactment as constitutional evidence
theorem enactment_does_not_entail_constitutionality :
    ¬ (∀ (Law : Type) (DulyEnacted Constitutional : Law → Prop),
        ∀ l, DulyEnacted l → Constitutional l) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial


-- F12 — Majoritarian denominator substituted for an individual right
theorem majority_opposition_does_not_negate_protection :
    ¬ (∀ (Activity : Type) (MajorityOpposes Protected : Activity → Prop),
        ∀ a, MajorityOpposes a → ¬ Protected a) := by
  intro h
  have hn := h Bool (fun _ => True) (fun _ => True) true trivial
  exact hn trivial


-- O2 — Multi-actor historical massacres treated as the analogue for a lone shooter
theorem shared_harm_does_not_entail_relevant_analogy :
    ¬ (∀ (Event : Type) (SameHarm RelevantAnalogue : Event → Event → Prop),
        ∀ old modern, SameHarm old modern → RelevantAnalogue old modern) := by
  intro h
  exact h Bool (fun _ _ => True) (fun _ _ => False) true false trivial


-- O3 — Sales rank treated as constitutional coverage
theorem sales_rank_does_not_entail_protection :
    ¬ (∀ (Arm : Type) (SecondBestSelling Protected : Arm → Prop),
        ∀ a, SecondBestSelling a → Protected a) := by
  intro h
  exact h Bool (fun _ => True) (fun _ => False) true trivial


end FallaciesSweep
