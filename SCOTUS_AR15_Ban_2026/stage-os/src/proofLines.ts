/** The reason-test proof: a counterexample to the reason test. Off stage since 2026-12-06; Lean appears only after the line that introduces it. */
export const proofLines = [
  ['theorem reason_does_not_cover_ban {Arm : Type}', 'Name of the proof.'],
  ['    (Banned HighCap : Arm → Prop) (ar15_5rd : Arm)', '2 predicates and 1 rifle.'],
  ['    (hBanned : Banned ar15_5rd)', 'Given: this rifle is banned.'],
  ['    (hLow : ¬ HighCap ar15_5rd)', 'Given: its magazine is small.'],
  ['    : ¬ (∀ a, Banned a → HighCap a) :=', 'The proposed rule is false.'],
  ['  fun h => hLow (h ar15_5rd hBanned)', 'This rifle is the counterexample.'],
] as const;
