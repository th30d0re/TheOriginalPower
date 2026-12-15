import {type WordTiming} from './words';
import {type PhraseRange} from './flaggedPhrases';
import {type FcClaim} from './fcClaims';
import {BubbleText, type TextMark} from './bubbleText';

type Props = {
  text: string;
  words?: WordTiming[];
  time: number;
  className?: string;
  onSeek?: (t: number) => void;
  stage?: boolean;
  flagged?: PhraseRange[];
  flaggedOn?: boolean;
  marks?: TextMark[];
  claims?: FcClaim[];
  fcId?: string;
  fcSpeaker?: string;
  fcPage?: string;
};

export function FlaggedWordText({
  text,
  words,
  time,
  className = '',
  onSeek,
  stage = false,
  flagged = [],
  flaggedOn = false,
  marks = [],
  claims = [],
  fcId = 'stage',
  fcSpeaker = '',
  fcPage = '',
}: Props) {
  return (
    <BubbleText
      text={text}
      words={words}
      time={time}
      className={className}
      onSeek={onSeek}
      stage={stage}
      flagged={flagged}
      flaggedOn={flaggedOn}
      marks={marks}
      claims={claims}
      fcId={fcId}
      fcSpeaker={fcSpeaker}
      fcPage={fcPage}
    />
  );
}