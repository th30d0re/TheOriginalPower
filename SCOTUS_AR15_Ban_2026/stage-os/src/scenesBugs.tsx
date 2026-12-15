import React from 'react';
import cards from './bugCards.json';
import {sourceById} from './config';
import {Cell, Column, Desktop, Row, Window, WindowStack} from './primitives';

const ORDER = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const COLOR: Record<string, string> = {P0: '#ff7a85', P1: '#f2ba54', P2: '#5cc3ea'};
/** The board opens each bug's turn, then that turn's own pictures take over. */
const CARD_MS = 9000;

/** Which bug the board shows: a row index, -1 for the whole list, null when the board is not up. */
export function bugBoardAt(text: string, ms: number): number | null {
  if (text.startsWith("Now let's put the full bug tracker")) return -1;
  const m = /^Bug (\w+),/.exec(text);
  const i = m ? ORDER.indexOf(m[1]) : -1;
  return i >= 0 && ms < CARD_MS ? i : null;
}

export function BugBoardScene({ms, at}: {ms: number; at: number}) {
  const bug = at >= 0 ? cards.bugs[at] : null;
  return (
    <Desktop workspace="bugs" status={bug ? `${bug.id} · ${bug.level}` : '10 bugs open'} source={sourceById('docket')}
      footerMeta={{eyebrow: 'MY ASSIGNMENTS', title: '9 justices, 10 bugs', detail: 'I picked who should fix what.'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="bugs.board" enterAt={0} enterMode="scan" active>
          {bug ? <Card bug={bug} ms={ms} /> : (
            <Column gap={6} grow>
              {cards.bugs.map((b, i) => (
                <Cell id={'board-' + b.id} key={b.id} revealAt={300 + i * 350} ms={ms}>
                  <div className={'bench-row' + (Math.floor((ms - 4000) / 2000) % 10 === i ? ' on' : '')}><Row columns="48px 560px 280px 60px 1fr" gap={22} align="center">
                    <Icon d={b.icon} size={42} color={COLOR[b.level]} />
                    <span className="bench-text">{b.short}</span>
                    <Level id={b.level} />
                    <Face who={b.owner} size={46} />
                    <span className="bench-text">{surname(b.owner)}</span>
                  </Row></div>
                </Cell>
              ))}
            </Column>
          )}
        </Window>
      </WindowStack>
    </Desktop>
  );
}

function Card({bug, ms}: {bug: (typeof cards.bugs)[number]; ms: number}) {
  return (
    <Column gap={44} grow justify="center">
      <Cell id="card-bug">
        <Row columns="170px 1fr" gap={40} align="center">
          <Icon d={bug.icon} size={160} color={COLOR[bug.level]} />
          <Column gap={18}>
            <span className="bug-card-title">{bug.short}</span>
            <Row gap={24} align="center"><Level id={bug.level} /><span className="bench-text">{levelOf(bug.level).means}</span></Row>
          </Column>
        </Row>
      </Cell>
      <Cell id="card-owner" revealAt={1800} ms={ms}>
        <Row columns="170px 1fr" gap={40} align="center">
          <Face who={bug.owner} size={160} />
          <Column gap={10}>
            <span className="bench-text gold">Assigned to {bug.owner === 'roberts' ? 'Chief Justice' : 'Justice'} {surname(bug.owner)}</span>
            <span className="bench-text">{bug.why}</span>
          </Column>
        </Row>
      </Cell>
      <Cell id="card-time">
        <svg viewBox="0 0 1000 6" width="100%" height={6} preserveAspectRatio="none" aria-hidden="true"><rect width={(ms / CARD_MS) * 1000} height={6} fill={COLOR[bug.level]} /></svg>
      </Cell>
    </Column>
  );
}

const levelOf = (id: string) => cards.levels[id as keyof typeof cards.levels];
const surname = (id: string) => id[0].toUpperCase() + id.slice(1);

export function Icon({d, size, color}: {d: string; size: number; color: string}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

function Level({id}: {id: string}) {
  return <span className="bug-level" style={{color: COLOR[id], borderColor: COLOR[id]}}><Icon d={levelOf(id).icon} size={28} color={COLOR[id]} />{id} {levelOf(id).name}</span>;
}

function Face({who, size}: {who: string; size: number}) {
  return <img className="bug-face" src={import.meta.env.BASE_URL + `assets/speakers/${who}.jpg`} width={size} height={size} alt="" />;
}
