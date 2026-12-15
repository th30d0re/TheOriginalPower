# Batch 12: finish the 13 older drafts and add one new turn

You are the continuing writer for Emmanuel's spoken lines. The last session filled its context, so this one starts from its notes. Read `script/new_thoughts/STATE.md` first, then `batch_11.md`, which is recorded and shows his current voice and format. Skip the other batches unless named below.

Write `script/new_thoughts/batch_12.md`. It replaces the unrecorded drafts in `batch_01.md` (11 turns) and `batch_03.md` (2 turns), and it adds one new turn. 14 turns in total. Leave `batch_01.md`, `batch_03.md`, `script/script_source.md` and everything in `studio_next/` unchanged. Nothing gets recorded until Emmanuel reads the text.

Read `batch_01.md`, `batch_03.md` and `script/new_thoughts/neighbors_12.md`. The last file holds the lines already recorded near each spot. Use the same block format as `batch_11.md` (`<!-- NEW at=… thread=… notes=… action=… -->`, speaker line, VISUAL, prose with SOURCE comments).

## Emmanuel's answers

1. **0:32:24 (at=1943.74).** He confirmed it: a rifle is easier to control than a handgun. Say that plainly as his point, then use the reasons *Heller* p. 629 gives for choosing a handgun. Keep Patterson's missed chance.
2. **1:26:47.** Approved: the Mini-14 section replaces "Here is the engineering answer." Use `at=5207.87`, so it stays after the "The United States entered this case" line. Keep "Here is the engineering answer." as the exact first sentence. The 3D comparison on screen starts on it.
3. **Glock switch. He wants it in.** This is the new turn. Outline below.

## New turn: the Glock switch (at=5100.84, action=add, notes=488aa6ad-e305-439d-b00d-570c550785e4)

It plays right after Justice Jackson finishes. Her words (101:12): these rifles are capable of "inflicting damage that handguns really can't. I mean, they're just incomparable in terms of the damage and the threat."

His note: he disagrees, because a Glock with a switch becomes a fully automatic pistol, in essence a machine pistol, and can do as much damage as a semiautomatic rifle, if not more.

Outline:
- Quote her short phrase and disagree with respect.
- Concede that one rifle round hits harder than one pistol round, and that rifle rounds defeat soft body armor.
- A Glock fitted with a switch fires automatically. Federal law already classes the switch itself as a machine gun (26 U.S.C. § 5845(b)). Total damage also depends on how many rounds land and how fast, so in his view a switched Glock can do as much damage as a semiautomatic rifle, or more. Mark that as his view.
- If you can open the FBI's LEOKA data, give the number of officers killed with handguns and with rifles over a stated period. If you cannot open it, leave the numbers out.
- The turn: if the worst thing a gun can be turned into decides its protection, handguns lose protection and *Heller* breaks. So that test cannot be the rule.
- Do not praise or condemn the federal ban on switches. His position is parity, and this turn must not contradict it.
- Never say how a switch works, how it is made, where it goes, or how to get one.

## Changes to all 13 older drafts

- **Parity.** He holds that the Second Amendment includes resisting tyranny, which requires parity. Select-fire is only the first step. Fix every place that treats select-fire as the full patch or a boundary to keep, including the last sentences of the 1:26:47 and 2:12:23 turns.
- **1:04:29 turn.** Sauer says the M-16 is "not in common use". Tie that to the machine-gun loophole: they are rare because they were taxed and then frozen. Use one sentence; a recorded line explains it in full later.
- **Do not repeat recorded lines.** Cut any point that `neighbors_12.md` already makes, or turn it into a short callback. The 0:22:53 and 0:23:24 turns overlap most with the recorded lines at 1404.47. Also check the Mini-14 point: explain it once, in the first turn, and refer back to it afterward.
- **Shorter.** Aim for 25 to 50 seconds each (65 to 130 words). The 1:26:47 turn may run to 75 seconds.
- Do not redefine Lean. Say "our proof".
- Name a bug when it returns, and say where we met it, as `batch_11.md` does.
- Do not say whitelist or blacklist. Do not speak page numbers unless the point needs one.
- Keep the corrections you already made (Caetano facts, proprietary Ruger magazines, Cook County bans the Mini-14 by name).
- Suicides and homicides have different root causes. Do not mix them.

## Checks

Run `tools/check_antithesis.py` from the parent repo on the new file. Keep every quotation word for word. Spell out digits and symbols for the voice. Sentence ends for `add` placements must match the hearing audio. Update `STATE.md`. Do not start other agent CLIs, do not use osascript, do not commit, and do not record audio.

End with: the file written, the turn count, the total length, and anything you could not verify.
