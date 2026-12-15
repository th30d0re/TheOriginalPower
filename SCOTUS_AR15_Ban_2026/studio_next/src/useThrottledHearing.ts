import {useEffect, useRef, useState} from 'react';

/** Throttle chart playhead updates (~2 Hz); snap immediately on a seek jump. */
export function useThrottledHearing(hearingTime: number, ms = 500) {
  const [t, setT] = useState(hearingTime);
  const prev = useRef(hearingTime);
  const deadline = useRef(0);

  useEffect(() => {
    const jumped = Math.abs(hearingTime - prev.current) > 1.5;
    prev.current = hearingTime;
    if (jumped) {
      setT(hearingTime);
      deadline.current = Date.now() + ms;
      return;
    }
    const now = Date.now();
    if (now >= deadline.current) {
      setT(hearingTime);
      deadline.current = now + ms;
      return;
    }
    const id = window.setTimeout(() => {
      setT(hearingTime);
      deadline.current = Date.now() + ms;
    }, deadline.current - now);
    return () => window.clearTimeout(id);
  }, [hearingTime, ms]);

  return t;
}