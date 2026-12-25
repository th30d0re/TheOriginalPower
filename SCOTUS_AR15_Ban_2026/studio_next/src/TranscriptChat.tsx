import {useScreenLine} from './screenText';
import React, {memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {clock, turnIndex, type Turn, type Project, type Action, type Note} from './model';
import {speakers} from './speakers';
import {ChatRoster} from './ChatRoster';
import {TranscriptBugChips} from './apps/TranscriptBugChips';
import {useWindowManager} from './WindowManager';
import {HOST_ID, MEMBER_COUNT, messageCounts, speakingLabel} from './groupChatMembers';
import {buildChatRows, replyQuotedTurn, shouldShowReplyQuote} from './chatLayout';
import {buildChatBlocks, shouldCollapse, searchTurnHits, COLLAPSE_LINES, type ChatTurnGroup} from './chatMessaging';
import {type InterjectionItem} from './interjections';
import {type WordTiming} from './words';
import {type PhraseRange} from './flaggedPhrases';
import {BubbleText} from './bubbleText';
import {type EditTimeline, editToSource, sourceToEdit} from './edit';
import {type FcClaim} from './fcClaims';
import {noteState, openCount} from './noteStatus';
import type {useNoteStatus} from './useNoteStatus';
import {activeFocusVisible, findActiveChatMessage, scrollMessageIntoChat, selectingInChat} from './chatFollowScroll';

async function centerInScroller(el: HTMLElement) {
  const box = el.closest<HTMLElement>('.chat');
  if (!box) return;
  await scrollMessageIntoChat(box, el);
}

type Props = {
  turns: Turn[];
  words: WordTiming[][] | null;
  ixItems: InterjectionItem[];
  ixWords: Record<string, WordTiming[]> | null;
  ixEnabled: boolean;
  hearingTime: number;
  stageIx: InterjectionItem | null;
  meOffset: number;
  timeline: EditTimeline | null;
  flaggedOn: boolean;
  turnPhrases: Map<number, PhraseRange[]>;
  project: Project;
  seekEdit: (t: number) => void;
  dispatch: (a: Action) => void;
  setDrawer: (v: boolean) => void;
  activeTurnIndex: number;
  factMarks: Map<string, FcClaim[]>;
  playing: boolean;
  spoken: Record<string, number>;
  hostSpoken: number;
  activeSpeaker: string | null;
  chatSnapEpoch: number;
  /** Done marks of the notes, shared with the highlight menu. */
  noteMarks: ReturnType<typeof useNoteStatus>;
  onOpenBug: (id: string) => void;
};

/** Where a moment of the hearing plays in the episode. */
function episodeClock(timeline: EditTimeline | null, hearingSec: number): string {
  if (!timeline) return clock(hearingSec);
  const t = sourceToEdit(timeline, hearingSec);
  const src = editToSource(timeline.segments, t);
  return src.kind === 'hearing' && Math.abs(src.time - hearingSec) < 1 ? clock(t) : 'not in this cut';
}

function useSelectionGuard() {
  return useCallback((e: React.MouseEvent) => {
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);
}

function SpeakingWave() {
  return (
    <span className="speaking-wave" aria-hidden>
      <i />
      <i />
      <i />
    </span>
  );
}

const MsgToolbar = memo(function MsgToolbar({
  onPlay,
  onFact,
  onNote,
  onCopy,
}: {
  onPlay: () => void;
  onFact: () => void;
  onNote: () => void;
  onCopy: () => void;
}) {
  return (
    <div className="msg-toolbar" role="toolbar" aria-label="Message actions" onClick={(e) => e.stopPropagation()}>
      <button type="button" className="os-btn icon-only" title="Play from here" aria-label="Play from here" onClick={onPlay}>
        ▶
      </button>
      <button type="button" className="os-btn icon-only" title="Fact-check" onClick={onFact}>
        ✓
      </button>
      <button type="button" className="os-btn icon-only" title="Add note" onClick={onNote}>
        ＋
      </button>
      <button type="button" className="os-btn icon-only" title="Copy" onClick={onCopy}>
        ⧉
      </button>
    </div>
  );
});

const TurnMessage = memo(function TurnMessage({
  rowIndex,
  turn,
  posInGroup,
  groupLen,
  active,
  flaggedOn,
  phrases,
  words,
  hearingTime,
  seekEdit,
  timeline,
  bubbleRef,
  flash,
  claims,
  expanded,
  onToggleExpand,
  playing,
}: {
  rowIndex: number;
  turn: Turn;
  posInGroup: number;
  groupLen: number;
  active: boolean;
  flaggedOn: boolean;
  phrases: PhraseRange[];
  words?: WordTiming[];
  hearingTime: number;
  seekEdit: (t: number) => void;
  timeline: EditTimeline | null;
  bubbleRef?: React.Ref<HTMLDivElement>;
  flash?: boolean;
  claims?: FcClaim[];
  expanded: boolean;
  onToggleExpand: () => void;
  playing: boolean;
}) {
  const guardClick = useSelectionGuard();
  const seekH = (ht: number) => seekEdit(timeline ? sourceToEdit(timeline, ht) : ht);
  const sp = speakers[turn.speaker];
  const collapse = shouldCollapse(turn.text, active) && !expanded;
  const isHost = sp?.side === 'host';
  const tail =
    posInGroup === groupLen - 1 ? 'last' : posInGroup === 0 && groupLen === 1 ? 'solo' : posInGroup === 0 ? 'first' : 'mid';
  const [hover, setHover] = useState(false);

  const fireFc = () => {
    window.dispatchEvent(
      new CustomEvent('studio:factcheck', {
        detail: {text: turn.text.slice(0, 240), speaker: turn.speaker, page_line: turn.page_line},
      }),
    );
  };

  return (
    <MsgShell
      playing={playing && active}
      className="msg-wrap"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        className={`msg-bubble bubble ${isHost ? 'host-side' : 'peer-side'} ${tail} ${active ? 'current' : ''}${flash ? ' flash' : ''}`}
        style={{'--side': sp?.color} as React.CSSProperties}
        data-turn-index={rowIndex}
        title={`${clock(turn.start)} in the hearing · page ${turn.page_line}`}
        data-active={active ? 'true' : undefined}
        ref={bubbleRef as React.Ref<HTMLDivElement>}
        role="button"
        tabIndex={0}
        onClick={(e) => {
          guardClick(e);
          if (window.getSelection()?.toString()) return;
          seekH(turn.start);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') seekH(turn.start);
        }}
      >
        <p className={collapse ? `msg-body clamp-${COLLAPSE_LINES}` : 'msg-body'}>
          <BubbleText
            text={turn.text}
            words={words}
            time={hearingTime}
            flagged={phrases}
            flaggedOn={flaggedOn}
            lite={!active || !words?.length}
            onSeek={active && words?.length ? seekH : undefined}
            fcId={`turn-${rowIndex}`}
            fcSpeaker={turn.speaker}
            fcPage={turn.page_line}
            claims={claims}
          />
        </p>
        {collapse && (
          <button type="button" className="msg-more os-btn" onClick={(e) => (e.stopPropagation(), onToggleExpand())}>
            Show more
          </button>
        )}
      </div>
      <div className="msg-side">
        {hover && (
          <MsgToolbar
            onPlay={() => seekH(turn.start)}
            onFact={fireFc}
            onNote={() => seekEdit(timeline ? sourceToEdit(timeline, turn.start) : turn.start)}
            onCopy={() => void navigator.clipboard?.writeText(turn.text)}
          />
        )}
      </div>
    </MsgShell>
  );
});

function MsgShell({
  playing,
  className,
  children,
  onMouseEnter,
  onMouseLeave,
}: {
  playing?: boolean;
  className?: string;
  children: React.ReactNode;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  return (
    <div
      className={`${className ?? ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  );
}

const GroupBlock = memo(function GroupBlock({
  group,
  activeTurnIndex,
  stageIx,
  flaggedOn,
  turnPhrases,
  words,
  hearingTime,
  seekEdit,
  timeline,
  bubbleRef,
  flashTurn,
  factMarks,
  expanded,
  setExpanded,
  playing,
}: {
  group: ChatTurnGroup;
  activeTurnIndex: number;
  stageIx: InterjectionItem | null;
  flaggedOn: boolean;
  turnPhrases: Map<number, PhraseRange[]>;
  words: WordTiming[][] | null;
  hearingTime: number;
  seekEdit: (t: number) => void;
  timeline: EditTimeline | null;
  bubbleRef: React.MutableRefObject<HTMLDivElement | null>;
  flashTurn: number | null;
  factMarks: Map<string, FcClaim[]>;
  expanded: Set<number>;
  setExpanded: React.Dispatch<React.SetStateAction<Set<number>>>;
  playing: boolean;
}) {
  const sp = speakers[group.speaker];
  const activeInGroup = !stageIx && group.rows.some((r) => r.index === activeTurnIndex);
  const activeRow = group.rows.find((r) => r.index === activeTurnIndex);
  return (
    <article
      className="msg-group peer-row"
      style={{
        ['--side' as string]: sp?.color,
      }}
    >
      <header className="msg-group-head">
        <MsgAvatar sp={sp} speaker={group.speaker} live={Boolean(activeInGroup && activeRow)} />
        <div className="msg-group-title">
          <span className="msg-name">
            {sp?.display ?? group.speaker}
            {activeInGroup && activeRow && <SpeakingWave />}
          </span>
          <span className="msg-group-time show">
            {episodeClock(timeline, group.start)} · p. {group.pageLine}
          </span>
        </div>
      </header>
      <div className="msg-stack">
        {group.rows.map((row, pos) => (
          <TurnMessage
            key={`t-${row.index}`}
            rowIndex={row.index}
            turn={row.turn}
            posInGroup={pos}
            groupLen={group.rows.length}
            active={!stageIx && row.index === activeTurnIndex}
            flaggedOn={flaggedOn}
            phrases={turnPhrases.get(row.index) ?? []}
            words={words?.[row.index]}
            hearingTime={hearingTime}
            seekEdit={seekEdit}
            timeline={timeline}
            bubbleRef={row.index === activeTurnIndex ? bubbleRef : undefined}
            flash={flashTurn === row.index}
            claims={factMarks.get(`turn-${row.index}`)}
            expanded={expanded.has(row.index)}
            onToggleExpand={() => setExpanded((s) => new Set(s).add(row.index))}
            playing={playing}
          />
        ))}
      </div>
    </article>
  );
});

function MsgAvatar({sp, speaker, live}: {sp?: (typeof speakers)[string]; speaker: string; live: boolean}) {
  return (
    <span className={`msg-avatar${live ? ' live-ring' : ''}`} aria-hidden>
      {sp?.photo ? <img src={sp.photo} alt="" /> : (sp?.initials ?? speaker.slice(0, 2).toUpperCase())}
    </span>
  );
}

const IxBubble = memo(function IxBubble({
  onOpenBug,
  item,
  active,
  words,
  offset,
  seekEdit,
  timeline,
  bubbleRef,
  quote,
  showQuote,
  onQuoteClick,
  claims,
  playing,
}: {
  item: InterjectionItem;
  onOpenBug: (id: string) => void;
  active: boolean;
  words?: WordTiming[];
  offset: number;
  seekEdit: (t: number) => void;
  timeline: EditTimeline | null;
  bubbleRef?: React.Ref<HTMLDivElement>;
  quote: ReturnType<typeof replyQuotedTurn>;
  showQuote: boolean;
  onQuoteClick: (turnIndex: number) => void;
  claims?: FcClaim[];
  playing: boolean;
}) {
  const seg = timeline?.segments.find((s) => s.kind === 'me' && s.item.id === item.id);
  const seekIx = (clipT: number) => {
    if (seg && seg.kind === 'me') seekEdit(seg.start + clipT);
  };
  const host = speakers.emmanuel_theodore;
  const [hover, setHover] = useState(false);
  const line = useScreenLine(item.id, item.text, words, claims);
  return (
    <HostReplyStack active={active} showQuote={Boolean(quote && showQuote)}>
      {quote && showQuote && (
        <QuoteBridge>
          <button
            type="button"
            className="ix-reply-quote"
            style={{'--side': speakers[quote.turn.speaker]?.color} as React.CSSProperties}
            onClick={(e) => {
              e.stopPropagation();
              onQuoteClick(quote.turnIndex);
            }}
          >
            <span className="ix-reply-name">{speakers[quote.turn.speaker]?.display ?? quote.turn.speaker}</span>
            <span className="ix-reply-excerpt">{quote.excerpt}</span>
          </button>
        </QuoteBridge>
      )}
      <article
        className="msg-group host-row"
        data-ix-id={item.id}
      >
        <header className="msg-group-head">
          <MsgAvatar sp={host} speaker="emmanuel_theodore" live={active} />
          <div className="msg-group-title">
            <span className="msg-name">
              {host.display}
              {active && <SpeakingWave />}
            </span>
            <span className="msg-group-time show">{seg ? clock(seg.start) : 'not in this cut'} · interjection</span>
          </div>
        </header>
        <MsgShell className="msg-wrap" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <div
            ref={bubbleRef}
            className={`msg-bubble bubble host-side solo host-fill ${active ? 'current' : ''}`}
            data-active={active ? 'true' : undefined}
            style={{'--side': host.color} as React.CSSProperties}
            onClick={() => {
              if (!active && !window.getSelection()?.toString()) seekIx(0);
            }}
          >
            <p className="msg-body">
              <BubbleText
                stage
                text={line.text}
                words={line.words}
                time={active ? offset : -1}
                lite={!active || !words?.length}
                onSeek={words?.length ? seekIx : undefined}
                fcId={`ix-${item.id}`}
                fcSpeaker="emmanuel_theodore"
                fcPage={String(item.at)}
                claims={line.claims}
              />
            </p>
            <TranscriptBugChips id={item.id} onOpen={onOpenBug}/>
          </div>
          <div className="msg-side">
            {hover && (
              <MsgToolbar
                onPlay={() => seekIx(0)}
                onFact={() =>
                  window.dispatchEvent(
                    new CustomEvent('studio:factcheck', {
                      detail: {text: item.text.slice(0, 240), speaker: 'emmanuel_theodore', page_line: String(item.at)},
                    }),
                  )
                }
                onNote={() => seekIx(0)}
                onCopy={() => void navigator.clipboard?.writeText(line.text)}
              />
            )}
          </div>
        </MsgShell>
      </article>
    </HostReplyStack>
  );
});

function HostReplyStack({
  children,
  active,
  showQuote,
}: {
  children: React.ReactNode;
  active: boolean;
  showQuote: boolean;
}) {
  return (
    <div className={`host-reply-stack${showQuote ? ' has-quote' : ''}${active ? ' live' : ''}`}>{children}</div>
  );
}

function QuoteBridge({children}: {children: React.ReactNode}) {
  return <div className="ix-quote-bridge">{children}</div>;
}

export function TranscriptChat(props: Props) {
  const {focus} = useWindowManager();
  const openBug = useCallback((id: string) => {props.onOpenBug(id); focus('bugs');}, [props.onOpenBug, focus]);
  const {
    turns,
    words,
    ixItems,
    ixWords,
    ixEnabled,
    hearingTime,
    stageIx,
    meOffset,
    timeline,
    flaggedOn,
    turnPhrases,
    project,
    seekEdit,
    dispatch,
    setDrawer,
    activeTurnIndex,
    factMarks,
    playing,
    spoken,
    hostSpoken,
    activeSpeaker,
    chatSnapEpoch,
  } = props;

  const counts = useMemo(() => messageCounts(turns, ixItems, ixEnabled), [turns, ixItems, ixEnabled]);
  const blocks = useMemo(() => buildChatBlocks(turns, ixItems, ixEnabled), [turns, ixItems, ixEnabled]);
  const chatRows = useMemo(() => buildChatRows(turns, ixItems, ixEnabled), [turns, ixItems, ixEnabled]);
  const ixRowIndex = useMemo(() => {
    const m = new Map<string, number>();
    chatRows.forEach((r, i) => {
      if (r.kind === 'ix') m.set(r.item.id, i);
    });
    return m;
  }, [chatRows]);
  const turnEl = (i: number) => chatRef.current?.querySelector<HTMLElement>(`[data-turn-index="${i}"]`);
  const seekRef = useRef(seekEdit);
  seekRef.current = seekEdit;
  const stableSeek = useCallback((t: number) => seekRef.current(t), []);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLElement>(null);
  const lastHearingRef = useRef(hearingTime);
  const [flashTurn, setFlashTurn] = useState<number | null>(null);
  const [follow, setFollow] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const lastFollowIndex = useRef(activeTurnIndex);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const {status: noteStatus, setMark} = props.noteMarks;
  const [hideDone, setHideDone] = useState(() => localStorage.getItem('argument-studio:hide-done-notes') === '1');
  const [openAt, setOpenAt] = useState(0);
  const notesOpen = openCount(project.notes, noteStatus);
  const [searchAt, setSearchAt] = useState(0);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [filterSpeaker, setFilterSpeaker] = useState<string | null>(null);
  const [filterAt, setFilterAt] = useState(0);

  const hits = useMemo(() => searchTurnHits(turns, search), [turns, search]);

  const visibleBlocks = useMemo(() => {
    if (!filterSpeaker) return blocks;
    return blocks.filter((b) => {
      if (b.kind === 'divider') return false;
      if (b.kind === 'group') return b.speaker === filterSpeaker;
      if (b.kind === 'ix') return filterSpeaker === HOST_ID;
      return false;
    });
  }, [blocks, filterSpeaker]);

  const filterAnchors = useMemo(() => {
    if (!filterSpeaker) return [] as string[];
    const sel: string[] = [];
    for (const b of blocks) {
      if (b.kind === 'group' && b.speaker === filterSpeaker) {
        for (const row of b.rows) sel.push(`[data-turn-index="${row.index}"]`);
      }
      if (b.kind === 'ix' && filterSpeaker === HOST_ID) sel.push(`[data-ix-id="${b.row.item.id}"]`);
    }
    return sel;
  }, [blocks, filterSpeaker]);

  // Choosing one person keeps his place: it opens at their last message before the playhead.
  useLayoutEffect(() => {
    const chat = chatRef.current;
    if (!chat) return;
    if (!filterSpeaker) {
      const el = findActiveChatMessage(chat, activeTurnIndex, stageIx?.id);
      if (el) scrollMessageIntoChat(chat, el);
      return;
    }
    let at = 0;
    let n = 0;
    for (const b of blocks) {
      if (b.kind === 'group' && b.speaker === filterSpeaker) {
        for (const row of b.rows) {
          if (row.turn.start <= hearingTime) at = n;
          n += 1;
        }
      } else if (b.kind === 'ix' && filterSpeaker === HOST_ID) {
        if (b.row.item.at <= hearingTime) at = n;
        n += 1;
      }
    }
    if (filterSpeaker === HOST_ID && stageIx) at = Math.max(0, filterAnchors.indexOf(`[data-ix-id="${stageIx.id}"]`));
    setFilterAt(at);
    const el = chat.querySelector<HTMLElement>(filterAnchors[at] ?? '.msg-bubble');
    if (el) scrollMessageIntoChat(chat, el);
    // Only a new choice moves the chat.
  }, [filterSpeaker]);

  const scrollToActive = useCallback(
    (force = false) => {
      const chat = chatRef.current;
      if (!chat || (!force && selectingInChat(chat))) return;
      // With one person showing, the speaker may be hidden. Then the chat stays where it is.
      const el = findActiveChatMessage(chat, activeTurnIndex, stageIx?.id);
      if (el) scrollMessageIntoChat(chat, el);
      if (force) setFollow(true);
    },
    [activeTurnIndex, stageIx?.id],
  );

  // The counter follows the message that is playing.
  useEffect(() => {
    const now = filterAnchors.indexOf(stageIx ? `[data-ix-id="${stageIx.id}"]` : `[data-turn-index="${activeTurnIndex}"]`);
    if (now >= 0) setFilterAt(now);
  }, [filterAnchors, activeTurnIndex, stageIx?.id]);

  // A long message stays open after it plays, so nothing above the reader changes size.
  useEffect(() => {
    if (activeTurnIndex >= 0) setExpanded((s) => (s.has(activeTurnIndex) ? s : new Set(s).add(activeTurnIndex)));
  }, [activeTurnIndex]);

  const prevTurnRef = useRef(activeTurnIndex);
  const prevIxRef = useRef(stageIx?.id);

  useEffect(() => {
    if (!chatSnapEpoch) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => void scrollToActive(true));
    });
    return () => cancelAnimationFrame(id);
  }, [chatSnapEpoch, scrollToActive]);

  useEffect(() => {
    const jumped = Math.abs(hearingTime - lastHearingRef.current) > 1.75;
    lastHearingRef.current = hearingTime;
    const turnChanged = prevTurnRef.current !== activeTurnIndex || prevIxRef.current !== stageIx?.id;
    prevTurnRef.current = activeTurnIndex;
    prevIxRef.current = stageIx?.id;
    if (jumped || (follow && turnChanged)) void scrollToActive(jumped);
  }, [activeTurnIndex, stageIx?.id, hearingTime, follow, scrollToActive]);

  useEffect(() => {
    if (!playing || !follow) return;
    const id = window.setInterval(() => {
      const chat = chatRef.current;
      if (!chat || selectingInChat(chat)) return;
      const el = findActiveChatMessage(chat, activeTurnIndex, stageIx?.id);
      if (el && !activeFocusVisible(chat, el)) scrollMessageIntoChat(chat, el);
    }, 600);
    return () => window.clearInterval(id);
  }, [playing, follow, activeTurnIndex, stageIx?.id]);

  useEffect(() => {
    if (follow) {
      lastFollowIndex.current = activeTurnIndex;
      setNewCount(0);
      return;
    }
    if (activeTurnIndex > lastFollowIndex.current) {
      setNewCount((c) => c + (activeTurnIndex - lastFollowIndex.current));
      lastFollowIndex.current = activeTurnIndex;
    }
  }, [activeTurnIndex, follow]);

  useEffect(() => {
    if (flashTurn === null) return;
    const id = window.setTimeout(() => setFlashTurn(null), 1200);
    return () => window.clearTimeout(id);
  }, [flashTurn]);

  const onQuoteClick = useCallback((ti: number) => {
    setFlashTurn(ti);
    const el = turnEl(ti);
    if (el) centerInScroller(el);
  }, []);

  const detachFollow = useCallback(() => setFollow(false), []);

  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
      if (scrollKeys.includes(e.key)) detachFollow();
    };
    const onWheel = () => {
      detachFollow();
    };
    const onTouch = () => {
      detachFollow();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.offsetX > el.clientWidth - 22) detachFollow();
    };
    el.addEventListener('wheel', onWheel, {passive: true});
    el.addEventListener('touchmove', onTouch, {passive: true});
    el.addEventListener('keydown', onKey);
    el.addEventListener('pointerdown', onPointer);
    el.tabIndex = 0;
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchmove', onTouch);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('pointerdown', onPointer);
    };
  }, [detachFollow]);

  const stepFilter = (dir: number) => {
    if (!filterAnchors.length) return;
    const next = (filterAt + dir + filterAnchors.length) % filterAnchors.length;
    setFilterAt(next);
    const el = chatRef.current?.querySelector<HTMLElement>(filterAnchors[next]);
    if (el) centerInScroller(el);
  };

  const inlineNotes = useMemo(
    () => [
      ...project.notes
        .map((n) => ({id: n.id, time: n.time, label: n.text, note: n as Note | null, ns: noteState(n, noteStatus)}))
        .filter((n) => !(hideDone && n.ns.state !== 'open')),
      ...project.slides.map((s) => ({id: s.id, time: s.in, label: s.title, note: null, ns: null})),
    ],
    [project.notes, project.slides, noteStatus, hideDone],
  );

  const openNoteIds = useMemo(
    () => [...project.notes].sort((a, b) => a.time - b.time).filter((n) => noteState(n, noteStatus).state === 'open').map((n) => n.id),
    [project.notes, noteStatus],
  );
  const stepOpenNote = (dir: number) => {
    if (!openNoteIds.length) return;
    const next = (openAt + dir + openNoteIds.length) % openNoteIds.length;
    setOpenAt(next);
    const el = chatRef.current?.querySelector<HTMLElement>(`[data-note-id="${openNoteIds[next]}"]`);
    if (el) {
      detachFollow();
      void centerInScroller(el);
    }
  };
  const toggleHideDone = () => {
    setHideDone((h) => {
      localStorage.setItem('argument-studio:hide-done-notes', h ? '0' : '1');
      return !h;
    });
  };

  const jumpNow = () => {
    setFollow(true);
    setNewCount(0);
    void scrollToActive(true);
  };

  const stepSearch = (dir: number) => {
    if (!hits.length) return;
    const next = (searchAt + dir + hits.length) % hits.length;
    setSearchAt(next);
    const el = turnEl(hits[next]);
    if (el) centerInScroller(el);
  };

  return (
    <section className="transcript-panel group-chat-panel">
      <header className="gc-head" data-layout-panel="gc-head">
        <div className="gc-head-line">
          <h2>Khaya v. Cook County</h2>
          <span className="gc-member-count">{MEMBER_COUNT} members</span>
        </div>
        <div className="gc-head-line gc-head-status">
          <span className="gc-speaking">
            {speakingLabel(activeSpeaker)} is speaking…
            {activeSpeaker && <SpeakingWave />}
          </span>
          <button
            type="button"
            className={`os-btn icon-only gc-search-btn${searchOpen ? ' active' : ''}`}
            aria-expanded={searchOpen}
            aria-label="Search transcript"
            onClick={() => setSearchOpen((o) => !o)}
          >
            ⌕
          </button>
        </div>
        {project.notes.length > 0 && (
          <div className="gc-head-line gc-note-tracker" aria-label="Note tracker">
            <span className="gc-note-count">
              Notes: <b>{notesOpen}</b> open · {project.notes.length - notesOpen} done
            </span>
            <button type="button" className="os-btn icon-only" aria-label="Previous open note" onClick={() => stepOpenNote(-1)} disabled={!notesOpen}>
              ↑
            </button>
            <button type="button" className="os-btn icon-only" aria-label="Next open note" onClick={() => stepOpenNote(1)} disabled={!notesOpen}>
              ↓
            </button>
            <button type="button" className={`os-btn${hideDone ? ' active' : ''}`} aria-pressed={hideDone} onClick={toggleHideDone}>
              {hideDone ? 'Show done' : 'Hide done'}
            </button>
          </div>
        )}
        {searchOpen && (
          <div className="gc-search-drawer">
            <input
              type="search"
              aria-label="Search transcript"
              placeholder="Find in transcript…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSearchAt(0);
              }}
            />
            {hits.length > 0 && (
              <div className="gc-search-nav">
                <span>
                  {searchAt + 1}/{hits.length}
                </span>
                <button type="button" className="os-btn icon-only" onClick={() => stepSearch(-1)} aria-label="Previous">
                  ↑
                </button>
                <button type="button" className="os-btn icon-only" onClick={() => stepSearch(1)} aria-label="Next">
                  ↓
                </button>
              </div>
            )}
          </div>
        )}
      </header>
      <ChatRoster
        spoken={spoken}
        hostSpoken={hostSpoken}
        activeSpeaker={activeSpeaker}
        messageCounts={counts}
        filterSpeaker={filterSpeaker}
        onFilter={setFilterSpeaker}
      />
      {filterSpeaker && (
        <div className="gc-filter-bar" data-layout-panel="gc-filter">
          <span>
            Showing {speakers[filterSpeaker]?.display ?? filterSpeaker}
          </span>
          <button type="button" className="os-btn gc-filter-clear" onClick={() => setFilterSpeaker(null)}>
            Show all
          </button>
          {filterAnchors.length > 1 && (
            <FilterNav>
              <button type="button" className="os-btn icon-only" aria-label="Previous message" onClick={() => stepFilter(-1)}>
                ↑
              </button>
              <span>
                {filterAt + 1}/{filterAnchors.length}
              </span>
              <button type="button" className="os-btn icon-only" aria-label="Next message" onClick={() => stepFilter(1)}>
                ↓
              </button>
            </FilterNav>
          )}
        </div>
      )}
      <section className="chat imsg-thread" ref={chatRef}>
        {visibleBlocks.map((block) => {
          if (block.kind === 'divider') {
            return (
              <div key={block.id} className={`chat-divider divider-${block.variant}`}>
                <span>{block.variant === 'time' ? episodeClock(timeline, block.time) : block.label}</span>
              </div>
            );
          }
          if (block.kind === 'group') {
            return (
              <React.Fragment key={block.id}>
                <GroupBlock
                  group={block}
                  activeTurnIndex={activeTurnIndex}
                  stageIx={stageIx}
                  flaggedOn={flaggedOn}
                  turnPhrases={turnPhrases}
                  words={words}
                  hearingTime={block.rows.some((row) => row.index === activeTurnIndex) ? hearingTime : 0}
                  seekEdit={stableSeek}
                  timeline={timeline}
                  bubbleRef={bubbleRef}
                  flashTurn={flashTurn}
                  factMarks={factMarks}
                  expanded={expanded}
                  setExpanded={setExpanded}
                  playing={playing}
                />
                {block.rows.flatMap((row) =>
                  inlineNotes
                    .filter((n) => turnIndex(turns, n.time) === row.index)
                    .map((n) => (
                      <div
                        className={`inline-note pin-note${n.ns && n.ns.state !== 'open' ? ' is-done' : ''}${n.ns?.changed ? ' is-changed' : ''}`}
                        key={n.id}
                        data-note-id={n.note ? n.id : undefined}
                        title={n.ns?.mark ? `${n.ns.changed ? 'Changed after it was marked. ' : ''}${n.ns.mark.status === 'wontfix' ? 'Will not fix' : 'Done'}: ${n.ns.mark.by}` : undefined}
                      >
                        <span className="pin-glyph" aria-hidden>
                          ●
                        </span>
                        <button
                          type="button"
                          className="marker-label os-btn"
                          onClick={() => seekEdit(timeline ? sourceToEdit(timeline, n.time) : n.time)}
                        >
                          {episodeClock(timeline, n.time)} · {n.label}
                        </button>
                        {n.note && (
                          <>
                            <button
                              type="button"
                              className="os-btn note-done-btn"
                              aria-pressed={n.ns?.state !== 'open'}
                              onClick={() => {
                                const note = n.note!;
                                void setMark(note, n.ns?.state === 'open' ? {status: 'done', by: 'Marked done in the studio'} : null);
                              }}
                            >
                              {n.ns?.state === 'open' ? (n.ns.changed ? 'Changed · Done?' : 'Done') : 'Reopen'}
                            </button>
                            <button
                              type="button"
                              className="os-btn"
                              onClick={() => {
                                dispatch({type: 'promote', id: n.id, slideId: crypto.randomUUID()});
                                setDrawer(true);
                              }}
                            >
                              Promote
                            </button>
                            <button
                              type="button"
                              className="os-btn icon-only"
                              aria-label="Delete note"
                              onClick={() => dispatch({type: 'deleteNote', id: n.id})}
                            >
                              ×
                            </button>
                          </>
                        )}
                      </div>
                    )),
                )}
              </React.Fragment>
            );
          }
          const item = block.row.item;
          const rowIx = ixRowIndex.get(item.id) ?? 0;
          const quotes = replyQuotedTurn(turns, item.at);
          return (
            <IxBubble
              onOpenBug={openBug}
              key={`ix-${item.id}`}
              item={item}
              active={Boolean(stageIx && stageIx.id === item.id)}
              words={ixWords?.[item.id]}
              offset={stageIx?.id === item.id ? meOffset : 0}
              seekEdit={seekEdit}
              timeline={timeline}
              bubbleRef={stageIx?.id === item.id ? bubbleRef : undefined}
              quote={quotes}
              showQuote={shouldShowReplyQuote(chatRows, rowIx, turns)}
              onQuoteClick={onQuoteClick}
              claims={factMarks.get(`ix-${item.id}`)}
              playing={playing}
            />
          );
        })}
      </section>
      {!follow && newCount > 0 && (
        <button type="button" className="jump-now os-btn primary" onClick={jumpNow}>
          Jump to now · {newCount}
        </button>
      )}
    </section>
  );
}

function FilterNav({children}: {children: React.ReactNode}) {
  return <div className="gc-filter-nav">{children}</div>;
}
