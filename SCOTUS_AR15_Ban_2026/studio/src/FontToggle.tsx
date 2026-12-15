import {useEffect, useState} from 'react';

const KEY = 'studio-dyslexic-font';

function load(): boolean {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

/** On: OpenDyslexic. Off: the standard fonts (see :root[data-font] in style.css). */
export function FontToggle() {
  const [on, setOn] = useState(load);
  useEffect(() => {
    document.documentElement.dataset.font = on ? 'dyslexic' : 'standard';
    try {
      localStorage.setItem(KEY, on ? '1' : '0');
    } catch {}
  }, [on]);
  return (
    <label className="toggle-ix">
      <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> OpenDyslexic
    </label>
  );
}
