# Batch 14: a new opening for the video

You are the continuing writer for Emmanuel's spoken lines. The last session filled its context, so this one starts from its notes. Read `script/new_thoughts/STATE.md` (the handoff rules and Batch 12 and 13 entries), then `batch_12.md`, which is recorded and shows his voice and format. Read nothing else unless this brief names it.

Write `script/new_thoughts/batch_14.md`. Change no other file except `STATE.md`. Nothing gets recorded until Emmanuel reads the text.

## What he asked for, in his own words

> I kind of want to be like, if there's one video that I wish got in front of the justices while they deliberate on this ruling, it's this one. We're going to do a code review of everything going on. I'm aiming for this to be the most detailed review of oral arguments on the internet.

Keep his phrasing as close as spoken grammar allows. It is the heart of the opening. Say "I'm aiming for" the most detailed review. Never claim it already is.

## The three turns to replace

They play back to back before the hearing starts. All use `at=8.75`.

1. `action=replace:Justices, welcome to a code review`
   > Justices, welcome to a code review of Khaya versus Cook County, consolidated with Grant versus Higgins, argued December second, twenty twenty-six. I am Emmanuel Theodore, author of The Original Power. You maintain the code that compiles the Constitution into rules. Cook County and Connecticut are running exploits against bugs sitting in your own opinions. We will play the official audio in order. At each pause, we trace the exchange back to the bug in your precedent and state the patch. Review your own code.
2. `action=replace:Here is how this review works`
   > Here is how this review works. The Constitution is the specification. Your Second Amendment opinions are the codebase that compiles that text into rules for lower courts and legislatures. Ten open bugs fire across this argument, and one habit drives the biggest ones. For decades, this Court has stepped around machine guns and the anti-tyranny purpose it named in Heller, forcing contradictions into military use, dangerous and unusual, common use, and how it describes the same rifle. Cook County and Connecticut ran exploits straight through those gaps. At each pause, I will trace the bug back to earlier visits and state both the first step under current precedent and the full fix on parity.
3. `action=replace:Why review precedent like production software`
   > Why review precedent like production software? Constitutional law is an executable specification over human liberty. Leave an undefined function in code and someone finds an exploit. Leave undefined terms and contradictory branches in precedent and states route bans through the gaps. Citizens then face prison for one rifle while an equally lethal rifle sits legal beside it.

## Outline

**Turn 1, the hook (25 to 35 seconds).** Open on his wish: if one video could reach the justices while they deliberate on this ruling, he wants it to be this one. Then the plan: a code review of everything going on in the argument. Then the aim: the most detailed review of oral arguments on the internet. Say who he is and name the two cases and the date in one short sentence. This turn talks to the viewer.

**Turn 2, how it works (25 to 35 seconds).** Keep "Here is how this review works." as the exact first sentence. The screen changes on it. Here he turns to the justices and stays respectful. Specification, codebase, ten open bugs, official audio in order, and at each pause the bug, the first step, and the full fix: parity.

**Turn 3, why it matters (15 to 25 seconds).** Keep "Why review precedent like production software?" as the exact first sentence. The screen changes on it. Undefined terms become exploits. A person can go to prison for one rifle while an equally lethal rifle sits legal beside it. Name the machine-gun habit here in one sentence if turn 2 has no room. End on a short line that leads into the specification, since the next recorded turn begins "Start with the specification itself."

## Rules

- All three turns together must run shorter than today's 104 seconds. Aim for 75 to 90.
- The turns must not repeat each other. "At each pause" appears once.
- Plain spoken sentences. It should sound like a person talking to a friend, then to a judge.
- Firm and respectful toward the justices. No mockery.
- The case is still undecided. Do not predict the result.
- No whitelist or blacklist. Spell out digits for the voice. No redefinition of Lean.
- Add no new facts. Every fact you need is in the three turns above.
- Same block format as `batch_12.md`: `<!-- NEW at=8.75 thread=P notes= action=replace:… -->`, the speaker line `Emmanuel Theodore (00:08)`, a VISUAL comment, then one paragraph.

## Checks

Run `python3 ../tools/check_antithesis.py script/new_thoughts/batch_14.md` and fix what it finds. Add a short Batch 14 entry to `STATE.md`. Do not start other agent CLIs, do not use osascript, do not commit, do not record audio.

End with the word count and estimated seconds for each turn.
