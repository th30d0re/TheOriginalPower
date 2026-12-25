export type WordInterval = [number, number];

export type Interjection = {
  id: string;
  text: string;
  duration: number;
  /** Hearing seconds where this interjection sits. The phrasing board reads this, not `ms`. */
  at?: number;
  /** What the screen shows for each spoken word: digits, with '' where words joined into one number. */
  screen?: string[];
};

export type StageOSProps = {
  interjection: Interjection;
  ms: number;
  words?: WordInterval[];
  /** Optional peak envelope (50 ms buckets unless VoiceRing overrides). */
  levels?: number[];
};

export type SceneName =
  | 'stop-tape'
  | 'real-ruling'
  | 'test-reason'
  | 'proof-lines'
  | 'exploits'
  | 'bug-patch'
  | 'features'
  | 'map'
  | 'states'
  | 'scorecard'
  | 'timeline'
  | 'options'
  | 'trigger'
  | 'bench'
  | 'registry'
  | 'crime'
  | 'method'
  | 'amendment-diagram'
  | 'cruikshank-logan'
  | 'msr-chart'
  | 'novotny'
  | 'police-scar'
  | 'declaration'
  | 'framers-quotes'
  | 'piston'
  | 'walls'
  | 'strip'
  | 'massachusetts'
  | 'cargill-trigger'
  | 'default';

export type SceneRule = {
  match: string;
  scene: SceneName;
  workspace: 'tape' | 'rulings' | 'tests' | 'proofs' | 'bugs';
  source: string;
};

export type Source = {id: string; label: string; url: string};

export type SoundCue = {ms: number; sound: string; gain_db: number};
