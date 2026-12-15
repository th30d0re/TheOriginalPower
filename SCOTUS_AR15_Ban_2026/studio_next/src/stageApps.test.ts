import {describe, expect, it} from 'vitest';
import {
  STAGE_APP_RULES,
  matchStageAppRule,
  phraseOffsetSeconds,
  resolveStageTakeover,
  stageTakeoverActive,
  type StageAppRule,
} from './stageApps';
import type {WordTiming} from './words';

const LINES = {
  june: 'In June twenty twenty-six, the Court consolidated Khaya versus Cook County with Grant versus Higgins.',
  fits: 'So what tracks gun violence best? A perfect match scores one.',
  headed: 'So where is the Court headed? Take everything in this next section as a prediction.',
  fiveFour: 'Right now this looks like five to four to strike down the categorical possession bans, with a real chance of six to three. Four justices looked firmly on the strike side. Justice Thomas kept driving the burden.',
  three: 'On the other side, three justices sounded ready to uphold the bans. Justice Sotomayor focused on mass-casualty capability.',
  middle: 'That puts Justice Barrett and Chief Justice Roberts right in the middle. Barrett seemed to lean toward striking the categorical bans.',
  close: 'Justices, let me close directly to the nine of you. You maintain this code.',
  tracker: "Now let's put the full bug tracker on the table. Justices, in Rahimi page seven forty-one.",
};

describe('STAGE_APP_RULES', () => {
  it('covers every requested opening line once', () => {
    const openings = [
      'In June twenty twenty-six, the Court consolidated',
      'So what tracks gun violence best?',
      'So where is the Court headed?',
      'Right now this looks like five to four',
      'On the other side, three justices',
      'That puts Justice Barrett and Chief Justice Roberts',
      'Justices, let me close directly to the nine of you',
      "Now let's put the full bug tracker on the table",
    ];
    expect(STAGE_APP_RULES.map((r) => r.match)).toEqual(openings);
  });

  it('maps each opening line to the expected app and view', () => {
    expect(matchStageAppRule(LINES.june)).toMatchObject({app: 'bugs', view: 'timeline'});
    expect(matchStageAppRule(LINES.fits)).toMatchObject({app: 'crime', view: 'fits'});
    expect(matchStageAppRule(LINES.headed)).toMatchObject({app: 'speaking-time'});
    expect(matchStageAppRule(LINES.fiveFour)).toMatchObject({
      app: 'leanings',
      highlightJustices: ['thomas', 'alito', 'gorsuch', 'kavanaugh'],
    });
    expect(matchStageAppRule(LINES.three)).toMatchObject({
      app: 'leanings',
      highlightJustices: ['sotomayor', 'jackson', 'kagan'],
    });
    expect(matchStageAppRule(LINES.middle)).toMatchObject({
      app: 'leanings',
      highlightJustices: ['barrett', 'roberts'],
    });
    expect(matchStageAppRule(LINES.close)).toMatchObject({app: 'bugs', view: 'assigned'});
    expect(matchStageAppRule(LINES.tracker)).toMatchObject({app: 'bugs', view: 'timeline'});
  });

  it('is case-insensitive and ignores later sentences that are not openings', () => {
    expect(matchStageAppRule(LINES.june.toUpperCase())?.app).toBe('bugs');
    expect(matchStageAppRule('Earlier we said: So where is the Court headed?')).toBeNull();
    expect(matchStageAppRule('Unrelated interjection about Heller.')).toBeNull();
  });
});

describe('resolveStageTakeover', () => {
  it('returns null without a narrated line', () => {
    expect(resolveStageTakeover(null, 0)).toBeNull();
    expect(resolveStageTakeover(undefined, 1)).toBeNull();
    expect(resolveStageTakeover('', 1)).toBeNull();
  });

  it('activates for the whole line when no cue is set', () => {
    expect(resolveStageTakeover(LINES.fits, 0)?.app).toBe('crime');
    expect(resolveStageTakeover(LINES.fits, 30)?.view).toBe('fits');
  });

  it('waits for an optional cue before activating', () => {
    const text = 'So what tracks gun violence best? A perfect match scores one. Across Chicago.';
    const words: WordTiming[] = text.trim().split(/\s+/).map((_, i) => [i, i + 0.8]);
    const withCue: StageAppRule = {
      match: 'So what tracks gun violence best?',
      app: 'crime',
      view: 'fits',
      cue: 'A perfect match',
    };
    const at = phraseOffsetSeconds(text, words, 'A perfect match');
    // "best?" is one display token, so "A" is index 6.
    expect(at).toBe(6);
    expect(stageTakeoverActive(withCue, text, 0, words)).toBe(false);
    expect(stageTakeoverActive(withCue, text, at, words)).toBe(true);
    expect(stageTakeoverActive(withCue, text, at + 1, words)).toBe(true);
    expect(stageTakeoverActive({...withCue, cue: undefined}, text, 0, words)).toBe(true);
  });

  it('keeps leanings continuous across the three consecutive openings', () => {
    const apps = [LINES.fiveFour, LINES.three, LINES.middle].map(
      (line) => resolveStageTakeover(line, 1)?.app,
    );
    expect(apps).toEqual(['leanings', 'leanings', 'leanings']);
  });
});

describe('phraseOffsetSeconds', () => {
  it('returns the start time of the first matching display word', () => {
    const text = 'Alpha beta gamma delta epsilon';
    const words: WordTiming[] = [
      [0, 0.2],
      [0.2, 0.4],
      [0.5, 0.7],
      [0.8, 1.0],
      [1.1, 1.3],
    ];
    expect(phraseOffsetSeconds(text, words, 'gamma delta')).toBe(0.5);
    expect(phraseOffsetSeconds(text, words, 'missing phrase')).toBe(0);
    expect(phraseOffsetSeconds(text, undefined, 'gamma')).toBe(0);
  });
});
