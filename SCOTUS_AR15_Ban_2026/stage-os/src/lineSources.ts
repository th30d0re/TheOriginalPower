import {sourceById} from './config';
import {phraseAt} from './scenesFeatures';
import type {Source, WordInterval} from './types';

export type LineSourceEntry = {
  source: string;
  cue: string;
};

export type LineSourceRule = {
  match: string;
  sources: readonly LineSourceEntry[];
};

// Matches use opening words so new recordings can receive cards before their
// manifest IDs exist. Each cue takes over when its first word is spoken and
// remains active until the following cue.
export const lineSources: readonly LineSourceRule[] = [
  {
    match: 'Justice Kagan asked whether an arm would stay protected',
    sources: [
      {source: 'argument_transcript', cue: 'Justice Kagan asked'},
      {source: 'mason_va_1788', cue: 'On June fourteenth'},
      {source: 'va_1680', cue: 'Since sixteen eighty'},
      {source: 'cruikshank553', cue: 'Colfax and Cruikshank'},
    ]},
  {
    match: 'Dexter Taylor shows where a possession-only rule leads',
    sources: [
      {source: 'gothamist_taylor', cue: 'Dexter Taylor shows'},
      {source: 'brooklyn_da_taylor', cue: 'In twenty twenty-four'},
      {source: 'saf_darkeh', cue: 'According to his lawyer'},
      {source: 'brooklyn_da_taylor', cue: 'Justice Darkeh sentenced'},
    ],
  },
  {
    match: "Let's look at what the state did here. Nobody was hurt",
    sources: [
      {source: 'ny_pl_26503', cue: 'His top charge'},
      {source: 'marbury180', cue: 'Chief Justice Marshall wrote'},
      {source: 'bruen26lawabiding', cue: 'Bruen protects'},
      {source: 'bruen17', cue: 'Under Bruen, New York carries'},
      {source: 'duke_gunsmiths', cue: 'Estimates of gunsmiths'},
    ],
  },
  {
    match: "If there's one video I wish got in front",
    sources: [
      {source: 'docket', cue: 'The case is consolidated'},
      {source: 'argument_transcript', cue: 'argued December second'},
    ],
  },
  {
    match: 'In June twenty twenty-six, the Court consolidated',
    sources: [
      {source: 'docket', cue: 'In June twenty twenty-six'},
      {source: 'bevis31', cue: 'In Bevis versus Naperville'},
      {source: 'grant_petition', cue: 'In Grant versus Lamont'},
    ],
  },
  {
    match: 'Three lawyers argued on December second',
    sources: [
      {source: 'argument_transcript', cue: 'Three lawyers argued'},
      {source: 'docket', cue: 'The question asks whether'},
    ],
  },
  {
    match: "Let's look at how state game rules actually work",
    sources: [
      {source: 'ohio_deer', cue: 'Ohio specifies'},
      {source: 'michigan_deer', cue: 'Michigan ended'},
    ],
  },
  {
    match: 'That select-fire patch is step one',
    sources: [
      {source: 'machinegun_definition', cue: 'machine guns included'},
      {source: 'heller598', cue: 'In Heller'},
    ],
  },
  {
    match: 'We keep running into the common-use bug',
    sources: [
      {source: 'argument_transcript', cue: 'Sotomayor shifts it'},
      {source: 'declaration', cue: 'The Declaration of Independence'},
      {source: 'heller627', cue: 'Heller protected handguns'},
    ],
  },
  {
    match: 'Justice Sotomayor calls this a minority',
    sources: [
      {source: 'argument_transcript', cue: 'Justice Sotomayor calls'},
      {source: 'snope983', cue: 'In his twenty twenty-five Snope statement'},
    ],
  },
  {
    match: 'Kavanaugh echoes his Heller Two dissent',
    sources: [
      {source: 'snope983', cue: 'Kavanaugh echoes'},
      {source: 'heller627', cue: 'Heller Two dissent'},
    ],
  },
  {
    match: 'Sauer should have conceded single-shooter novelty',
    sources: [
      {source: 'argument_transcript', cue: 'Sauer should have conceded'},
      {source: 'mcdonald750', cue: 'under McDonald'},
    ],
  },
  {
    match: "Let's check Sauer's claim that the people have not taken",
    sources: [
      {source: 'argument_transcript', cue: "Check Sauer's claim"},
      {source: 'machinegun_definition', cue: "Let's look at the federal freeze"},
    ],
  },
  {
    match: 'The United States entered this case as amicus',
    sources: [
      {source: 'docket', cue: 'The United States entered'},
      {source: 'argument_transcript', cue: 'Sauer answered Jackson'},
    ],
  },
  {
    match: 'Connecticut ran that exact grandfathering design',
    sources: [
      {source: 'connecticut_law', cue: 'Connecticut ran'},
      {source: 'cook_county_law', cue: 'Cook County took the opposite path'},
    ],
  },
  {
    match: 'Alito cited Babak Sarani',
    sources: [
      {source: 'sarani2019', cue: 'Alito cited Babak Sarani'},
      {source: 'argument_transcript', cue: 'He asked Prelogar'},
    ],
  },
  {
    match: 'Justice Kavanaugh noted in his Snope statement',
    sources: [
      {source: 'snope983', cue: 'Justice Kavanaugh noted'},
      {source: 'argument_transcript', cue: 'at argument'},
    ],
  },
  {
    match: 'Bug eight, high priority',
    sources: [
      {source: 'snope983', cue: 'In Snope versus Brown'},
      {source: 'bevis31', cue: 'the First, Second, Fourth, and Seventh Circuits'},
    ],
  },
  {
    match: 'Bug ten, technical debt',
    sources: [
      {source: 'staples603', cue: 'In Staples versus United States'},
      {source: 'heller627', cue: 'Fourteen years later, Heller'},
    ],
  },
  {
    match: 'Everything audited across these two hours',
    sources: [
      {source: 'second_amendment', cue: 'The Second Amendment'},
      {source: 'heller598', cue: 'In Heller, this Court wrote'},
    ],
  },
  {
    match: 'Close these ten issues in Khaya and Grant',
    sources: [
      {source: 'docket', cue: 'Close these ten issues'},
      {source: 'staples603', cue: 'cite Staples alongside Heller'},
    ],
  },
  {
    match: 'The cheapest AR-fifteen I have seen',
    sources: [
      {source: 'illinois_foid', cue: 'Illinois requires'},
      {source: 'ct_long_gun', cue: 'Connecticut requires'},
      {source: 'hard_to_cancel', cue: 'roach motel'},
      {source: 'sunstein_sludge', cue: 'call it sludge'},
    ],
  },
  {
    match: 'Who needs an AR-fifteen',
    sources: [
      {source: 'fugitive_slave_act', cue: 'under the Fugitive Slave Act'},
      {source: 'christiana', cue: 'Christiana, Pennsylvania'},
      {source: 'saint_domingue_1802', cue: 'Napoleon sent an army'},
    ],
  },
  {
    match: "Earlier, Sauer explained how machine guns came to be banned",
    sources: [
      {source: "argument_transcript", cue: "Earlier, Sauer explained"},
      {source: "bruen_italian_brief", cue: "In nineteen eleven"},
      {source: "cong_record_1924", cue: "In nineteen twenty-four"},
      {source: "king_permit_1956", cue: "In nineteen fifty-six"},
    ],
  },
  {
    match: "Now follow the violence",
    sources: [
      {source: "nfa_report_1934", cue: "The committee report gave"},
      {source: "redlining_2024", cue: "Government redlining helped"},
    ],
  },
  {
    match: "Here's the bait and switch",
    sources: [
      {source: "nfa_hearing_1934", cue: "Here's the bait"},
      {source: "nfa_report_1934", cue: "Before the bill passed"},
      {source: "sugarmann_1988", cue: "Fifty-four years later"},
    ],
  },
  {
    match: "Now look at the power they used",
    sources: [
      {source: "nfa_hearing_1934", cue: "Now look at"},
    ],
  },
  {
    match: "That tax is now undoing the law",
    sources: [
      {source: "crs_nfa_2026", cue: "That tax is"},
    ],
  },
  {
    match: "Then came the freeze",
    sources: [
      {source: "cong_record_1986", cue: "Then came"},
    ],
  },
  {
    match: "Courts have upheld that ban under Congress's power",
    sources: [
      {source: "rybar_1996", cue: "Courts have upheld"},
    ],
  },
];

export function lineSourceAt(
  text: string,
  tokens: string[],
  words: WordInterval[],
  ms: number,
): Source | undefined {
  const lower = text.toLocaleLowerCase();
  const rule = lineSources.find((candidate) => lower.startsWith(candidate.match.toLocaleLowerCase()));
  if (!rule) return undefined;

  const active = rule.sources
    .map((entry) => ({entry, at: phraseAt(tokens, words, entry.cue)}))
    .filter(({at}) => ms >= at)
    .at(-1);
  return active ? sourceById(active.entry.source) : undefined;
}
