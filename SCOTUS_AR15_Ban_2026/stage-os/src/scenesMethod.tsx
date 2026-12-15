import React from 'react';
import cards from './bugCards.json';
import {sourceById} from './config';
import {ArrowCell, Cell, Column, Desktop, Row, Window, WindowStack} from './primitives';
import {COLOR, Icon} from './scenesBugs';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

// What each box says, and the words that open it.
const BUILD = [
  {say: 'the Constitution is', label: 'Specification', text: 'The Constitution'},
  {say: 'Your Second Amendment', label: 'Code', text: 'Court opinions'},
  {say: 'into rules', label: 'Output', text: 'Rules for courts'},
];
const REVIEW = [
  {say: 'the official audio', text: 'Play audio'},
  {say: 'At each pause', text: 'Pause'},
  {say: 'back to the bug', text: 'Find the bug'},
  {say: 'first step', text: 'First step'},
  {say: 'the full fix', text: 'Parity'},
];

/** "Here is how this review works": the law as a build, its 10 bugs, then the steps of the review. */
export function MethodScene({ms, words, tokens}: Props) {
  const at = (phrase: string) => phraseAt(tokens, words, phrase);
  const bugsAt = at('Ten open bugs');
  const step = REVIEW.filter((s) => ms >= at(s.say)).length - 1;
  return (
    <Desktop workspace="tests" status="how it works" source={sourceById('second_amendment')}
      footerMeta={{eyebrow: 'CODE REVIEW', title: 'Khaya v. Cook County', detail: 'Official audio, in order.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="review.flow" enterAt={0} enterMode="scan" active>
          <Column gap={56} grow justify="center">
            <Row columns="1fr 90px 1fr 90px 1fr" gap={14} align="center">
              {BUILD.map((b, i) => (
                <React.Fragment key={b.label}>
                  {i > 0 && <ArrowCell progress={ease((ms - at(b.say)) / 500)} />}
                  <Cell id={'method-' + b.label} revealAt={at(b.say)} ms={ms}>
                    <div className="flow-box"><span className="map-label gold">{b.label}</span><span className="map-label">{b.text}</span></div>
                  </Cell>
                </React.Fragment>
              ))}
            </Row>
            <Row columns="190px repeat(10, 1fr)" gap={12} align="center">
              <Cell id="method-bugs" revealAt={bugsAt} ms={ms}><span className="map-label gold">10 bugs</span></Cell>
              {cards.bugs.map((b, i) => (
                <Cell id={'method-' + b.id} key={b.id} revealAt={bugsAt + 300 + i * 330} ms={ms} align="center" justify="center">
                  <Icon d={b.icon} size={84} color={COLOR[b.level]} />
                </Cell>
              ))}
            </Row>
            <Row columns="repeat(5, 1fr)" gap={16} align="center">
              {REVIEW.map((s, i) => (
                <Cell id={'method-step-' + i} key={s.text} revealAt={at(s.say)} ms={ms}>
                  <div className={'flow-box' + (i === step ? ' on' : '')}><span className="map-label">{s.text}</span></div>
                </Cell>
              ))}
            </Row>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
