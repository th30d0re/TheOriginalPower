import { useEffect, useState } from 'react';
import { Dock, type AppId } from './Dock';
import { Leanings } from './Leanings';
import { SpeakingTime } from './SpeakingTime';
import { loadTurns } from './data';
import type { Turn } from './types';

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const requested = (params.get('windows') ?? '').split(',');
  return {
    open: {
      'speaking-time': requested.includes('speaking-time'),
      leanings: requested.includes('leanings'),
    } as Record<AppId, boolean>,
    currentTime: Number(params.get('t')) || 5122,
    dyslexic: params.get('dyslexic') === '1',
  };
}

export function Gallery() {
  const [initial] = useState(readParams);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [currentTime, setCurrentTime] = useState(initial.currentTime);
  const [open, setOpen] = useState<Record<AppId, boolean>>(initial.open);
  const [dyslexic, setDyslexic] = useState(initial.dyslexic);

  useEffect(() => { void loadTurns().then(setTurns); }, []);

  const openApp = (app: AppId) => setOpen((value) => ({ ...value, [app]: true }));
  const closeApp = (app: AppId) => setOpen((value) => ({ ...value, [app]: false }));

  return (
    <main className={`desktop ${dyslexic ? 'dyslexic' : ''}`}>
      <div className="desktop-grid" aria-hidden="true" />
      <header className="system-bar">
        <div className="workspace-tabs"><strong>argument studio</strong><span>Khaya v. Cook County</span></div>
        <div className="system-actions"><button type="button" aria-pressed={dyslexic} onClick={() => setDyslexic(!dyslexic)}>OpenDyslexic {dyslexic ? 'on' : 'off'}</button><span>playing · {Math.floor(currentTime / 3600)}:{String(Math.floor(currentTime % 3600) / 60 | 0).padStart(2, '0')}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}</span></div>
      </header>
      <section className="desktop-area" aria-label="Argument Studio desktop">
        {open['speaking-time'] && <SpeakingTime turns={turns} currentTime={currentTime} onSeek={setCurrentTime} onClose={() => closeApp('speaking-time')} />}
        {open.leanings && <Leanings turns={turns} currentTime={currentTime} onSeek={setCurrentTime} onClose={() => closeApp('leanings')} />}
      </section>
      <Dock onOpen={openApp} />
    </main>
  );
}
