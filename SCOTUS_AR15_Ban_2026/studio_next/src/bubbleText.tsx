import {memo, useMemo, type ReactNode} from 'react';
import {wordIndexAtTime, type WordTiming} from './words';
import {type PhraseRange} from './flaggedPhrases';
import {phraseRangesToChar, type CharRange} from './flaggedCharRanges';
import {type FcClaim} from './fcClaims';

export type BubbleTextProps = {
  text: string;
  words?: WordTiming[];
  time: number;
  className?: string;
  onSeek?: (t: number) => void;
  stage?: boolean;
  flagged?: PhraseRange[];
  flaggedOn?: boolean;
  /** Character ranges to tint, such as the sentence that raises a bug. `live` is added while a word inside is spoken. */
  marks?: TextMark[];
  claims?: FcClaim[];
  fcId: string;
  fcSpeaker: string;
  fcPage: string;
  lite?: boolean;
};

type Segment = {
  start: number;
  end: number;
  flagged?: PhraseRange;
  claim?: FcClaim;
};

function mergeSegments(text: string, flagged: CharRange[], claims: FcClaim[]): Segment[] {
  const raw: Segment[] = [
    ...flagged.map((f) => ({start: f.start, end: f.end, flagged: f.phrase})),
    ...claims.map((c) => ({start: c.start, end: Math.min(text.length, c.end), claim: c})),
  ].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: Segment[] = [];
  for (const s of raw) {
    if (s.start >= s.end) continue;
    const last = out[out.length - 1];
    if (last && s.start < last.end) {
      if (s.end > last.end) last.end = s.end;
      if (s.flagged) last.flagged = s.flagged;
      if (s.claim) last.claim = s.claim;
      continue;
    }
    out.push({...s});
  }
  return out;
}

function renderCharSlice(
  text: string,
  segs: Segment[],
  keyPrefix: string,
): ReactNode[] {
  if (!segs.length) return [text];
  const nodes: ReactNode[] = [];
  let cursor = 0;
  segs.forEach((s, i) => {
    if (s.start > cursor) nodes.push(text.slice(cursor, s.start));
    const chunk = text.slice(s.start, s.end);
    const title = s.flagged ? `${s.flagged.label}\n${s.flagged.why}\n${s.flagged.ref}` : undefined;
  let inner: ReactNode = chunk;
    if (s.claim) {
      inner = (
        <span
          className={`fc-mark fc-${s.claim.verdict}`}
          data-claim-id={s.claim.claimId}
        >
          {chunk}
        </span>
      );
    }
    nodes.push(
      <span
        key={`${keyPrefix}-${i}`}
        className={s.flagged ? 'flagged-phrase' : undefined}
        title={title}
      >
        {inner}
      </span>,
    );
    cursor = s.end;
  });
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

export type TextMark = {start: number; end: number; className: string; title?: string};

export const BubbleText = memo(function BubbleText({
  text,
  words,
  time,
  className = '',
  onSeek,
  stage = false,
  flagged = [],
  flaggedOn = false,
  claims = [],
  fcId,
  fcSpeaker,
  fcPage,
  lite = false,
  marks = [],
}: BubbleTextProps) {
  const displayWords = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const wordStarts = useMemo(() => {
    const starts: number[] = [];
    let pos = 0;
    for (const w of displayWords) {
      const i = text.indexOf(w, pos);
      starts.push(i);
      pos = i + w.length;
    }
    return starts;
  }, [text, displayWords]);
  const active = words?.length && !lite ? wordIndexAtTime(words, time) : -1;
  const flaggedChars = useMemo(
    () => (flaggedOn ? phraseRangesToChar(text, flagged) : []),
    [text, flagged, flaggedOn],
  );
  const fcAttrs = {
    'data-fc-text': true,
    'data-fc-id': fcId,
    'data-fc-speaker': fcSpeaker,
    'data-fc-page': fcPage,
  };

  if (lite || !words?.length) {
    const segs = mergeSegments(text, flaggedChars, claims);
    return (
      <span className={`word-text ${className}`.trim()} {...fcAttrs}>
        {renderCharSlice(text, segs, 'lite')}
      </span>
    );
  }

  return (
    <span
      className={`word-text${stage ? ' stage-words' : ''} ${className}`.trim()}
      {...fcAttrs}
    >
      {displayWords.map((word, idx) => {
        const wordStart = wordStarts[idx] ?? 0;
        const wordEnd = wordStart + word.length;
        const ph = flaggedOn ? flagged.find((r) => idx >= r.wordStart && idx < r.wordEnd) : undefined;
        const mark = marks.find((m) => m.start < wordEnd && m.end > wordStart);
        const markLive = mark && active >= 0 && (wordStarts[active] ?? -1) >= mark.start && (wordStarts[active] ?? -1) < mark.end;
        const inMark = (i: number) => marks.some((m) => m === mark && m.start < (wordStarts[i] ?? 0) + (displayWords[i]?.length ?? 0) && m.end > (wordStarts[i] ?? 0));
        const title = ph ? `${ph.label}\n${ph.why}\n${ph.ref}` : undefined;
        const wordClaims = claims.filter((c) => c.start < wordEnd && c.end > wordStart);
        const segs = mergeSegments(
          word,
          flaggedChars
            .filter((f) => f.start < wordEnd && f.end > wordStart)
            .map((f) => ({
              ...f,
              start: Math.max(0, f.start - wordStart),
              end: Math.min(word.length, f.end - wordStart),
            })),
          wordClaims.map((c) => ({
            ...c,
            start: Math.max(0, c.start - wordStart),
            end: Math.min(word.length, c.end - wordStart),
          })),
        );
        const body =
          segs.length && (flaggedOn || wordClaims.length)
            ? renderCharSlice(word, segs, `w${idx}`)
            : word;
        return (
          <span key={idx}>
            {idx > 0 ? (mark && inMark(idx - 1) ? <span className={mark.className + (markLive ? ' live' : '')}> </span> : ' ') : ''}
            <span
              className={
                'word-span' +
                (idx === active ? ' word-active' : '') +
                (mark ? ' ' + mark.className + (markLive ? ' live' : '') : '') +
                (ph && !wordClaims.length ? ' flagged-phrase' : '')
              }
              title={ph && !wordClaims.length ? title : mark?.title}
              // Not focusable: a focusable word blocks text selection across the sentence.
              onClick={
                onSeek
                  ? (e) => {
                      e.stopPropagation();
                      if (!window.getSelection()?.toString()) onSeek(words[idx][0]);
                    }
                  : undefined
              }
            >
              {body}
            </span>
          </span>
        );
      })}
    </span>
  );
});