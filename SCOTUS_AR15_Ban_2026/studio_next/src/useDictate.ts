import {useCallback, useEffect, useRef, useState} from 'react';

export type DictateState = 'idle' | 'loading' | 'recording' | 'transcribing' | 'error';

export function useDictate(onAppend: (text: string) => void) {
  const [state, setState] = useState<DictateState>('idle');
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const discard = useRef(false);
  const timer = useRef(0);
  const warmed = useRef(false);

  const releaseMic = useCallback(() => {
    // Stopping here means cancel or close, so the recording is thrown away.
    if (recorder.current?.state === 'recording') {
      discard.current = true;
      recorder.current.stop();
    }
    recorder.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    window.clearInterval(timer.current);
    setElapsed(0);
  }, []);

  useEffect(() => () => releaseMic(), [releaseMic]);

  const warmPhonon = useCallback(async () => {
    if (warmed.current) return;
    setState('loading');
    try {
      const r = await fetch('/api/phonon/warmup', {method: 'POST'});
      if (!r.ok) throw new Error('Phonon warm-up failed');
      warmed.current = true;
      setState('idle');
    } catch (e) {
      setState('error');
      setError(String(e));
    }
  }, []);

  const start = useCallback(async () => {
    setError('');
    if (!warmed.current) await warmPhonon();
    if (state === 'loading') return;
    try {
      const media = await navigator.mediaDevices.getUserMedia({audio: true});
      stream.current = media;
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const rec = mime ? new MediaRecorder(media, {mimeType: mime}) : new MediaRecorder(media);
      const parts: Blob[] = [];
      discard.current = false;
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      rec.onstop = async () => {
        const mime = rec.mimeType || 'audio/webm';
        const blob = new Blob(parts, {type: mime});
        window.clearInterval(timer.current);
        recorder.current = null;
        stream.current?.getTracks().forEach((t) => t.stop());
        stream.current = null;
        setElapsed(0);
        if (discard.current) {
          discard.current = false;
          return;
        }
        setState('transcribing');
        try {
          if (!blob.size) throw new Error('No audio was recorded. Check the microphone and try again.');
          const form = new FormData();
          form.append('file', blob, 'note.webm');
          const r = await fetch('/api/transcribe', {method: 'POST', body: form});
          if (!r.ok) throw new Error(await r.text());
          const {text} = (await r.json()) as {text: string};
          if (!text.trim()) throw new Error('No speech was recognized. Try speaking longer or check the microphone.');
          onAppend(text.trim());
          setState('idle');
        } catch (e) {
          setState('error');
          setError(String(e));
        }
      };
      recorder.current = rec;
      rec.start(250);
      setState('recording');
      setElapsed(0);
      timer.current = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    } catch (e) {
      releaseMic();
      setState('error');
      setError(String(e));
    }
  }, [onAppend, releaseMic, state, warmPhonon]);

  const stop = useCallback(() => {
    const rec = recorder.current;
    if (rec?.state === 'recording') {
      try {
        rec.requestData();
      } catch {
        /* optional */
      }
      rec.stop();
    }
  }, []);

  const toggle = useCallback(() => {
    if (state === 'recording') stop();
    else if (state === 'idle' || state === 'error') void start();
  }, [start, state, stop]);

  const cancel = useCallback(() => {
    releaseMic();
    setState('idle');
    setError('');
  }, [releaseMic]);

  return {state, error, elapsed, toggle, cancel, warmPhonon, releaseMic};
}