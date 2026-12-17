import fs from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import type {Interjection, SoundCue, WordInterval} from '../src/types';

// Visual revisions can rebuild the embed while preserving every sound output.
if (process.env.STAGE_VISUAL_ONLY === '1') {
  console.log('Visual-only embed: existing audio and cue files preserved.');
  process.exit(0);
}

// Draws every line at many moments, finds what appears on stage, and gives each movement one sound.
// The sounds come from scriptCast's animation kit. Run with npm run cues, also after new lines are recorded.
const SFX = join(process.env.SCRIPTCAST_ROOT ?? join(homedir(), 'Dev/Tools/scriptCast'), 'video/public/sfx') + '/';
const STUDIO = '../studio_next/public/';
const STEP = 300;
const MIN_GAP = 600;

// The first match names the moment, so the most important movements come first.
const SOUNDS: [RegExp, string, number][] = [
  [/^win:oral-argument\.tape/, 'glitch__dropout', -28],
  // Gas systems line (scenesPiston.tsx)
  [/^cell:piston-absent/, 'glitch__chirp', -26],
  [/^cell:piston-law/, 'swish__flick', -26],
  [/^cell:piston-/, 'click__thock', -24],
  [/^sfx:piston-row-/, 'hover_tick__mid', -30],
  // Four-wall test line (scenesWalls.tsx)
  [/^sfx:walls-in/, 'fit__key__thock', -26],
  [/^cell:walls-stat-/, 'whoosh_fast__tight', -28],
  [/^cell:walls-barrel/, 'glitch__chirp', -26],
  [/^cell:walls-bullet/, 'notify__mid_wood', -26],
  [/^win:(bugs\.board|BUG-)/, 'notify__mid_wood', -26],
  [/^bar:/, 'swish__flick', -26],
  [/^win:/, 'click__soft', -22],
  [/^cell:(?!default-)/, 'fit__tick__domino', -28],
];

const items: Interjection[] = JSON.parse(fs.readFileSync(STUDIO + 'interjections/manifest.json', 'utf8')).items;
const words: Record<string, WordInterval[]> = JSON.parse(fs.readFileSync(STUDIO + 'interjections/words.json', 'utf8'));

function onStage(item: Interjection, ms: number): string[] {
  const html = renderToStaticMarkup(<StageOS interjection={item} ms={ms} words={words[item.id]} />);
  return [
    ...[...html.matchAll(/data-window="([^"]+)"/g)].map((m) => 'win:' + m[1]),
    ...[...html.matchAll(/data-cell="([^"]+)" data-hidden="0"/g)].map((m) => 'cell:' + m[1]),
    ...[...html.matchAll(/data-bar="([^"]+)"/g)].map((m) => 'bar:' + m[1]),
    // A scene marks a movement that is not a cell reveal with data-sfx.
    ...[...html.matchAll(/data-sfx="([^"]+)"/g)].map((m) => 'sfx:' + m[1]),
  ];
}

function cuesFor(item: Interjection): SoundCue[] {
  const cues: SoundCue[] = [];
  let before: string[] = [];
  for (let ms = 0; ms < item.duration * 1000; ms += STEP) {
    const now = onStage(item, ms);
    const isNew = (k: string) => !before.includes(k);
    if (now.some(isNew)) {
      // Close in on the frame where the first new thing appears.
      let lo = Math.max(0, ms - STEP), hi = ms;
      while (hi - lo > 33) {
        const mid = (lo + hi) / 2;
        if (onStage(item, mid).some(isNew)) hi = mid; else lo = mid;
      }
      const hit = SOUNDS.find(([what]) => now.some((k) => isNew(k) && what.test(k)));
      if (hit && hi - (cues.at(-1)?.ms ?? -Infinity) >= MIN_GAP) cues.push({ms: Math.round(hi), sound: hit[1], gain_db: hit[2]});
    }
    before = now;
  }
  return cues;
}

const all = Object.fromEntries(items.map((item) => [item.id, cuesFor(item)]));
fs.mkdirSync(STUDIO + 'sfx', {recursive: true});
for (const [, sound] of SOUNDS) fs.copyFileSync(`${SFX}${sound}.wav`, `${STUDIO}sfx/${sound}.wav`);
fs.writeFileSync(STUDIO + 'interjections/cues.json', JSON.stringify(all));
console.log(`${Object.values(all).flat().length} sounds in ${items.length} lines`);
