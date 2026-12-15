import {useEffect, useRef, useState} from 'react';

export type Cue = {ms: number; sound: string; gain_db: number};

const KEY = 'studio-sound-effects';
const on = () => {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
};
let enabled = on();

/** Cues passed since the last tick. A jump longer than half a second is a seek, so it plays nothing. */
export function cuesPassed(cues: Cue[], last: number, now: number): Cue[] {
  if (now <= last || now - last > 500) return [];
  return cues.filter((c) => c.ms > last && c.ms <= now);
}

const files = new Map<string, HTMLAudioElement>();
function play({sound, gain_db}: Cue) {
  let audio = files.get(sound);
  if (!audio) files.set(sound, (audio = new Audio(`/sfx/${sound}.wav`)));
  audio.volume = 10 ** (gain_db / 20);
  audio.currentTime = 0;
  void audio.play().catch(() => {});
}

/** Plays the animation kit's sounds as things move on stage (stage-os/scripts/cues.tsx writes the list). */
export function useStageSounds(id: string | undefined, time: number, playing: boolean) {
  const [cues, setCues] = useState<Record<string, Cue[]>>({});
  const last = useRef<{id?: string; ms: number}>({ms: 0});
  useEffect(() => {
    fetch('/interjections/cues.json').then((r) => r.json()).then(setCues).catch(() => {});
  }, []);
  useEffect(() => {
    const now = time * 1000;
    const from = last.current.id === id ? last.current.ms : -1;
    last.current = {id, ms: now};
    if (id && playing && enabled) cuesPassed(cues[id] ?? [], from, now).forEach(play);
  }, [id, time, playing, cues]);
}

export function SoundToggle() {
  const [checked, setChecked] = useState(enabled);
  return (
    <label className="sq-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => {
          enabled = e.target.checked;
          setChecked(enabled);
          try {
            localStorage.setItem(KEY, enabled ? '1' : '0');
          } catch {}
        }}
        aria-label="Sound effects"
      />
      <span className="sq-toggle-ui" aria-hidden />
      <span>Sound effects</span>
    </label>
  );
}
