import React from 'react';
import {sourceById} from './config';
import stats from './mapStats.json';
import {Cell, Column, Desktop, FitText, Row, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

/** Chicago's redlining map with the people shot since 2019. Numbers come from the studio's map data. */
export function MapScene({ms, words, tokens}: Props) {
  const at = (phrase: string) => phraseAt(tokens, words, phrase);
  const dots = ease((ms - at('The white dots')) / 900);
  const barsAt = [at('two best grades'), at('In the red areas'), at('In the red areas')];
  const compareAt = at('Compare neighborhoods');
  const segregated = ms >= at('Count segregation');
  const base = import.meta.env.BASE_URL + 'assets/maps/';
  const comparing = ms >= compareAt;
  return (
    <Desktop workspace="tests" status="Cook County" source={sourceById('mapping_inequality')}
      footerMeta={{eyebrow: 'SHOOTINGS 2019–2025', title: 'Chicago Police Department', detail: 'data.cityofchicago.org · gumc-mgzr'}}>
      <WindowStack ms={ms}>
        <Window slot="full" title="chicago.map" enterAt={0} enterMode="scan" active>
          <Row columns="640px 1fr" gap={40} grow>
            <Cell id="chicago-map" align="center" justify="center">
              <svg viewBox={`0 0 ${stats.width} ${stats.height}`} width={640} height={530} role="img" aria-label="Chicago redlining map with shootings">
                <image href={base + 'chicago_grades.svg'} width={stats.width} height={stats.height} />
                <image href={base + 'chicago_shootings.svg'} width={stats.width} height={stats.height} opacity={dots} />
              </svg>
            </Cell>
            <Column gap={14} grow justify="center">
              <Cell id="map-heading">
                <FitText scene="map" text={segregated ? 'Same poverty and segregation:' : comparing ? 'Same poverty today, C and D areas:' : 'Shot each year, per 10,000 people'} maxWidth={930} maxHeight={60} size={40} family="sans" weight={700} lineHeight={1.2} className="ruling-heading gold" />
              </Cell>
              {!comparing && stats.rates.map(([grade, rate, color], i) => (
                <Cell id={`map-rate-${i}`} key={grade} revealAt={barsAt[i]} ms={ms}>
                  <Row columns="130px 1fr 130px" gap={20} align="center">
                    <span className="map-label">{grade}</span>
                    <svg viewBox="0 0 600 60" width="100%" height={60} preserveAspectRatio="none" aria-hidden="true">
                      <rect width={(Number(rate) / 18) * 600 * ease((ms - barsAt[i]) / 700)} height={60} rx={6} fill={String(color)} />
                    </svg>
                    <span className="map-label">{rate}</span>
                  </Row>
                </Cell>
              ))}
              {comparing && stats.cities.map((c, i) => (
                <Cell id={`map-city-${i}`} key={c.name} revealAt={compareAt + 300 * i} ms={ms}>
                  <Row columns="300px 1fr" gap={20} align="center">
                    <span className="map-label">{c.name}</span>
                    <span className={'map-label' + (segregated && !c.segregation ? ' faded' : ' gold')}>
                      {segregated && !c.segregation ? 'gap fades' : `${(segregated ? c.segregation : c.poverty).toFixed(1)}× the shootings`}
                    </span>
                  </Row>
                </Cell>
              ))}
            </Column>
          </Row>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
