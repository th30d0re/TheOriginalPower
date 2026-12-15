# Lexifina lean-us-law: what it says about the laws this video cites

Checked 2026-12-07. Repo: https://github.com/lexifina/lean-us-law (CC0-1.0, ~930 MB, pushed 2026-12-08T03:36Z).
Local sparse clone: ../tools/lean-us-law (only the folders below are checked out, 92 MB).
Blog post: https://lexifina.com/blog/logical-errors-in-us-law (Alan Yahya, 2026-12-05).

## Second Amendment
- Text: Godel/data/constitution.jsonl `/us/const/amdt2` stores the words exactly as GPO House Doc 110-50,
  and identical to the video's quote (script_source.md; scenesSources2A.tsx).
- Structure: UsLaw/Const/Text.lean `«amdt2»` is a stub: id + `.inForce`, no clauses.
- Formal reading: Godel/Readings/Constitution.lean:528-531
  `⟨⟨.amendment, 2, 0, 0⟩, .right .people .infringeArms⟩` (3 of 3 model readings agree, 0 repairs).
  - The holder is `.people`. The militia clause gets no operative rule (it is kept only as a comment).
    That matches Heller's reading of the prefatory clause.
  - Contrast: Amendment I is `.limit .congress ...` (it names Congress). Amendment II names no government actor.
  - Amendment XIV s.1 is `.limit .states ...`; nothing links it to Amendment II. Incorporation (McDonald) is case
    law, which the model does not encode.

## Cases
UsLaw/Scotus has OT2007-OT2024 as section stubs (facts/held parts) plus reference edges (R0):
- Heller 07-290 (OT2007/S0.lean:122), McDonald 08-1521 (OT2009/S0.lean:141), Bruen 20-843 (OT2021/S0.lean:31),
  Rahimi 22-915 (OT2023; R0 links it to 18 U.S.C. 922(g)(8)), Cargill 22-976 (OT2023; R0 links it to 26 U.S.C. 5845(b)).
- Holdings are not encoded as rules. No reasoning is checked.
- Faults/Usc/HeldUnconstitutional lists 22 U.S.C. sections. None is a Second Amendment holding, because Heller (D.C. Code)
  and Bruen (N.Y. law) struck down non-federal laws, which that list does not cover.

## Statutes we cite
| Law | In repo? | Faults found |
|---|---|---|
| Cook County Code 54-211 | No (no county law) | — |
| Conn. Gen. Stat. 53-202a | Yes, structure + refs (States/CT/Code/T53/S0.lean:135) | none |
| 720 ILCS 5/24-1.9 (PICA) | Yes (`/us/il/code/t720/s5_24-1.9`) | none |
| RCW 9.41.390 (WA ban) | Yes | **Expired:** (2)(d) exception "for the limited period of 90 days after April 25, 2023" ran out July 2023 and is spent (States/WA/Faults/Expired/F11.lean:60) |
| N.Y. Penal Law 265.03 (Taylor) | No (no NY in the state set) | — |
| 18 U.S.C. 922 | Yes | (s)(1) interim Brady handgun wait expired 1998, still codified as live; (y)(3)(A)(i) and (y)(3)(B) cite the wrong subparagraph; plus "So in original" word slips at (a)(8)(C), (d)(6), (q)(1)(C), (t)(4) |
| 18 U.S.C. 923(e), 926(a) | Yes | stale "Secretary's" after authority moved to the Attorney General |
| 18 U.S.C. 921(a)(18) | Yes | punctuation slip |
| 40 U.S.C. 5104(a)(4) | Yes | cites "section 921(3) of title 18", omitting (a) |
| 26 U.S.C. 5845 (NFA) | Yes | none |
| Conn. Gen. Stat. 53-202w(g) | Yes | duplicated clause (typo) |

## Limits
- State laws are stored as structure and cross-references only, with no rules. A clean result means "no reference or
  wording fault found", not "the law is consistent".
- Nothing here tests a law against the Constitution. Their model checks law against itself.
- Company blog + repo, not peer reviewed. Faults found "by reading" were judged by a model, then a second reading.
