import React, {useEffect, useState} from 'react';
import {clock} from './model';
import {speakers} from './speakers';
import {
  BENCH_SEATING,
  COUNSEL_IDS,
  HOST_ID,
  roleLabel,
  rosterShortName,
  ROSTER_COLLAPSE_KEY,
} from './groupChatMembers';

function BenchTile({
  id,
  live,
  filtered,
  spokenSec,
  onPick,
  onHover,
}: {
  id: string;
  live: boolean;
  filtered: boolean;
  spokenSec: number;
  onPick: () => void;
  onHover: (on: boolean) => void;
}) {
  const sp = speakers[id];
  const label = rosterShortName(id);
  return (
    <div className="gc-bench-cell">
      <button
        type="button"
        data-member-id={id}
        className={`gc-member gc-member-compact${live ? ' live' : ''}${filtered ? ' filtered' : ''}`}
        style={{'--side': sp?.color} as React.CSSProperties}
        onClick={onPick}
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        aria-pressed={filtered}
        title={sp?.display ?? id}
      >
        <span className="gc-avatar gc-avatar-sm">
          {sp?.photo ? <img src={sp.photo} alt="" /> : <span>{sp?.initials ?? id.slice(0, 2).toUpperCase()}</span>}
          {live && <span className="gc-live-dot" aria-hidden />}
        </span>
        <span className="gc-member-name">{label}</span>
        <span className="gc-member-meta">{clock(spokenSec)}</span>
      </button>
    </div>
  );
}

function SideTile({
  id,
  live,
  filtered,
  spokenSec,
  onPick,
  onHover,
}: {
  id: string;
  live: boolean;
  filtered: boolean;
  spokenSec: number;
  onPick: () => void;
  onHover: (on: boolean) => void;
}) {
  const sp = speakers[id];
  const label = rosterShortName(id);
  return (
    <div className="gc-side-cell">
      <button
        type="button"
        data-member-id={id}
        className={`gc-member gc-member-compact${live ? ' live' : ''}${filtered ? ' filtered' : ''}`}
        style={{'--side': sp?.color} as React.CSSProperties}
        onClick={onPick}
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        aria-pressed={filtered}
        title={sp?.display ?? id}
      >
        <span className="gc-avatar gc-avatar-sm">
          {sp?.photo ? <img src={sp.photo} alt="" /> : <span>{sp?.initials ?? id.slice(0, 2).toUpperCase()}</span>}
          {live && <span className="gc-live-dot" aria-hidden />}
        </span>
        <span className="gc-member-name">{label}</span>
        <span className="gc-member-meta">{clock(spokenSec)}</span>
      </button>
    </div>
  );
}

export function ChatRoster({
  spoken,
  hostSpoken,
  activeSpeaker,
  messageCounts,
  filterSpeaker,
  onFilter,
}: {
  spoken: Record<string, number>;
  hostSpoken: number;
  activeSpeaker: string | null;
  messageCounts: Record<string, number>;
  filterSpeaker: string | null;
  onFilter: (id: string | null) => void;
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(ROSTER_COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [hoverId, setHoverId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ROSTER_COLLAPSE_KEY, collapsed ? '1' : '0');
    } catch {}
  }, [collapsed]);

  const spokenAt = (id: string) => (id === HOST_ID ? hostSpoken : spoken[id] ?? 0);
  const allIds = [...BENCH_SEATING, ...COUNSEL_IDS, HOST_ID];

  const pick = (id: string) => onFilter(filterSpeaker === id ? null : id);

  return (
    <div className={`gc-roster${collapsed ? ' collapsed' : ''}`} data-layout-panel="roster">
      <div className="gc-roster-toolbar">
        <span className="gc-roster-hint">{collapsed ? 'Members' : 'Members · tap to filter'}</span>
        <button
          type="button"
          className="os-btn icon-only gc-roster-toggle"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand members' : 'Collapse members'}
        >
          {collapsed ? '▾' : '▴'}
        </button>
      </div>
      <div className={`gc-roster-body${collapsed ? ' gc-roster-strip' : ''}`}>
        {collapsed ? (
          <div className="gc-strip-row">
            {allIds.map((id) => {
              const live = activeSpeaker === id;
              const filtered = filterSpeaker === id;
              const sp = speakers[id];
              return (
                <button
                  key={id}
                  type="button"
                  data-member-id={id}
                  className={`gc-member gc-strip-avatar${live ? ' live' : ''}${filtered ? ' filtered' : ''}`}
                  style={{'--side': sp?.color} as React.CSSProperties}
                  onClick={() => pick(id)}
                  title={sp?.display ?? id}
                >
                  <span className="gc-avatar gc-avatar-sm">
                    {sp?.photo ? <img src={sp.photo} alt="" /> : (sp?.initials ?? id.slice(0, 2))}
                    {live && <span className="gc-live-dot" aria-hidden />}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="gc-roster-expanded">
            <div className="gc-role-section gc-bench-section">
              <span className="gc-role-label">The Bench</span>
              <div className="gc-bench-row">
                {BENCH_SEATING.map((id) => (
                  <BenchTile
                    key={id}
                    id={id}
                    live={activeSpeaker === id}
                    filtered={filterSpeaker === id}
                    spokenSec={spokenAt(id)}
                    onPick={() => pick(id)}
                    onHover={(on) => setHoverId(on ? id : null)}
                  />
                ))}
              </div>
            </div>
            <div className="gc-role-section gc-second-row">
              <div className="gc-counsel-block">
                <span className="gc-role-label">Counsel</span>
                <div className="gc-counsel-row">
                  {COUNSEL_IDS.map((id) => (
                    <SideTile
                      key={id}
                      id={id}
                      live={activeSpeaker === id}
                      filtered={filterSpeaker === id}
                      spokenSec={spokenAt(id)}
                      onPick={() => pick(id)}
                      onHover={(on) => setHoverId(on ? id : null)}
                    />
                  ))}
                </div>
              </div>
              <div className="gc-host-block">
                <span className="gc-role-label">Host</span>
                <SideTile
                  id={HOST_ID}
                  live={activeSpeaker === HOST_ID}
                  filtered={filterSpeaker === HOST_ID}
                  spokenSec={spokenAt(HOST_ID)}
                  onPick={() => pick(HOST_ID)}
                  onHover={(on) => setHoverId(on ? HOST_ID : null)}
                />
              </div>
            </div>
            {hoverId && (
              <div className="gc-profile-card">
                <strong>{speakers[hoverId]?.display ?? hoverId}</strong>
                <span>
                  {roleLabel(
                    hoverId === HOST_ID ? 'host' : (COUNSEL_IDS as readonly string[]).includes(hoverId) ? 'counsel' : 'bench',
                  )}{' '}
                  · {clock(spokenAt(hoverId))} spoken · {messageCounts[hoverId] ?? 0} messages
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}