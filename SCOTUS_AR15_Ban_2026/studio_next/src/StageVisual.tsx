import React, {useEffect, useRef} from 'react';
import {useShown} from './screenText';
import {useStageSounds} from './stageSounds';

type Props = {
  item: {id: string; text: string; duration?: number | null; at?: number} | null;
  time: number;
  words?: unknown;
  levels?: number[];
  playing: boolean;
  ready: boolean;
  onReady: () => void;
};

/** The translucent desktop shown while he speaks. It stays loaded so it can appear at once. */
export function StageVisual({item, time, words, levels, playing, ready, onReady}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const show = useShown()[item?.id ?? ''];
  useStageSounds(item?.id, time, playing);
  const post = (data: object) => frame.current?.contentWindow?.postMessage(data, window.location.origin);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow && event.data?.type === 'stage-os:ready') onReady();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onReady]);

  useEffect(() => {
    if (!ready || !item) return;
    const interjection = {id: item.id, text: item.text, duration: item.duration ?? 0, screen: show, at: item.at};
    post({type: 'stage-os:item', props: {interjection, words, levels, ms: time * 1000}});
  }, [ready, item?.id, item?.at, words, levels, show]);

  useEffect(() => {
    if (ready && item) post({type: 'stage-os:time', ms: time * 1000});
  }, [ready, item?.id, time]);

  return (
    <iframe
      ref={frame}
      className="stage-visual"
      src="/stage-os/embed.html"
      title="Stage visuals"
      tabIndex={-1}
      style={{visibility: ready && item ? 'visible' : 'hidden'}}
    />
  );
}
