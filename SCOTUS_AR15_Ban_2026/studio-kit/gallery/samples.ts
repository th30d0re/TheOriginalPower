import type { Payload } from '../src/schema';

export const sampleTerminal: Payload = {
  kind: 'terminal',
  title: 'zsh — SCOTUS_AR15_Ban_2026',
  lines: [
    { kind: 'cmd', text: 'lake build' },
    { kind: 'ok', text: 'Build completed successfully (8715 jobs).' },
    { kind: 'cmd', text: 'grep -c possession analogue_table.md' },
    { kind: 'out', text: '14' },
  ],
};

export const sampleDiff: Payload = {
  kind: 'diff',
  file: 'heller.lean',
  hunks: [
    {
      header: '@@ 554 U.S. 627 @@',
      lines: [
        { op: ' ', text: 'theorem prot_def (a : Arm) : Prot a ↔ D a ∧ U a := by' },
        { op: '-', text: '  ¬Prot(a) ↔ D(a) ∧ U(a)' },
        { op: '+', text: '  ¬Prot(a) ↔ D(a) ∨ U(a)' },
        { op: ' ', text: '  admit' },
      ],
    },
  ],
};

export const sampleReview: Payload = {
  kind: 'review',
  author: 'Argument Studio',
  path: 'transcript/official.md',
  line: 'p.123:3',
  severity: 'blocking',
  body: 'The reason moved: **penetration → capacity**. Both statutes ban by model and features.',
  verdict: 'fail',
};

export const sampleChecks: Payload = {
  kind: 'checks',
  title: 'CI — argument-review',
  checks: [
    { name: 'lean / SecondAmendment', status: 'pass', detail: '0 sorry' },
    { name: 'lean / Fallacies', status: 'pass', detail: '0 sorry' },
    { name: 'factcheck / C058 statute text', status: 'pending', detail: 'awaiting primary PDF' },
    { name: 'history / Bruen window', status: 'fail', detail: 'analogue outside 1791–1868' },
  ],
};

export const sampleLint: Payload = {
  kind: 'lint',
  file: 'respondents_brief',
  items: [
    {
      loc: '¶12:4',
      rule: 'fallacy/moving-predicate',
      level: 'error',
      message: 'Predicate shifted mid-argument without notice',
      speaker: 'Prelogar',
    },
    {
      loc: '¶18:1',
      rule: 'fallacy/special-pleading',
      level: 'error',
      message: 'Standard applied to petitioners only',
    },
    {
      loc: '¶31:6',
      rule: 'history/outside-window',
      level: 'warning',
      message: 'Citation post-dates Bruen historical window',
      speaker: 'Alito',
    },
  ],
};

export const sampleBlame: Payload = {
  kind: 'blame',
  rows: [
    {
      ref: 'p.123:3',
      speaker: 'Prelogar',
      time: '1:42:26',
      text: 'Congress could ban these weapons because they combine penetration and capacity.',
    },
    {
      ref: 'p.122:22',
      speaker: 'Alito',
      time: '1:42:13',
      text: 'What about the text of the statute Congress actually passed?',
    },
  ],
};

export const sampleLean: Payload = {
  kind: 'lean',
  theorem: 'or_rewrite_contradicts_heller',
  hyps: [
    { name: 'hD', type: 'D handgun' },
    { name: 'hProt', type: 'Prot handgun' },
    {
      name: 'orRule',
      type: '∀ a, ¬ Prot a ↔ (D a ∨ U a)',
    },
    { name: 'h₂', type: '¬ Prot handgun' },
  ],
  goal: 'False',
  highlight: 3,
};

export const galleryItems: { id: string; label: string; payload: Payload }[] = [
  { id: 'terminal', label: 'TerminalPanel', payload: sampleTerminal },
  { id: 'diff', label: 'DiffBlock', payload: sampleDiff },
  { id: 'review', label: 'ReviewComment', payload: sampleReview },
  { id: 'checks', label: 'CheckRuns', payload: sampleChecks },
  { id: 'lint', label: 'LintReport', payload: sampleLint },
  { id: 'blame', label: 'BlameView', payload: sampleBlame },
  { id: 'lean', label: 'LeanInfoview', payload: sampleLean },
];