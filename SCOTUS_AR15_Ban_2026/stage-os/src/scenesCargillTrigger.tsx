import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {phraseAt} from './scenesFeatures';
import {semiCycle, TriggerGroup3D} from './triggerGroup3d';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};
const LOOP = 6000;

const STEPS = [
  {step: 'ready', label: 'pull', note: 'the trigger lets the hammer go'},
  {step: 'shot', label: '1 shot', note: 'the hammer falls and comes back'},
  {step: 'caught', label: 'caught', note: 'the disconnector holds the hammer'},
  {step: 'reset', label: 'let go', note: 'now it can fire again'},
] as const;

/** The AR-15's own semi-auto group, moving through the cycle the Court describes in Cargill, 602 U.S. at 416-421. */
export function CargillTriggerScene({ms, words, tokens}: Props) {
  const at = (say: string) => phraseAt(tokens, words, say);
  const catchAt = at('After the shot');
  const nextAt = at('The next shot needs');
  const noteAt = at('Now read footnote');
  const loopTo = (end: number) => (((ms - end) / LOOP) % 1 + 1) % 1;
  // It runs in a loop, stops while the words say "holds on", and lets go when the words ask for a new trigger movement.
  const p = !Number.isFinite(catchAt) || ms < catchAt ? loopTo(Number.isFinite(catchAt) ? catchAt : 0)
    : ms < nextAt ? Math.min(0.62, ((ms - catchAt) / 2600) * 0.62)
    : Math.min(1, 0.62 + ((ms - nextAt) / 2200) * 0.38) < 1 ? 0.62 + ((ms - nextAt) / 2200) * 0.38
    : loopTo(nextAt + 2200);
  const pose = semiCycle(p);
  const note = ms >= noteAt;
  const holding = ms >= catchAt && ms < nextAt;
  const held = holding ? `held ${((ms - catchAt) / 1000).toFixed(1)} s, still 1 shot` : null;
  return (
    <Desktop workspace="tests" status="1 pull, 1 shot" source={sourceById('cargill420')}
      footerMeta={{eyebrow: 'GARLAND V. CARGILL, 2024', title: '602 U.S. at 416–421', detail: 'The Court explains this trigger step by step.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="semi-auto.SLDASM" enterAt={0} enterMode="scan" active>
          <Row columns="1090px 1fr" gap={28} grow>
            <Cell id="cargill-model" align="center" justify="center">
              <Column gap={14}>
                <TriggerGroup3D pose={pose} glow={pose.step === 'caught' ? 1 : 0} width={1090} height={490} />
                <svg viewBox="0 0 1090 56" width={1090} height={56} role="img" aria-label="Timeline: the trigger is held once and 1 shot leaves">
                  <rect x={0} y={26} width={1090} height={8} rx={4} fill="#33404d" />
                  <rect x={0.1 * 1090} y={18} width={Math.max(0, Math.min(p, 0.84) - 0.1) * 1090} height={24} rx={8} fill="#4fc3e8" />
                  {p >= 0.2 && <circle cx={0.2 * 1090} cy={30} r={18} fill="#f0a93c" />}
                  <rect x={p * 1086} y={2} width={4} height={52} fill="#fff4e2" />
                </svg>
              </Column>
            </Cell>
            <Column gap={12} grow>
              <Cell id="cargill-heading">
                <FitText scene="cargill-trigger" text={note ? 'Footnote 4' : 'AR-15, semi-auto'} maxWidth={530} maxHeight={60} size={44} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              {note ? (
                <Cell id="cargill-note">
                  <FitText scene="cargill-trigger" text="“Machinegun variants of the AR–15 style rifle include an additional component known as an auto sear.”" maxWidth={530} maxHeight={330} size={36} family="sans" weight={500} lineHeight={1.35} />
                </Cell>
              ) : STEPS.map((s) => (
                <Cell id={'cargill-' + s.step} key={s.step}>
                  <div className={'feature-row' + (s.step === pose.step ? ' on' : ' done')}>
                    <span>{s.label}</span>
                    <small>{s.step === 'caught' && held ? held : s.note}</small>
                  </div>
                </Cell>
              ))}
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
