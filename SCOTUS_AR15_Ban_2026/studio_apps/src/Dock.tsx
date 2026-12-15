export type AppId = 'speaking-time' | 'leanings';

export function Dock({ onOpen }: { onOpen: (app: AppId) => void }) {
  return (
    <nav className="dock" aria-label="Argument tools">
      <button type="button" data-launcher="speaking-time" onClick={() => onOpen('speaking-time')}>
        <span className="dock-icon speaking-icon" aria-hidden="true"><i /><i /><i /><i /></span>
        <span>Speaking time</span>
      </button>
      <button type="button" data-launcher="leanings" onClick={() => onOpen('leanings')}>
        <span className="dock-icon leaning-icon" aria-hidden="true"><i /><i /><i /></span>
        <span>Leanings</span>
      </button>
    </nav>
  );
}
