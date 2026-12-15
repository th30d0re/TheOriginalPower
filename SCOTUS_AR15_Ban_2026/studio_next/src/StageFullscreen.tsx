import React, {useCallback, useEffect, useRef, useState} from 'react';
import {clock} from './model';
import {buildEdit, type EditMode} from './edit';
import {type InterjectionManifest} from './interjections';

type BarProps = {
  visible: boolean;
  playing: boolean;
  toggle: () => void;
  editTime: number;
  editDuration: number;
  hearingTime: number;
  mode: EditMode;
  setMode: (m: EditMode) => void;
  seekEdit: (t: number) => void;
  onExit: () => void;
  manifest: InterjectionManifest | null;
  hearingDuration: number;
  ixEnabled: boolean;
};

export function StageFsBar({
  visible,
  playing,
  toggle,
  editTime,
  editDuration,
  hearingTime,
  mode,
  setMode,
  seekEdit,
  onExit,
  manifest,
  hearingDuration,
  ixEnabled,
}: BarProps) {
  const fullDur =
    manifest && mode === 'full'
      ? buildEdit(manifest.items, hearingDuration, 'full', {includeMe: ixEnabled}).duration
      : hearingDuration;
  return (
    <div
      className={`stage-fs-bar glass-bar${visible ? ' show' : ''}`}
      role="toolbar"
      aria-label="Stage controls"
    >
      <button type="button" className="os-btn play" onClick={toggle}>
        {playing ? 'Ⅱ' : '▶'}
      </button>
      <input
        type="range"
        className="stage-fs-scrub"
        min={0}
        max={editDuration || 1}
        step={0.05}
        value={editTime}
        onChange={(e) => seekEdit(+e.target.value)}
        aria-label="Scrub edit timeline"
      />
      <span className="stage-fs-time">
        {clock(editTime)} <small>· {clock(hearingTime)} hearing</small>
      </span>
      <div className="mode-switch glass-mode">
        <button type="button" className={mode === 'full' ? 'active' : ''} onClick={() => setMode('full')}>
          Full <small>{clock(fullDur)}</small>
        </button>
        <button type="button" className={mode === 'supercut' ? 'active' : ''} onClick={() => setMode('supercut')}>
          Supercut
        </button>
      </div>
      <button type="button" className="os-btn" onClick={onExit} aria-label="Exit full screen">
        Exit ✕
      </button>
    </div>
  );
}

export function useStageFullscreen() {
  const [open, setOpen] = useState(false);

  const enter = useCallback(() => {
    setOpen(true);
    void document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  const exit = useCallback(() => {
    setOpen(false);
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setOpen(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  return {open, enter, exit, setOpen};
}

export function useFsControlBar(playing: boolean, enabled: boolean) {
  const [visible, setVisible] = useState(true);
  const timer = useRef(0);
  const bump = useCallback(() => {
    if (!enabled) return;
    setVisible(true);
    window.clearTimeout(timer.current);
    if (playing) {
      timer.current = window.setTimeout(() => setVisible(false), 2500);
    }
  }, [playing, enabled]);

  useEffect(() => {
    if (!enabled) return;
    bump();
    window.addEventListener('mousemove', bump);
    window.addEventListener('keydown', bump);
    return () => {
      window.removeEventListener('mousemove', bump);
      window.removeEventListener('keydown', bump);
      window.clearTimeout(timer.current);
    };
  }, [enabled, bump, playing]);

  useEffect(() => {
    if (!playing) setVisible(true);
  }, [playing]);

  return visible;
}

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}