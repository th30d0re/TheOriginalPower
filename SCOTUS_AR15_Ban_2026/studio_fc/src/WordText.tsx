import {wordIndexAtTime, type WordTiming} from './words';

type Props = {
  text: string;
  words?: WordTiming[];
  time: number;
  className?: string;
  onSeek?: (t: number) => void;
  stage?: boolean;
};

export function WordText({text, words, time, className = '', onSeek, stage = false}: Props) {
  if (!words?.length) return <span className={className}>{text}</span>;
  const displayWords = text.split(/\s+/).filter(Boolean);
  const active = wordIndexAtTime(words, time);
  return (
    <span className={`word-text${stage ? ' stage-words' : ''} ${className}`.trim()}>
      {displayWords.map((word, idx) => (
        <span key={idx}>
          {idx > 0 ? ' ' : ''}
          <span
            className={'word-span' + (idx === active ? ' word-active' : '')}
            role={onSeek ? 'button' : undefined}
            tabIndex={onSeek ? 0 : undefined}
            onClick={onSeek ? () => onSeek(words[idx][0]) : undefined}
            onKeyDown={
              onSeek
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') onSeek(words[idx][0]);
                  }
                : undefined
            }
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}