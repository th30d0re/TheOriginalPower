**1. Spoken-line bans: PASS**

I stripped HTML comments from [script_source.md](../script/script_source.md). Counts in spoken text: `queued` 0, `verification` 0, `public repository` 0, `between seventeen ninety-one and eighteen sixty-eight` 0, `every ban upheld over the last decade` 0. The 200,000 stun-gun count sits in Alito's Caetano concurrence at [script_source.md:41](../script/script_source.md:41) and [script_source.md:560](../script/script_source.md:560). The script assigns the count to the concurrence in both places.

**2. Quotes and facts: FAIL**

I sampled 15 spoken argument claims spread across the script and compared each with [official_aligned.json](../transcript/official_aligned.json). Nine held up. Six overstated the record. They appear in the ranked list below.

**3. Manifest and audio: PASS**

[manifest.json](../studio/public/interjections/manifest.json) holds 108 items. The current script parses to 108 Emmanuel turns. Every text matches in order. Every file exists in `studio/public/interjections/`. Every file has nonzero size. Manifest durations match the WAV durations. Word rates run 117 to 190 words per minute against the 150-word benchmark. Every `at` equals the end of the preceding clip in [clips.yaml](../script/archive/clips.yaml). The 14 opening turns sit at 0. Turns rendered: **108 / 108**. [INTERJECTIONS.md](../studio/INTERJECTIONS.md:24) still says 2 / 108. That status note is stale.

**4. Studio playback code: PASS**

[useInterjections.ts:108](../studio/src/useInterjections.ts:108) pauses the hearing and stores its clock in `hearingHold`. [useInterjections.ts:69](../studio/src/useInterjections.ts:69) restores that clock and resumes play. [App.tsx:27](../studio/src/App.tsx:27) builds the saved session from the hearing element alone. The interjection element clock reaches no save path. [App.tsx:114](../studio/src/App.tsx:114) plays `/audio/25-238.mp3` as a source. [prepare.py:103](../studio/scripts/prepare.py:103) links that file to the raw recording. Hashes match. Code edits the hearing file in zero places I opened.

**Problems, ranked by viewer impact**

1. Colt admission overstated. [script_source.md:441](../script/script_source.md:441) says Prelogar admitted her test could have justified banning the Colt revolver. Transcript 136:12–136:22 gives a conditional answer about regulating an arm after an outlier showing. Fix: say she accepted possible regulation under that showing.
2. Medieval statutes added to the wrong exchange. [script_source.md:353](../script/script_source.md:353) adds medieval English statutes to Prelogar's answer to Thomas. Transcript 108:8–109:2 covers affray laws, slungshots, a machine-gun ban, Bowie knives, and small concealable handguns. Fix: cut the medieval clause from this exchange.
3. Grenade answer invented. [script_source.md:260](../script/script_source.md:260) says Sauer answered that grenades fail empirically and historically. Transcript 69:15 states the common-use requirement and turns to automatic weapons. Fix: quote the common-use answer and drop the grenade-specific claim.
4. Voluntary rejection added. [script_source.md:292](../script/script_source.md:292) says Sauer claimed the people declined machine guns. Transcript 84:23 says the people have not taken up machine guns in significant numbers. Fix: use Sauer's wording.
5. Two quotations reworded. [script_source.md:381](../script/script_source.md:381) reverses Prelogar's sentence at transcript 116:4. [script_source.md:337](../script/script_source.md:337) changes `regulations` to `restrictions` from transcript 105:18. Fix: restore both original wordings.
6. Credit shifted to Thomas. [script_source.md:71](../script/script_source.md:71) says Thomas locks in the step order. Transcript 5:18 shows Thomas asking the order question and Patterson stating the steps at 5:22. Fix: credit Patterson with the answer.
