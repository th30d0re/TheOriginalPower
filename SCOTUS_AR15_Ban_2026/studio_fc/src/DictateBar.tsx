import {useEffect} from 'react';
import {clock} from './model';
import {useDictate} from './useDictate';

type Props = {
  onAppend: (text: string) => void;
  onRecordingChange?: (recording: boolean) => void;
  warmup?: boolean;
};

export function DictateBar({onAppend, onRecordingChange, warmup = true}: Props) {
  const {state, error, elapsed, toggle, cancel, warmPhonon, releaseMic} = useDictate(onAppend);

  useEffect(() => {
    if (warmup) void warmPhonon();
    return () => releaseMic();
  }, [warmup, warmPhonon, releaseMic]);

  useEffect(() => {
    onRecordingChange?.(state === 'recording');
  }, [state, onRecordingChange]);

  const label =
    state === 'loading'
      ? 'Loading Phonon…'
      : state === 'recording'
        ? `Recording · ${clock(elapsed)}`
        : state === 'transcribing'
          ? 'Transcribing…'
          : state === 'error'
            ? 'Dictate (error)'
            : 'Dictate';

  return (
    <div className="dictate-bar">
      <button type="button" className={'dictate-btn' + (state === 'recording' ? ' active' : '')} onClick={toggle} disabled={state === 'loading' || state === 'transcribing'}>
        {state === 'recording' ? '■ Stop' : '● ' + label}
      </button>
      {state === 'error' && (
        <span className="dictate-err">
          {error} <button type="button" onClick={cancel}>Dismiss</button>
        </span>
      )}
    </div>
  );
}