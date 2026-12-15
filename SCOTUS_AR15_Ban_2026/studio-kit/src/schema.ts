// Shared slide contract (identical in every lane's brief)
export type TermLine = { kind: 'cmd' | 'out' | 'ok' | 'err' | 'warn' | 'dim'; text: string };
export type Payload =
  | { kind: 'terminal'; title?: string; lines: TermLine[] }
  | { kind: 'diff'; file: string; hunks: { header: string; lines: { op: ' ' | '+' | '-'; text: string }[] }[] }
  | { kind: 'review'; author: string; path: string; line: string;
      severity: 'blocking' | 'suggestion' | 'nit' | 'praise'; body: string; code?: string; verdict?: 'fail' | 'pass' }
  | { kind: 'checks'; title?: string; checks: { name: string; status: 'pass' | 'fail' | 'pending' | 'skipped'; detail?: string }[] }
  | { kind: 'lint'; file: string; items: { loc: string; rule: string; level: 'error' | 'warning' | 'info'; message: string; speaker?: string }[] }
  | { kind: 'blame'; rows: { ref: string; speaker: string; time: string; text: string }[] }
  | { kind: 'lean'; theorem: string; hyps: { name: string; type: string }[]; goal: string; highlight?: number };
export type SlideKind = 'holding' | 'theorem' | 'history' | 'data' | 'commentary' | Payload['kind'];
export interface Slide {
  id: string; kind: SlideKind; title: string; body?: string; cite?: string; refs: string[];
  in: number; out: number;            // seconds on the OFFICIAL audio (audio/raw/25-238.mp3)
  mode: 'pause-tape' | 'over-tape'; payload?: Payload; source?: string;
}