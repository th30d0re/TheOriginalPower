import {useCallback, useEffect, useRef, useState} from 'react';
import {
  type InterjectionItem,
  type InterjectionManifest,
  itemsCrossed,
  parseManifest,
  pruneFiredOnSeek,
} from './interjections';

export const INTERJECTIONS_TOGGLE_KEY = 'my-interjections';

function loadToggle(): boolean {
  try {
    const v = localStorage.getItem(INTERJECTIONS_TOGGLE_KEY);
    if (v === '0' || v === 'false') return false;
  } catch {}
  return true;
}

export function useInterjections(hearing: React.RefObject<HTMLAudioElement>) {
  const [enabled, setEnabled] = useState(loadToggle);
  const [manifest, setManifest] = useState<InterjectionManifest | null>(null);
  const [onStage, setOnStage] = useState<InterjectionItem | null>(null);
  const ixAudio = useRef<HTMLAudioElement | null>(null);
  const queue = useRef<InterjectionItem[]>([]);
  const fired = useRef<Set<string>>(new Set());
  const hearingHold = useRef<number | null>(null);
  const playingIx = useRef(false);

  const hasFile = useCallback(
    (it: InterjectionItem) =>
      Boolean(it.duration) || Boolean(manifest?.items.find((x) => x.id === it.id && x.file)),
    [manifest],
  );

  const refreshManifest = useCallback(async () => {
    try {
      const r = await fetch('/interjections/manifest.json?' + Date.now());
      if (!r.ok) return;
      const parsed = parseManifest(await r.json());
      if (parsed) setManifest(parsed);
    } catch {}
  }, []);

  useEffect(() => {
    void refreshManifest();
    const id = window.setInterval(() => void refreshManifest(), 60_000);
    return () => clearInterval(id);
  }, [refreshManifest]);

  useEffect(() => {
    try {
      localStorage.setItem(INTERJECTIONS_TOGGLE_KEY, enabled ? '1' : '0');
    } catch {}
  }, [enabled]);

  const resumeHearing = useCallback(() => {
    const h = hearing.current;
    const ix = ixAudio.current;
    if (ix) {
      // Detach first: clearing the source raises an error event, which would start the queue again.
      ix.onended = null;
      ix.onerror = null;
      ix.pause();
      ix.removeAttribute('src');
    }
    playingIx.current = false;
    setOnStage(null);
    if (h && hearingHold.current != null) {
      h.currentTime = hearingHold.current;
      void h.play();
    }
    hearingHold.current = null;
  }, [hearing]);

  const playNext = useCallback(() => {
    const next = queue.current.shift();
    if (!next) {
      resumeHearing();
      return;
    }
    const ix = ixAudio.current ?? new Audio();
    ixAudio.current = ix;
    ix.src = `/interjections/${next.file}`;
    setOnStage(next);
    playingIx.current = true;
    ix.onended = () => {
      fired.current.add(next.id);
      playNext();
    };
    ix.onerror = () => {
      fired.current.add(next.id);
      playNext();
    };
    void ix.play();
  }, [resumeHearing]);

  const startQueue = useCallback(
    (items: InterjectionItem[]) => {
      if (!items.length) return;
      const h = hearing.current;
      if (!h) return;
      if (!enabled) return;
      const rendered = items.filter((it) => it.duration && it.duration > 0);
      if (!rendered.length) return;
      queue.current.push(...rendered);
      if (playingIx.current) return;
      h.pause();
      hearingHold.current = h.currentTime;
      playNext();
    },
    [enabled, hearing, playNext],
  );

  const onHearingTick = useCallback(
    (last: number, now: number) => {
      if (!enabled || !manifest || playingIx.current) return;
      const h = hearing.current;
      if (!h || h.paused) return;
      const hits = itemsCrossed(manifest.items, last, now, fired.current, (it) =>
        Boolean(it.duration && it.duration > 0),
      );
      if (hits.length) startQueue(hits);
    },
    [enabled, hearing, manifest, startQueue],
  );

  const skipCurrent = useCallback(() => {
    if (!playingIx.current) return;
    const cur = onStage;
    if (cur) fired.current.add(cur.id);
    queue.current = [];
    const ix = ixAudio.current;
    if (ix) {
      ix.onended = null;
      ix.pause();
    }
    resumeHearing();
  }, [onStage, resumeHearing]);

  const togglePlayback = useCallback(() => {
    if (playingIx.current) {
      const ix = ixAudio.current;
      if (ix) {
        if (ix.paused) void ix.play();
        else ix.pause();
      }
    }
  }, []);

  const onSeek = useCallback(
    (t: number) => {
      if (manifest) pruneFiredOnSeek(fired.current, manifest.items, t);
      if (playingIx.current) skipCurrent();
    },
    [manifest, skipCurrent],
  );

  const interjectionAt = useCallback(
    (t: number) => enabled && manifest?.items.some((it) => Math.abs(it.at - t) < 0.05),
    [enabled, manifest],
  );

  return {
    enabled,
    setEnabled,
    manifest,
    onStage,
    playingIx,
    onHearingTick,
    skipCurrent,
    togglePlayback,
    onSeek,
    interjectionAt,
    isPlayingInterjection: () => playingIx.current,
  };
}