import {useCallback, useEffect, useRef, useState} from 'react';
import {
  buildEdit,
  type EditTimeline,
  editToSource,
  segmentAtEdit,
  sourceToEdit,
  type EditMode,
} from './edit';
import {parseManifest, type InterjectionManifest} from './interjections';

export const EDIT_MODE_KEY = 'edit-mode';

function loadMode(): EditMode {
  try {
    const v = localStorage.getItem(EDIT_MODE_KEY);
    if (v === 'supercut') return 'supercut';
  } catch {}
  return 'full';
}

export function useEditPlayback(includeMe: boolean, hearingDuration: number) {
  const hearing = useRef<HTMLAudioElement>(null);
  const me = useRef<HTMLAudioElement>(null);
  const preload = useRef<HTMLAudioElement | null>(null);
  const [mode, setModeState] = useState<EditMode>(loadMode);
  const [manifest, setManifest] = useState<InterjectionManifest | null>(null);
  const [editTime, setEditTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [timeline, setTimeline] = useState<EditTimeline | null>(null);
  const timelineRef = useRef<EditTimeline | null>(null);
  const [stageItem, setStageItem] = useState<import('./interjections').InterjectionItem | null>(null);
  const segRef = useRef(0);
  const segOffsetRef = useRef(0);
  const playingRef = useRef(false);
  const includeMeRef = useRef(includeMe);
  const lastUi = useRef(0);
  const modeSwitchRef = useRef<{hearingT: number; ix?: {id: string; offset: number}; play: boolean} | null>(null);

  useEffect(() => {
    includeMeRef.current = includeMe;
  }, [includeMe]);

  const rebuildTimeline = useCallback(() => {
    if (!manifest) return null;
    const tl = buildEdit(manifest.items, hearingDuration, mode, {
      includeMe: mode === 'supercut' ? true : includeMeRef.current,
    });
    timelineRef.current = tl;
    setTimeline(tl);
    return tl;
  }, [manifest, mode, hearingDuration]);

  const refreshManifest = useCallback(async () => {
    try {
      const r = await fetch('/interjections/manifest.json?' + Date.now());
      if (!r.ok) return;
      const parsed = parseManifest(await r.json());
      if (parsed) setManifest((old) => (JSON.stringify(old) === JSON.stringify(parsed) ? old : parsed));
    } catch {}
  }, []);

  useEffect(() => {
    void refreshManifest();
    const id = window.setInterval(() => void refreshManifest(), 60_000);
    return () => clearInterval(id);
  }, [refreshManifest]);

  useEffect(() => {
    try {
      localStorage.setItem(EDIT_MODE_KEY, mode);
    } catch {}
  }, [mode]);

  const pushUiTime = useCallback((t: number) => {
    const now = Date.now();
    if (now - lastUi.current > 80 || !playingRef.current) {
      lastUi.current = now;
      setEditTime(t);
    }
  }, []);

  const preloadNext = useCallback((index: number) => {
    const tl = timelineRef.current;
    if (!tl) return;
    const next = tl.segments[index + 1];
    if (!next) return;
    const el = preload.current ?? new Audio();
    preload.current = el;
    if (next.kind === 'me') el.src = `/interjections/${next.item.file}`;
    else el.preload = 'auto';
    if (next.kind === 'hearing') el.removeAttribute('src');
  }, []);

  const activateSegment = useCallback(
    (index: number, offset: number, autoplay: boolean) => {
      const tl = timelineRef.current;
      const h = hearing.current;
      const m = me.current;
      if (!tl || !h || !m) return;
      const seg = tl.segments[index];
      if (!seg) return;
      segRef.current = index;
      segOffsetRef.current = offset;
      if (seg.kind === 'hearing') {
        m.onended = null;
        m.onerror = null;
        m.pause();
        m.removeAttribute('src');
        const target = Math.max(seg.in, Math.min(seg.out, seg.in + offset));
        if (Math.abs(h.currentTime - target) > 0.05) h.currentTime = target;
        if (autoplay) void h.play().catch(() => {});
        else h.pause();
      } else {
        h.pause();
        const src = `/interjections/${seg.item.file}`;
        if (m.getAttribute('src') !== src && !m.src.endsWith(seg.item.file)) m.src = src;
        m.currentTime = Math.max(0, Math.min(offset, seg.item.duration ?? 0));
        if (autoplay) void m.play().catch(() => {});
        else m.pause();
      }
      pushUiTime(seg.start + offset);
      setStageItem(seg.kind === 'me' ? seg.item : null);
      preloadNext(index);
    },
    [preloadNext, pushUiTime],
  );

  useEffect(() => {
    rebuildTimeline();
    const sw = modeSwitchRef.current;
    const tl = timelineRef.current;
    if (sw && tl) {
      const {index, offset} = segmentAtEdit(
        tl.segments,
        sourceToEdit(tl, sw.hearingT, sw.ix),
      );
      activateSegment(index, offset, sw.play);
      modeSwitchRef.current = null;
    }
  }, [rebuildTimeline, manifest, mode, includeMe, activateSegment]);

  const advance = useCallback(() => {
    const tl = timelineRef.current;
    if (!tl) return;
    const next = segRef.current + 1;
    if (next >= tl.segments.length) {
      playingRef.current = false;
      setPlaying(false);
      return;
    }
    activateSegment(next, 0, playingRef.current);
  }, [activateSegment]);

  useEffect(() => {
    const h = hearing.current;
    const m = me.current;
    if (!h || !m) return;
    h.loop = false;
    m.loop = false;
    const onEnd = () => advance();
    const onErr = () => advance();
    const onTime = () => {
      const tl = timelineRef.current;
      if (!tl || h.paused) return;
      const seg = tl.segments[segRef.current];
      if (seg?.kind === 'hearing' && h.currentTime >= seg.out - 0.08) advance();
    };
    h.addEventListener('ended', onEnd);
    h.addEventListener('timeupdate', onTime);
    m.addEventListener('ended', onEnd);
    m.addEventListener('error', onErr);
    return () => {
      h.removeEventListener('ended', onEnd);
      h.removeEventListener('timeupdate', onTime);
      m.removeEventListener('ended', onEnd);
      m.removeEventListener('error', onErr);
    };
  }, [advance]);

  const syncTick = useCallback(() => {
    const tl = timelineRef.current;
    const h = hearing.current;
    const m = me.current;
    if (!tl || !h) return;
    const seg = tl.segments[segRef.current];
    if (!seg) return;
  if (seg.kind === 'hearing') {
      if (!h.paused) {
        if (h.currentTime >= seg.out - 0.02) return advance();
        const off = h.currentTime - seg.in;
        pushUiTime(seg.start + Math.max(0, off));
      }
    } else if (m && !m.paused) {
      pushUiTime(seg.start + m.currentTime);
    }
  }, [pushUiTime, advance]);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const loop = () => {
      syncTick();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [playing, syncTick]);

  const seekEdit = useCallback(
    (t: number) => {
      const tl = timelineRef.current;
      if (!tl) return;
      const clamped = Math.max(0, Math.min(tl.duration, t));
      const {index, offset} = segmentAtEdit(tl.segments, clamped);
      activateSegment(index, offset, playingRef.current);
    },
    [activateSegment],
  );

  const toggle = useCallback(() => {
    const h = hearing.current;
    const m = me.current;
    const tl = timelineRef.current;
    if (!tl || !h || !m) return;
    const seg = tl.segments[segRef.current];
    const active = seg?.kind === 'me' ? m : h;
    if (active.paused) {
      playingRef.current = true;
      setPlaying(true);
      void active.play().catch(() => {});
    } else {
      playingRef.current = false;
      setPlaying(false);
      active.pause();
    }
  }, []);

  const skip = useCallback(() => {
    const tl = timelineRef.current;
    if (!tl) return;
    const seg = tl.segments[segRef.current];
    if (!seg || seg.kind !== 'me') return;
    const next = segRef.current + 1;
    if (next < tl.segments.length) activateSegment(next, 0, playingRef.current);
    else {
      playingRef.current = false;
      setPlaying(false);
    }
  }, [activateSegment]);

  const setMode = useCallback(
    (next: EditMode) => {
      const tl = timelineRef.current;
      if (!tl) {
        setModeState(next);
        return;
      }
      const h = hearing.current;
      const m = me.current;
      const seg = tl.segments[segRef.current];
      let liveEdit = seg ? seg.start + segOffsetRef.current : editTime;
      if (seg?.kind === 'me' && m) liveEdit = seg.start + m.currentTime;
      else if (seg?.kind === 'hearing' && h) liveEdit = seg.start + Math.max(0, h.currentTime - seg.in);
      const src = editToSource(tl.segments, liveEdit);
      modeSwitchRef.current = {
        hearingT: src.kind === 'hearing' ? src.time : src.at,
        ix: src.kind === 'me' ? {id: src.id, offset: src.offset} : undefined,
        play: playingRef.current,
      };
      setModeState(next);
    },
    [editTime],
  );

  const hearingNow = useCallback(() => {
    const tl = timelineRef.current;
    if (!tl) return 0;
    const src = editToSource(tl.segments, editTime);
    if (src.kind === 'hearing') return src.time;
    return src.at;
  }, [editTime]);

  const sessionIx = useCallback((): {id: string; offset: number} | null => {
    const tl = timelineRef.current;
    if (!tl) return null;
    const src = editToSource(tl.segments, editTime);
    return src.kind === 'me' ? {id: src.id, offset: src.offset} : null;
  }, [editTime]);


  const initAt = useCallback(
    (editT: number) => {
      const tl = rebuildTimeline();
      if (!tl) return;
      const {index, offset} = segmentAtEdit(tl.segments, editT);
      activateSegment(index, offset, false);
    },
    [activateSegment, rebuildTimeline],
  );

  const applySessionRestore = useCallback(
    (hearingT: number, restoreMode?: EditMode, ix?: {id: string; offset: number}) => {
      if (!manifest) return;
      const m = restoreMode ?? mode;
      if (restoreMode) setModeState(restoreMode);
      const tl = buildEdit(manifest.items, hearingDuration, m, {
        includeMe: m === 'supercut' ? true : includeMeRef.current,
      });
      timelineRef.current = tl;
      setTimeline(tl);
      const editT = sourceToEdit(tl, hearingT, ix);
      const {index, offset} = segmentAtEdit(tl.segments, editT);
      activateSegment(index, offset, false);
    },
    [activateSegment, hearingDuration, manifest, mode],
  );

  return {
    hearing,
    me,
    mode,
    setMode,
    manifest,
    timeline,
    editTime,
    editDuration: timeline?.duration ?? hearingDuration,
    playing,
    toggle,
    seekEdit,
    skip,
    hearingNow,
    stageItem,
    sessionIx,
    initAt,
    applySessionRestore,
    segmentIndex: () => segRef.current,
    playingRef,
  };
}