import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {StageOS} from './StageOS';
import type {Interjection, StageOSProps} from './types';

type Incoming = StageOSProps & {at?: number};

function hearingOn(props: Incoming): number | undefined {
  if (typeof props.interjection?.at === 'number') return props.interjection.at;
  if (typeof props.at === 'number') return props.at;
  return undefined;
}

function withHearing(props: Incoming, at: number | undefined): StageOSProps {
  if (typeof props.interjection.at === 'number' || typeof at !== 'number') return props;
  return {...props, interjection: {...props.interjection, at}};
}

/** The manifest record is the interjection. `at` is its hearing time. */
async function manifestAt(id: string): Promise<number | undefined> {
  const url = new URL('../interjections/manifest.json', window.location.href);
  const data = await fetch(url).then((response) => response.json());
  const item = (data.items ?? []).find((row: Interjection) => row.id === id);
  return typeof item?.at === 'number' ? item.at : undefined;
}

/** Runs inside the Argument Studio stage box. The studio posts the interjection and its time. */
function Embed() {
  const [props, setProps] = useState<StageOSProps | null>(null);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const sameWindow = event.source === window || event.origin === '' || event.origin === window.location.origin;
      if (!sameWindow) return;
      if (event.data?.type === 'stage-os:item') {
        const incoming = event.data.props as Incoming;
        const at = hearingOn(incoming);
        setProps(withHearing(incoming, at));
        if (typeof at !== 'number' && incoming.interjection?.id) {
          void manifestAt(incoming.interjection.id)
            .then((found) => setProps((current) => (current && current.interjection.id === incoming.interjection.id ? withHearing(current, found) : current)))
            .catch(() => undefined);
        }
      }
      if (event.data?.type === 'stage-os:time') setProps((current) => (current ? {...current, ms: event.data.ms} : current));
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({type: 'stage-os:ready'}, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  return props ? <StageOS key={props.interjection.id} {...props} /> : null;
}

createRoot(document.getElementById('root')!).render(<Embed />);
