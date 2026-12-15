export type Turn = {
  speaker: string;
  start: number;
  end: number;
  page_line: string;
  text: string;
};

export type StudioAppProps = {
  turns: Turn[];
  currentTime: number;
  onSeek: (seconds: number) => void;
};

export type AppWindowProps = StudioAppProps & { onClose?: () => void };

export type HarderFor = 'challengers' | 'respondents' | 'neither';

export type LeaningLabel = {
  turn: number;
  harder_for: HarderFor;
  strength: 0 | 1 | 2;
  tone: string;
  why: string;
};

export type JusticeTurn = {
  turn: number;
  justice: string;
  to: string;
  page_line: string;
  text: string;
  before?: string;
};
