import React from 'react';
import {sourceById} from './config';
import {Cell, Column, Desktop, FitText, Window, WindowStack} from './primitives';
import {ease, phraseAt} from './scenesFeatures';
import type {Interjection, WordInterval} from './types';

type Props = {interjection: Interjection; ms: number; words: WordInterval[]; tokens: string[]};

/** FBI, Crime in the U.S. 2019, Expanded Homicide Data Table 8. Read at the source 2026-12-25. */
export const GUN_MURDERS_2019 = {
  total: 10258,
  rows: [
    {label: 'Handguns', value: 6368, cue: 'handguns were used in', color: '#e8ad42'},
    {label: 'Type not stated', value: 3281, cue: 'handguns were used in', color: '#7f93a8'},
    {label: 'Rifles, every kind', value: 364, cue: 'Rifles of every kind', color: '#7fd4f0'},
    {label: 'Shotguns', value: 200, cue: 'Rifles of every kind', color: '#7f93a8'},
    {label: 'Other guns', value: 45, cue: 'Rifles of every kind', color: '#7f93a8'},
  ],
};

export function gunMurdersStart(interjection: Interjection, tokens: string[], words: WordInterval[], ms: number): number | null {
  if (!interjection.text.startsWith("Here's the bait and switch")) return null;
  const from = phraseAt(tokens, words, 'In the FBI count');
  const to = phraseAt(tokens, words, 'Before the bill passed');
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
  return ms >= from && ms < to ? from : null;
}

export function GunMurdersScene({ms, words, tokens, enterAt = 0}: Props & {enterAt?: number}) {
  const total = GUN_MURDERS_2019.total.toLocaleString('en-US');
  return (
    <Desktop
      workspace="tests"
      status="FBI · 2019"
      source={sourceById('fbi_ehd_2019')}
      footerMeta={{
        eyebrow: 'FBI · 2019 · TABLE 8',
        title: `${total} gun murders`,
        detail: 'Murders only. Suicides are not in this table.',
      }}
    >
      <WindowStack ms={ms}>
        <Window slot="full" title="fbi_2019_table8.chart" enterAt={enterAt} enterMode="scan" active>
          <Column gap={16} grow>
            <Cell id="gun-murders-title">
              <FitText scene="gun-murders" text={`Guns used in ${total} murders, 2019`} maxWidth={1600} maxHeight={44} size={34}
                family="sans" weight={700} lineHeight={1.15} className="ruling-heading gold" />
            </Cell>
            <Cell id="gun-murders-chart" grow>
              <svg viewBox="0 0 1600 400" width="100%" height="100%" role="img" aria-label="Gun murders by type of gun, FBI 2019">
                {GUN_MURDERS_2019.rows.map((row, i) => {
                  const at = Math.max(enterAt, phraseAt(tokens, words, row.cue));
                  const shown = ease((ms - at) / 700);
                  const width = (row.value / GUN_MURDERS_2019.total) * 1500 * shown;
                  const y = 10 + i * 78;
                  return (
                    <g key={row.label} opacity={shown}>
                      <text x={330} y={y + 40} textAnchor="end" fontSize={32} fill="#f3e6c8">{row.label}</text>
                      <rect x={350} y={y} width={width} height={56} rx={4} fill={row.color} />
                      <text x={366 + width} y={y + 40} fontSize={32} fontWeight={700} fill="#f3e6c8">
                        {`${row.value.toLocaleString('en-US')} · ${((row.value / GUN_MURDERS_2019.total) * 100).toFixed(1)}%`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </Cell>
          </Column>
        </Window>
      </WindowStack>
    </Desktop>
  );
}
