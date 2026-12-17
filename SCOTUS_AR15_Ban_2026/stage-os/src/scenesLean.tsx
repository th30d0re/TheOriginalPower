import React from 'react';
import {sourceById} from './config';
import {fitText} from './fit';
import {ColoredSpansView, leanSpans} from './leanHighlight';
import {ArrowCell, Cell, Column, Desktop, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';
import {firstUses, keyAt} from './leanGlossary';
import {proofLines} from './proofLines';

// `say` is the spoken phrase that lights the row. `code` is copied from the Lean files (tests check that).
type LeanRow = {say: string; text: string; code?: string; plain?: string};
export type LeanDeck = {
  match: string;
  from?: string;
  to?: string;
  file: string;
  textFirst?: boolean;
  /** Folder of `file`, from the TheOriginalPower root, when it is not formal/Formal/ (an outside repo). */
  root?: string;
  /** Status shown when every row is up, in place of "0 errors". */
  doneStatus?: string;
  /** Source cards, in place of the Second Amendment card. */
  sources?: string[];
  rows: LeanRow[];
};

const IMPORT: LeanRow = {say: '', code: 'import Formal.SecondAmendment', text: 'Start from the amendment.'};

export const LEAN_DECKS: LeanDeck[] = [
  {
    match: 'I wrote the Second Amendment in Lean',
    file: 'SecondAmendment.lean',
    rows: [
      {say: '', code: 'def SecondAmendment (w : World) : Prop :=', text: 'The sentence, as code.'},
      {say: 'a law that infringes is void', code: 'theorem infringing_law_is_void', text: 'A law that infringes is void.'},
      {say: 'the militia clause', code: 'theorem preface_does_not_change_command', text: 'Reason or condition, same command.'},
      {say: 'undefined', code: 'Infringes : Law → Person → Act → Thing → Prop', text: 'Undefined. Your opinions fill it in.'},
      {say: 'Downstream, our proofs', code: 'import Formal.SecondAmendment', text: 'Proofs about the right start here.'},
    ],
  },
  {
    match: 'Our Lean proof shows that local',
    file: 'ARBanTests.lean',
    rows: [
      IMPORT,
      {say: 'lets every ban', code: 'theorem local_count_switches_off_the_text', text: 'Count locally: every ban escapes it.'},
      {say: 'Our companion proof', code: 'theorem common_arm_ban_is_void', text: 'Count nationally: the ban is void.'},
    ],
  },
  {
    match: "Kagan's machine-gun comparison",
    from: 'Given the premises that handguns',
    to: 'As a first step',
    file: 'ARBanTests.lean',
    rows: [
      IMPORT,
      {say: 'making convertibility', code: '(rule : ∀ a, Convertible a → Bannable h a)', text: '“It can be converted” bans an arm.'},
      {say: 'contradicting Heller', code: 'theorem convertibility_contradicts_the_text', text: 'That would ban handguns too.'},
    ],
  },
  {
    match: 'Sentence one brings back',
    from: 'Our proof shows that turning',
    to: 'Unusually dangerous deletes',
    file: 'ARBanTests.lean',
    rows: [
      {say: '', code: 'theorem or_rewrite_contradicts_heller', text: 'OR breaks the handgun holding.'},
      {say: 'an OR rule', code: 'theorem or_rewrite_empties_right', text: 'OR protects zero firearms.'},
    ],
  },
  {
    match: "Now let's import the amendment",
    file: 'ARBanTests.lean',
    rows: [
      IMPORT,
      {say: '', code: 'theorem or_rule_permits_total_ban', text: 'Change AND to OR.'},
      {say: 'the amendment still holds', code: 'SecondAmendment w ∧', text: 'The amendment still holds.'},
      {say: 'one valid law bans every arm', code: '∃ law, w.Valid law ∧ ∀ a, h.Bans law a', text: 'One valid law bans every arm.'},
      {say: "Let's restore the AND", code: 'theorem common_arm_ban_is_void', text: 'With AND, that ban is void.'},
    ],
  },
  {
    match: 'Justice Kagan asked whether an arm would stay protected',
    from: 'The Original Power turns',
    to: 'Bruen gives the same answer',
    file: 'StateViolence.lean',
    sources: ['mason_va_1788', 'va_1680', 'cruikshank553'],
    rows: [
      {say: 'First, a working system', code: 'w.directed > w.baseline', text: 'The system beats scattered violence.'},
      {say: 'Second, arms check', code: 'w.stateArmed + w.directed ≤ w.stateDisarmed', text: 'Arms check the system.'},
      {say: 'Lean proves that a ban', code: 'theorem no_threshold_justifies_a_ban', text: 'No amount of violence justifies it.'},
      {say: 'dropping either premise', code: 'theorem needs_arms_check', text: 'Drop a premise: the proof fails.'},
    ],
  },
  {
    match: "We aren't the only ones compiling law",
    file: 'Constitution.lean',
    root: 'tools/lean-us-law/Godel/Readings/',
    doneStatus: 'errors found',
    sources: ['lexifina_repo', 'lexifina_blog', 'usc922s', 'rcw941390'],
    rows: [
      {say: '', code: 'def «amdt2» : Rules := [', text: 'Lexifina: the Second Amendment.'},
      {say: 'a right held by the people', code: '.right .people .infringeArms', text: 'A right of the people.'},
      {say: 'The militia clause produced', code: '-- A well regulated Militia', text: 'Militia clause: a comment, no rule.'},
      {say: 'more than two thousand', plain: '2,365 logic errors', text: 'in federal law, they report.'},
      {say: "The Brady Act's", plain: '18 U.S.C. 922(s)', text: 'Expired 1998. Still written as live.'},
      {say: "Washington's twenty twenty-three", plain: 'RCW 9.41.390(2)(d)', text: 'Expired July 2023. Still there.'},
    ],
  },
  {
    // The Bruen and Rahimi line. Its own proof, so the screen matches the words (it showed the AR-15 reason test before).
    match: 'Bruen in twenty twenty-two ended balancing',
    file: 'Bruen.lean',
    sources: ['bruen17', 'rahimi691'],
    rows: [
      {say: '', code: 'def Upheld (covers : Bool) (past : List Law)', text: "Bruen's two steps."},
      {say: 'Plain text creates presumptive protection', code: '  covers = false ∨ ∃ h ∈ past, Analogue h law', text: 'Step 1: text. Step 2: history.'},
      {say: 'two metrics', code: '  law.how ≤ old.how ∧ law.why = old.why', text: 'How it burdens. Why it exists.'},
      {say: 'Rahimi in twenty twenty-four', code: 'theorem rahimi (surety order : Law)', text: 'Rahimi: surety laws match.'},
      {say: 'never trapped in amber', code: 'theorem one_analogue_suffices', text: 'One match is enough.'},
      {say: 'still fail when they burden', code: 'theorem beyond_founding_practice_fails', text: 'Heavier burden: it fails.'},
    ],
  },
];

/** Where each symbol is first explained. The decks come first. The reason-test proof (ProofScene) is off stage: no Lean before "I wrote the Second Amendment in Lean". */
export const LEAN_KEYS = firstUses([
  ...LEAN_DECKS.map((d) => ({key: d.match, lines: d.rows.map((r) => r.code ?? '')})),
  {key: 'proof', lines: proofLines.map(([code]) => code)},
]);

/** The proof that is on stage now, or null. */
export function leanDeckAt(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): LeanDeck | null {
  // The spoken text writes "sentence one" and similar openings; match on any part, as scenes.json does.
  const deck = LEAN_DECKS.find((d) => interjection.text.includes(d.match));
  if (!deck) return null;
  const from = deck.from ? phraseAt(tokens, words, deck.from) : 0;
  const to = deck.to ? phraseAt(tokens, words, deck.to) : Infinity;
  return ms >= from && ms < to ? deck : null;
}

type Props = {deck: LeanDeck; ms: number; words: WordInterval[]; tokens: string[]};

export function LeanScene({deck, ms, words, tokens}: Props) {
  const start = deck.from ? phraseAt(tokens, words, deck.from) : 0;
  let opening = 0;
  const rows = deck.rows.map((r) => ({...r, at: r.say ? phraseAt(tokens, words, r.say) : start + 500 + 1600 * opening++}));
  const current = rows.reduce((best, r, i) => (ms >= r.at && (best < 0 || r.at >= rows[best].at) ? i : best), -1);
  const done = rows.every((r) => ms >= r.at);
  // Lean's editor marks the line it is checking with an orange bar in the gutter. Ours fills until the next row starts.
  const nextAt = (i: number) => rows.slice(i + 1).reduce((min, r) => Math.min(min, r.at), Infinity);
  const endMs = Math.max(...rows.map((r) => (Number.isFinite(r.at) ? r.at : 0)), 0) + 4000;
  const checking = (i: number) => {
    const from = rows[i].at;
    const to = Number.isFinite(nextAt(i)) ? nextAt(i) : endMs;
    return i === current && ms < to ? Math.max(0, Math.min(1, (ms - from) / Math.max(1, to - from))) : null;
  };
  const legend = keyAt(LEAN_KEYS.get(deck.match), current);
  const columns = deck.textFirst ? '700px 84px 1fr' : '920px 84px 1fr';
  const size = (text: string, mono: boolean, maxWidth: number) =>
    fitText({scene: 'lean', text, maxWidth, maxHeight: 76, size: 38, family: mono ? 'mono' : 'sans', weight: 500, lineHeight: 1.15, maxLines: 1}).size;

  return (
    <Desktop
      workspace="proofs"
      status={done ? deck.doneStatus ?? '0 errors' : 'checking'}
      source={deck.sources ? deck.sources.map(sourceById).filter((x): x is NonNullable<typeof x> => Boolean(x)) : sourceById('second_amendment')}
      footerMeta={legend.length
        ? {eyebrow: 'KEY · WHAT THE SYMBOLS MEAN', title: legend.slice(0, legend.length > 2 ? 2 : 1).map((t) => t.means).join('   '), detail: legend.slice(legend.length > 2 ? 2 : 1).map((t) => t.means).join('   ')}
        : {eyebrow: 'LEAN 4 · MACHINE-CHECKED', title: (deck.root ?? 'formal/Formal/') + deck.file, detail: deck.root ? 'An outside team\'s model of US law.' : 'Checks the logic. The premises stay open to dispute.'}}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title={deck.file} enterAt={0} enterMode="scan" active>
          <Column gap={10} grow rows={`repeat(${rows.length}, minmax(0, 1fr))`}>
            {rows.map((r, i) => {
              const tone = i === current ? ' active' : ms >= r.at ? ' cyan' : '';
              const english = (
                <Cell id={`lean-text-${i}`} key="text" revealAt={deck.textFirst ? 0 : r.at + 250} ms={ms}>
                  <div className={'proof-note' + tone} style={{fontSize: size(r.text, false, deck.textFirst ? 650 : 540), lineHeight: 1.15}}>{r.text}</div>
                </Cell>
              );
              const code = r.code ?? r.plain ?? '';
              const lean = (
                <Cell id={`lean-code-${i}`} key="code" revealAt={r.at} revealMode="wipe" fadeDuration={600} ms={ms}>
                  <div className={'proof-code' + tone} style={{fontSize: size(code, true, deck.textFirst ? 770 : 860), lineHeight: 1.15}}>
                    {checking(i) !== null && (
                      <span className="lean-gutter" aria-hidden data-progress={Math.round((checking(i) ?? 0) * 100)}>
                        <i style={{height: `${((checking(i) ?? 0) * 100).toFixed(1)}%`}} />
                      </span>
                    )}
                    <ColoredSpansView spans={r.code ? leanSpans(code) : [{text: code, role: 'default'}]} />
                  </div>
                </Cell>
              );
              const arrow = (
                <Cell id={`lean-arrow-${i}`} key="arrow" revealAt={r.at} ms={ms} justify="center">
                  <ArrowCell progress={ease((ms - r.at) / 340)} tone={i === current ? 'gold' : 'cyan'} />
                </Cell>
              );
              return (
                <Row key={r.text} columns={columns} gap={14} align="stretch">
                  {deck.textFirst ? [english, arrow, lean] : [lean, arrow, english]}
                </Row>
              );
            })}
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
