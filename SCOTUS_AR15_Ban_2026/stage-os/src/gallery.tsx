import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ARMORY_SAMPLE, ArmoryStage} from './scenesArmory';
import {StageOS} from './StageOS';
import type {Interjection, WordInterval} from './types';

type Sample = {label: string; interjection: Interjection};

export const gallerySamples: Sample[] = [
  {
    label: '02 · Emmanuel stops the tape',
    interjection: {id: 'sample-stop', duration: 18, text: 'Stop the tape right there. Did you hear what Elizabeth Prelogar just said? Justice Alito asked one plain question. Do ordinary hunting rifles also penetrate Kevlar vests? Prelogar hedged, saying she thinks they potentially can. Then she pivoted straight to magazine size.'},
  },
  {
    label: '03 · The real ruling',
    interjection: {id: 'sample-ruling', duration: 19, text: 'Heller in two thousand eight, written by Justice Scalia, struck down the home handgun ban. Heller cited banning dangerous and unusual weapons, then added M-sixteen rifles and the like may be banned.'},
  },
  {
    label: '04 · Test the reason like code',
    interjection: {id: 'sample-test', duration: 18, text: 'Test the reason like code. A hunting rifle potentially pierces Kevlar and stays legal. Both laws ban an AR-fifteen even with a five-round magazine.'},
  },
  {
    label: "05 · Undefined terms become exploits",
    interjection: {id: "sample-exploits", duration: 23, text: "You may ask, why review precedent like production software? Undefined terms become exploits in code and in precedent. For decades, this Court has stepped around machine guns and the anti-tyranny purpose named in Heller leaving gaps Cook County and Connecticut ran through. A person can go to prison for one rifle while an equally lethal rifle sits legal beside it."},
  },
  {
    label: '06 · The bug and the patch',
    interjection: {id: 'sample-bug', duration: 17, text: "Now let's load the codebase. Miller tied protection to military equipment. Heller created the opposite branch. Each time I pause the tape, I will identify the bug and state the patch."},
  },
  {
    label: 'Default · spoken terminal',
    interjection: {id: 'sample-default', duration: 15, text: 'The next exchange activates another bug in Heller. The ruling stays docked beside the current sentence while each spoken word lights.'},
  },
  {
    label: 'Bugs · the board',
    interjection: {id: 'sample-board', duration: 12, text: "Now let's put the full bug tracker on the table. Justices, these ten bugs are in your own opinions."},
  },
  {
    label: 'Bugs · one card',
    interjection: {id: 'sample-card', duration: 12, text: 'Bug four, high priority: the base date is unresolved. Is it seventeen ninety-one or eighteen sixty-eight?'},
  },
  {
    label: "Gas systems · the JAKL line",
    interjection: {id: "sample-piston", duration: 50, text: "Justices, the rifle guarding your building is an F N SCAR. It runs on a short-stroke gas piston. A standard AR-fifteen sends the gas back into the bolt carrier, a design called direct impingement. Piston uppers for the AR-fifteen are sold off the shelf. Brownells sells the BRN-one-eighty, a short-stroke piston upper based on the AR-one-eighty, the semi-automatic version of the nineteen-sixties AR-eighteen. It drops onto any standard mil-spec AR-fifteen lower. Palmetto State Armory sells the Jackal, a long-stroke piston upper for a mil-spec lower with its own buffer kit. Cook County's ordinance treats all of these rifles the same way. It counts the stock, the barrel shroud, the muzzle brake, the forward grip and the magazine capacity. The gas system appears nowhere in its list."},
  },
  {
    label: "Walls · the four-wall test",
    interjection: {id: "sample-walls", duration: 36, text: "Justices, Ms. Prelogar says these rifles blast through walls. Walls are the test a homeowner cares about. U.S. Customs staff ran a wall test that Gunsite published: two interior walls, then two exterior walls. Four of the seven handgun loads went through all four walls. Neither expanding two-twenty-three load did, the soft point or the hollow point. Full-metal-jacket two-twenty-three went through every wall. The test did not report barrel length, and I found no test with a short barrel. Every gun in a home can send a round through a wall. The bullet decides how far it goes."},
  },
  ARMORY_SAMPLE,
  {
    label: "Proofs · Bruen and Rahimi",
    interjection: {id: "sample-proof", duration: 40.39, text: "Bruen in twenty twenty-two ended balancing and set two steps. Plain text creates presumptive protection, and the government must prove consistency with historical tradition. Bruen pages twenty-seven through thirty set two metrics, how and why historical laws burdened self-defense, asking for a representative analogue with a more nuanced approach for dramatic technological change. Rahimi in twenty twenty-four upheld temporarily disarming a judicially identified physical threat. Roberts wrote the Amendment is never trapped in amber, while modern laws still fail when they burden the right beyond founding practice."},
  },
  {
    label: "Owners · the denominator math",
    interjection: {id: "sample-owners", duration: 75.75, text: "Both lawyers dropped the ball on the denominator right here. Justice Sotomayor divided eighteen million owners by two hundred seventy-seven million Americans to call the group a small percentage, and Patterson answered on that same share-of-population footing. Heller asks whether an arm is in common use for lawful purposes, meaning typically possessed by law-abiding citizens for lawful purposes. That inquiry already assumes the rifle is owned and compares lawful owners and users against unlawful users. Let's check the arithmetic once on the homicide figures just cited. Dividing roughly four hundred twenty annual murders with any rifle by the low end of twenty million rifles, even counting every rifle homicide as an AR-fifteen, comes out to about two thousandths of one percent. Subtract that tiny fraction from one hundred percent, and more than ninety-nine point nine nine percent stay on the lawful side. Cutting the pool in half to ten million owners for multi-rifle households still leaves more than ninety-nine point nine nine percent lawful on the homicide count. I'd ask the Court to measure lawful use against unlawful use inside the pool of owners."},
  },
  {
    label: "Trigger · the Cargill cycle",
    interjection: {id: "sample-cargill-trigger", duration: 42, text: "Justice Sotomayor, your own Court has already drawn this mechanism. In Garland versus Cargill, the majority printed six pictures of an AR-fifteen trigger, and the Court put the animation on its website. Watch the part called the disconnector. After the shot, it catches the hammer, and it holds on for as long as the shooter holds the trigger back. The next shot needs a new trigger movement. Now read footnote four. The machine gun version has one more part, called an auto sear. It lets the hammer go again while the trigger is still held. One hold, many shots. That extra part is the line Congress drew."},
  },
];

declare global {
  interface Window {
    __setStillMs?: (ms: number) => void;
  }
}

function StillStage({sample, initialMs}: {sample: Sample; initialMs: number}) {
  const [ms, setMs] = useState(initialMs);
  const words = useMemo(() => spacedWords(sample.interjection), [sample]);
  useEffect(() => {
    window.__setStillMs = (nextMs: number) => setMs(nextMs);
    return () => {
      delete window.__setStillMs;
    };
  }, []);
  if (sample.interjection.id === 'sample-armory') return <ArmoryStage ms={ms} />;
  return <StageOS interjection={sample.interjection} ms={ms} words={words} />;
}

export function GalleryRoot() {
  const query = new URLSearchParams(window.location.search);
  if (query.get('still') === '1') {
    const scene = Math.max(0, Math.min(gallerySamples.length - 1, Number(query.get('scene') ?? 0)));
    const pct = Math.max(0, Math.min(1, Number(query.get('pct') ?? .6)));
    const sample = gallerySamples[scene];
    return <StillStage sample={sample} initialMs={sample.interjection.duration * 1000 * pct} />;
  }
  return <Gallery />;
}

export function spacedWords(interjection: Interjection): WordInterval[] {
  const count = interjection.text.match(/\S+/g)?.length ?? 0;
  const slot = interjection.duration / Math.max(1, count);
  return Array.from({length: count}, (_, index) => [index * slot, index * slot + slot * .82]);
}

export function Gallery() {
  const query = useMemo(() => new URLSearchParams(window.location.search), []);
  const initial = Math.max(0, Math.min(gallerySamples.length - 1, Number(query.get('scene') ?? 0)));
  const [sampleIndex, setSampleIndex] = useState(initial);
  const sample = gallerySamples[sampleIndex];
  const initialPct = Math.max(0, Math.min(1, Number(query.get('pct') ?? .6)));
  const [ms, setMs] = useState(sample.interjection.duration * 1000 * initialPct);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(.8);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const resize = () => setScale(node.clientWidth / 1920);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const changeSample = (index: number) => {
    setSampleIndex(index);
    setMs(gallerySamples[index].interjection.duration * 1000 * .6);
  };

  return <div className="gallery-shell">
    <div className="gallery-toolbar">
      <select aria-label="Scene" value={sampleIndex} onChange={(event) => changeSample(Number(event.target.value))}>
        {gallerySamples.map((item, index) => <option value={index} key={item.interjection.id}>{item.label}</option>)}
      </select>
      <input aria-label="Scene time" type="range" min={0} max={sample.interjection.duration * 1000} step={1} value={ms} onChange={(event) => setMs(Number(event.target.value))} />
      <output>{(ms / 1000).toFixed(3)} s</output>
    </div>
    <div className="gallery-stage-wrap" ref={wrapRef} data-testid="stage-wrap">
      <div className="gallery-stage-scale" style={{transform: `scale(${scale})`}}>
        {sample.interjection.id === 'sample-armory'
          ? <ArmoryStage ms={ms} />
          : <StageOS interjection={sample.interjection} ms={ms} words={spacedWords(sample.interjection)} />}
      </div>
    </div>
  </div>;
}
