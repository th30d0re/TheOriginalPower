import React from 'react';
import map from './usMap.json';
import type {WordInterval} from './types';

const PLACES = [
  {name: 'Cook County', label: 'Cook County, Illinois', test: /cook county|chicago/i, width: 150},
  {name: 'Connecticut', label: 'Connecticut', test: /connecticut/i, width: 60},
  {name: 'D.C.', label: 'Washington, D.C.', test: /\bD\.?C\.?(?=\W|$)|\bdistrict of columbia\b|\bsupreme court\b|\bthis court\b|\bcongress\b/i, width: 110},
] as const;
type Box = [number, number, number];
type Named = {at: number; box: Box; name: string; state?: {name: string; shape: string}};
const STATES: Record<string, {x: number; y: number; w: number; shape: string}> = map.all;
// Snope v. Brown (2025), Kavanaugh statement: "AR-15s are legal in 41 of the 50 States."
// The nine bans then in force, as in armoryRules.json; Hawaii bans only assault pistols. Alaska and Hawaii are off this map.
const AR15_BANS = ['California', 'Connecticut', 'Delaware', 'Illinois', 'Maryland', 'Massachusetts', 'New Jersey', 'New York', 'Washington'];
const LEGAL41 = /forty-one of the fifty|national map/i;
const ALL: Box = [map.width / 2, map.height / 2, map.width];
const MOVE_MS = 1700;
const easeInOut = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
/** Pan in a straight line, zoom at a steady rate (the width moves on a log scale). */
const blend = (a: Box, b: Box, s: number): Box => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] * (b[2] / a[2]) ** s];
/** Where the view is at `ms`. A new place starts its move from wherever the last move had reached. */
export function viewAt(named: {at: number; box: Box}[], ms: number): {box: Box; s: number} {
  let pos: Box = ALL;
  let s = 0;
  for (let i = 0; i < named.length; i += 1) {
    const n = named[i];
    if (n.at > ms) break;
    const end = Math.min(ms, named[i + 1]?.at ?? Infinity);
    s = easeInOut((end - n.at) / MOVE_MS);
    pos = blend(pos, n.box, s);
  }
  return {box: pos, s};
}
const plain = (token = '') => token.replace(/[’']s\b/, '').replace(/[^A-Za-z]/g, '');

/** The place named at this word: one of the two bans or the Court, or any state. */
function placeAt(tokens: string[], i: number): Omit<Named, 'at'> | undefined {
  const two = `${plain(tokens[i])} ${plain(tokens[i + 1])}`;
  const phrase = tokens.slice(i, i + 3).join(' ');
  const dc = PLACES[2];
  // Match from the current word, so the focus begins at the spoken place name.
  if (/^(?:D\.?C\.?(?=\W|$)|district of columbia\b|supreme court\b|this court\b|congress\b|washington,?\s+D\.?C\.?)/i.test(phrase)) {
    return {name: dc.name, box: [map.places[dc.name].x, map.places[dc.name].y, dc.width]};
  }
  const place = PLACES.slice(0, 2).find((p) => (p.name === 'Cook County' ? /^cook county\b/i.test(two) || p.test.test(tokens[i]) : p.test.test(tokens[i])));
  if (place) return {name: place.name, box: [map.places[place.name].x, map.places[place.name].y, place.width]};
  // "New York" is two words, and "Virginia" inside "West Virginia" is not Virginia.
  const name = [two, plain(tokens[i])].find((n) => STATES[n] && !(n === 'Virginia' && plain(tokens[i - 1]) === 'West') && !(n === 'Washington' && /^(?:George|Booker)$/i.test(plain(tokens[i - 1]))));
  return name ? {name, box: [STATES[name].x, STATES[name].y, Math.min(map.width, STATES[name].w * 2.6 + 30)], state: {name, shape: STATES[name].shape}} : undefined;
}

export function mapTargets(tokens: string[], words: WordInterval[], ms: number): Named[] {
  const named: Named[] = [];
  let sentenceStart = 0;
  let dcInSentence = false;
  for (let i = 0; i < tokens.length && (words[i]?.[0] ?? Infinity) * 1000 <= ms; i += 1) {
    if (i === sentenceStart && i > 0 && named.at(-1)?.name === 'D.C.') {
      named.push({name: 'United States', at: words[i][0] * 1000, box: ALL});
    }
    const place = placeAt(tokens, i);
    if (place && (!dcInSentence || place.name === 'D.C.')) {
      if (place.name === 'D.C.') dcInSentence = true;
      if (named.at(-1)?.name !== place.name) named.push({at: words[i][0] * 1000, ...place});
    }
    // D.C. is an abbreviation, so its periods do not end a sentence here.
    if (/[.!?]["'”’]?$/.test(tokens[i]) && !/^D\.?C\.?[,]?$/i.test(tokens[i])) {
      sentenceStart = i + 1;
      dcInSentence = false;
    }
  }
  return named;
}

/** The two bans and the Court on an Equal Earth map. It moves in on the last place he named. */
export function UsMap({sentence, tokens, words, ms}: {sentence: string; tokens: string[]; words: WordInterval[]; ms: number}) {
  const named = mapTargets(tokens, words, ms);
  const to = named.at(-1);
  const {box: [x, y, w], s} = viewAt(named, ms);
  const h = (w * map.height) / map.width, scale = w / map.width;
  const ringFade = Math.max(0, Math.min(1, (scale - 0.4) / 0.25));
  const legal41 = LEGAL41.test(sentence);
  return (
    <div className="us-map" data-map-focus={to?.name ?? 'United States'}>
      <svg viewBox={`${x - w / 2} ${y - h / 2} ${w} ${h}`} role="img" aria-label="United States map">
        <path className="us-land" d={map.land} />
        <path className="us-states" d={map.states} />
        {legal41 && Object.entries(STATES).filter(([name]) => name !== 'District of Columbia').map(([name, st]) => (
          <path key={name} d={st.shape} className={AR15_BANS.includes(name) ? 'us-ban' : 'us-legal'} />
        ))}
        {to?.state && <path className="us-named" d={to.state.shape} opacity={s} />}
        {PLACES.map(({name, test}) => {
          const p = map.places[name];
          const on = test.test(sentence) ? ' on' : '';
          return (
            <g key={name} className={'us-place' + on}>
              <path d={p.shape} />
              {name === 'D.C.' && <circle cx={p.x} cy={p.y} r={3.5 * scale} />}
              {ringFade > 0 && <circle cx={p.x} cy={p.y} r={(on ? 19 : 14) * scale} className="us-ring" opacity={ringFade} />}
            </g>
          );
        })}
      </svg>
      <ul>
        {legal41 && <li className="on us-key-legal">41 of 50 states: AR-15 legal</li>}
        {legal41 && <li className="us-key-ban">9 states ban it</li>}
        {to?.state && <li className="on">{to.state.name}</li>}
        {PLACES.slice(to?.state ? 1 : 0).map(({name, label, test}) => (
          <li key={name} className={test.test(sentence) ? 'on' : ''}>{label}</li>
        ))}
      </ul>
    </div>
  );
}
