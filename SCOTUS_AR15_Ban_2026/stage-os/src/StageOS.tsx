import React from 'react';
import {ManualClock} from '@scriptcast-stage';
import {selectScene, sourceById} from './config';
import {activeWordIndex, currentSentence, normalizedWords, phraseMs, spokenProgress, textWords} from './timing';
import {BugPatchScene, DefaultScene, ProofScene, RealRulingScene, StopTapeScene, TestReasonScene} from './scenes';
import {CompareScene, compareStart} from './scenesCompare';
import {FeaturesScene} from './scenesFeatures';
import {StripScene} from './scenesStrip';
import {MassachusettsScene} from './scenesMassachusetts';
import {CargillTriggerScene} from './scenesCargillTrigger';
import {CrimeScene, OfficersScene, officersStart} from './scenesCrime';
import {MethodScene} from './scenesMethod';
import {MapScene} from './scenesMap';
import {RegistryScene, TriggerScene} from './scenesMachineGun';
import {BenchScene} from './scenesBench';
import {BugBoardScene, bugBoardAt} from './scenesBugs';
import {StatesScene} from './scenesStates';
import {OptionsScene} from './scenesOptions';
import {TimelineScene} from './scenesTimeline';
import {ScorecardScene} from './scenesScorecard';
import {LeanScene, leanDeckAt} from './scenesLean';
import {ExploitsScene} from './scenesExploits';
import {
  AmendmentDiagramScene,
  CruikshankLoganScene,
  MsrChartScene,
  NovotnyScene,
  msrChartStart,
  novotnyStart,
  sources2ASceneAt,
} from './scenesSources2A';
import {DeclarationScene, declarationStart, PoliceScarScene, policeScarStart, TaylorPhotoScene, taylorPhotoStart} from './scenesPhoto';
import {EarlyArmsScene, earlyArmsStart} from './scenesEarlyArms';
import {FramersQuotesScene} from './scenesFramers';
import {GunMurdersScene, gunMurdersStart} from './scenesGunMurders';
import {PistonScene} from './scenesPiston';
import {WallsScene} from './scenesWalls';
import {OwnersScene, ownersPart} from './scenesOwners';
import {bugsForLine, LineBugs} from './bugChip';
import type {StageOSProps} from './types';
import './primitives.css';
import './styles.css';

export function StageOS(props: StageOSProps) {
  return <LineBugs.Provider value={bugsForLine(props.interjection.id)}><StageScene {...props} /></LineBugs.Provider>;
}

function StageScene({interjection, ms, words, levels}: StageOSProps) {
  const rule = selectScene(interjection);
  const resolvedWords = normalizedWords(interjection, words);
  const activeWord = activeWordIndex(interjection, ms, words);
  const sceneProps = {
    interjection,
    ms,
    words: resolvedWords,
    activeWord,
    progress: spokenProgress(interjection, ms, words),
    phraseMs: (phrase: string) => phraseMs(interjection, phrase, words),
    tokens: textWords(interjection.text),
    workspace: rule.workspace,
    source: sourceById(rule.source),
    levels,
  } as const;

  // The Mini-14 joins the AR-15 while he compares them, whatever the scene.
  const compareAt = compareStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (compareAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="compare" data-ms={Math.round(ms)}>
          <CompareScene {...sceneProps} enterAt={compareAt} />
        </div>
      </ManualClock>
    );
  }

  const officersAt = officersStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (officersAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="crime" data-ms={Math.round(ms)}>
          <OfficersScene {...sceneProps} enterAt={officersAt} />
        </div>
      </ManualClock>
    );
  }

  // Before the photo beat, whose 9 s hold runs into the quote.
  const declarationAt = declarationStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (declarationAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="declaration" data-ms={Math.round(ms)}>
          <DeclarationScene {...sceneProps} enterAt={declarationAt} />
        </div>
      </ManualClock>
    );
  }

  const policeScarAt = policeScarStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (policeScarAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="police-scar" data-ms={Math.round(ms)}>
          <PoliceScarScene {...sceneProps} enterAt={policeScarAt} />
        </div>
      </ManualClock>
    );
  }

  const taylorAt = taylorPhotoStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (taylorAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="taylor-photo" data-ms={Math.round(ms)}>
          <TaylorPhotoScene {...sceneProps} enterAt={taylorAt} />
        </div>
      </ManualClock>
    );
  }

  const earlyArmsAt = earlyArmsStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (earlyArmsAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="early-arms" data-ms={Math.round(ms)}>
          <EarlyArmsScene {...sceneProps} enterAt={earlyArmsAt} />
        </div>
      </ManualClock>
    );
  }

  const gunMurdersAt = gunMurdersStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (gunMurdersAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="gun-murders" data-ms={Math.round(ms)}>
          <GunMurdersScene {...sceneProps} enterAt={gunMurdersAt} />
        </div>
      </ManualClock>
    );
  }

  const msrAt = msrChartStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (msrAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="msr-chart" data-ms={Math.round(ms)}>
          <MsrChartScene {...sceneProps} enterAt={msrAt} />
        </div>
      </ManualClock>
    );
  }

  const novotnyAt = novotnyStart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (novotnyAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="novotny" data-ms={Math.round(ms)}>
          <NovotnyScene {...sceneProps} enterAt={novotnyAt} />
        </div>
      </ManualClock>
    );
  }

  const owners = ownersPart(interjection, sceneProps.tokens, resolvedWords, ms);
  if (owners !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="owners" data-ms={Math.round(ms)}>
          <OwnersScene {...sceneProps} part={owners} />
        </div>
      </ManualClock>
    );
  }

  const sources2A = sources2ASceneAt(interjection);
  if (sources2A === 'amendment-diagram') {
    const sentence = currentSentence(interjection.text, activeWord).words.join(' ');
    const heller597 = /\bHeller\b/i.test(sentence) && /page five ninety-seven|page 597/i.test(sentence);
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene={heller597 ? 'heller597' : 'amendment-diagram'} data-ms={Math.round(ms)}>
          {heller597 ? <DefaultScene {...sceneProps} /> : <AmendmentDiagramScene {...sceneProps} />}
        </div>
      </ManualClock>
    );
  }
  if (sources2A === 'cruikshank-logan') {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="cruikshank-logan" data-ms={Math.round(ms)}>
          <CruikshankLoganScene {...sceneProps} />
        </div>
      </ManualClock>
    );
  }

  // "Our proof confirms both halves": run the two tests he describes.
  const testAt = interjection.text.startsWith('She just moved the reason') ? phraseMs(interjection, 'Our proof confirms', words) : 0;
  const testEnd = testAt ? phraseMs(interjection, "Prelogar's best reply", words) : 0;
  if (testAt && ms >= testAt && ms < testEnd) {
    const clip = {...interjection, text: '', duration: (testEnd - testAt) / 1000};
    return (
      <ManualClock ms={ms - testAt} fps={30} interactive>
        <div className="stage-os" data-scene="test-reason" data-ms={Math.round(ms)}>
          <TestReasonScene {...sceneProps} interjection={clip} ms={ms - testAt} words={[]} tokens={[]} source={sourceById('cook_county_law')} />
        </div>
      </ManualClock>
    );
  }

  const bugAt = bugBoardAt(interjection.text, ms);
  if (bugAt !== null) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="bug-board" data-ms={Math.round(ms)}>
          <BugBoardScene ms={ms} at={bugAt} />
        </div>
      </ManualClock>
    );
  }

  const deck = leanDeckAt(interjection, sceneProps.tokens, resolvedWords, ms);
  if (deck) {
    return (
      <ManualClock ms={ms} fps={30} interactive>
        <div className="stage-os" data-scene="lean" data-ms={Math.round(ms)}>
          <LeanScene {...sceneProps} deck={deck} />
        </div>
      </ManualClock>
    );
  }

  return (
    <ManualClock ms={ms} fps={30} interactive>
      <div className="stage-os" data-scene={rule.scene} data-ms={Math.round(ms)}>
        {rule.scene === 'stop-tape' && <StopTapeScene {...sceneProps} />}
        {rule.scene === 'real-ruling' && <RealRulingScene {...sceneProps} />}
        {rule.scene === 'test-reason' && <TestReasonScene {...sceneProps} />}
        {rule.scene === 'proof-lines' && <ProofScene {...sceneProps} />}
        {rule.scene === 'exploits' && <ExploitsScene {...sceneProps} />}
        {rule.scene === 'bug-patch' && <BugPatchScene {...sceneProps} />}
        {rule.scene === 'features' && <FeaturesScene {...sceneProps} />}
        {rule.scene === 'crime' && <CrimeScene {...sceneProps} />}
        {rule.scene === 'method' && <MethodScene {...sceneProps} />}
        {rule.scene === 'map' && <MapScene {...sceneProps} />}
        {rule.scene === 'states' && <StatesScene {...sceneProps} />}
        {rule.scene === 'trigger' && <TriggerScene {...sceneProps} />}
        {rule.scene === 'bench' && <BenchScene {...sceneProps} />}
        {rule.scene === 'registry' && <RegistryScene {...sceneProps} />}
        {rule.scene === 'timeline' && <TimelineScene {...sceneProps} />}
        {rule.scene === 'options' && <OptionsScene {...sceneProps} />}
        {rule.scene === 'scorecard' && <ScorecardScene {...sceneProps} />}
        {rule.scene === 'amendment-diagram' && <AmendmentDiagramScene {...sceneProps} />}
        {rule.scene === 'cruikshank-logan' && <CruikshankLoganScene {...sceneProps} />}
        {rule.scene === 'msr-chart' && <MsrChartScene {...sceneProps} />}
        {rule.scene === 'novotny' && <NovotnyScene {...sceneProps} />}
        {rule.scene === 'police-scar' && <PoliceScarScene {...sceneProps} />}
        {rule.scene === 'framers-quotes' && <FramersQuotesScene {...sceneProps} />}
        {rule.scene === 'piston' && <PistonScene {...sceneProps} />}
        {rule.scene === 'walls' && <WallsScene {...sceneProps} />}
        {rule.scene === 'strip' && <StripScene {...sceneProps} />}
        {rule.scene === 'massachusetts' && <MassachusettsScene {...sceneProps} />}
        {rule.scene === 'cargill-trigger' && <CargillTriggerScene {...sceneProps} />}
        {rule.scene === 'default' && <DefaultScene {...sceneProps} />}
      </div>
    </ManualClock>
  );
}

export {VoiceRing} from './VoiceRing';
export type {VoiceRingProps} from './VoiceRing';
export {selectScene} from './config';
export type {Interjection, StageOSProps, WordInterval} from './types';
