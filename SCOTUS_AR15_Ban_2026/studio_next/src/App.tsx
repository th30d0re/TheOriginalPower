import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {FontToggle} from './FontToggle';
import {useScreenLine} from './screenText';
import {SoundToggle} from './stageSounds';
import {speakers} from './speakers';
import {clientHref,clientView,isClientMode} from './clientMode';
import {VoiceRing} from '../../stage-os/src/VoiceRing';
import bugSentences from '../public/data/bug_sentences.json';
import bugIndex from '../public/data/bugs.json';
import {BugIcon,LevelChip,type BugLevel} from './apps/BugChip';
import {clock,empty,payloadSummary,quoteLine,reducer,slideAt,turnAt,turnIndex,validProject,type Project,type Slide,type Turn,type Action} from './model';
import {Timeline} from './Timeline';
import {StageViewport} from './StageViewport';
import {StageVisual} from './StageVisual';
import {DictateBar} from './DictateBar';
import {FlaggedWordText} from './FlaggedWordText';
import {TranscriptChat} from './TranscriptChat';
import {parseFlagged, phraseRangesForText, type FlaggedPhrase} from './flaggedPhrases';
import {SESSION_LOCAL_KEY,canPersistSession,parseSessionFile,sessionTurnFields,type Session,resolveRestoreTime} from './session';
import {type WordTiming} from './words';
import {useEditPlayback} from './useEditPlayback';
import {DuPhraseToast} from './DuPhraseToast';
import {INTERJECTIONS_TOGGLE_KEY} from './useInterjections';
import {buildEdit, sourceToEdit} from './edit';
import {noteState} from './noteStatus';
import {useNoteStatus} from './useNoteStatus';
import {hearingInSupercut} from './appSeek';
import {useThrottledHearing} from './useThrottledHearing';
import {SpeakingTimeApp} from './apps/SpeakingTime';
import {LeaningsApp} from './apps/Leanings';
import {MapsApp} from './apps/Maps';
import {CrimeWavesApp} from './apps/CrimeWaves';
import {BugsApp, type BugsView} from './apps/Bugs';
import type {Turn as AppTurn} from './apps/types';
import {secondsSpoken} from './interjections';
import {StageFsBar, useFsControlBar, useStageFullscreen, isTypingTarget} from './StageFullscreen';
import {FactCheckLayer,type NotePick} from './FactCheckLayer';
import {FactMarkHover} from './FactMarkHover';
import {FactCheck, type Selection as FcSelection} from './FactCheck';
import {useFactMarks} from './useFactMarks';
import {type FcClaim} from './fcClaims';
import {WindowManager} from './WindowManager';
import {AppWindow} from './AppWindow';
import {resolveStageTakeover} from './stageApps';

const accents={holding:'#e8c99b',theorem:'#e0a33c',history:'#e08a3c',data:'#4fc3e8',commentary:'#f1e6d2'};

function Rich({text,theorem=false}:{text:string;theorem?:boolean}){return <>{text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|[∀¬↔∨∧→⊢⊥∴⇒])/g).map((s,i)=>s.startsWith('**')?<strong key={i}>{s.slice(2,-2)}</strong>:s.startsWith('*')?<em key={i}>{s.slice(1,-1)}</em>:s.startsWith('`')?<code key={i}>{s.slice(1,-1)}</code>:theorem&&/^[∀¬↔∨∧→⊢⊥∴⇒]$/.test(s)?<mark key={i}>{s}</mark>:s)}</>;}

export function App(){
 const [turns,setTurns]=useState<Turn[]>([]),[peaks,setPeaks]=useState<number[]>([]),[words,setWords]=useState<WordTiming[][]|null>(null),[ixWords,setIxWords]=useState<Record<string,WordTiming[]>|null>(null),[ixPeaks,setIxPeaks]=useState<Record<string,number[]>|null>(null),[project,setProject]=useState<Project>(empty),[ready,setReady]=useState(false),[status,setStatus]=useState('Loading'),[error,setError]=useState(''),[duration,setDuration]=useState(8198.5),[drawer,setDrawer]=useState(false),[composer,setComposer]=useState<number|null>(null),[draft,setDraft]=useState(''),[toast,setToast]=useState(''),[fcOpen,setFcOpen]=useState(false),[fcSel,setFcSel]=useState<FcSelection|null>(null);
 const [ixEnabled,setIxEnabled]=useState(()=>{try{return localStorage.getItem(INTERJECTIONS_TOGGLE_KEY)!=='0';}catch{return true;}});
 const [flaggedOn,setFlaggedOn]=useState(true);
 const [chatSnapEpoch,setChatSnapEpoch]=useState(0);
 const [speakingOpen,setSpeakingOpen]=useState(false);
 const [leaningsOpen,setLeaningsOpen]=useState(false);
 const [mapsOpen,setMapsOpen]=useState(false);
 const [crimeOpen,setCrimeOpen]=useState(false);
 const [bugsOpen,setBugsOpen]=useState(false);
 const [bugRequest,setBugRequest]=useState<{id:string;request:number}|null>(null);
 const openChatBug=useCallback((id:string)=>{setBugRequest(previous=>({id,request:(previous?.request??0)+1}));setBugsOpen(true);},[]);
 const [noteLine,setNoteLine]=useState({who:'',text:'',at:0});
 const pendingAppSeek=useRef<number|null>(null);
 const [flagged,setFlagged]=useState<FlaggedPhrase[]>([]);
 const pendingRestore=useRef<{h:number;mode?:Session['mode'];ix?:Session['ix']}|null>(null);
 const [restoreTick,setRestoreTick]=useState(0);
 const pb=useEditPlayback(ixEnabled,duration);
 const stageFs=useStageFullscreen();
 const [visualReady,setVisualReady]=useState(false);const onVisualReady=useCallback(()=>setVisualReady(true),[]);
 const fsBarVisible=useFsControlBar(pb.playing,stageFs.open);
 const hearingTime=pb.hearingNow();
 const appHearingTime=useThrottledHearing(hearingTime);
 const revision=useRef(0),savedRevision=useRef(0),saveQueue=useRef(Promise.resolve()),projectRef=useRef(project),lastHearing=useRef(0),held=useRef<string|null>(null),turnsRef=useRef<Turn[]>([]),restoredRef=useRef(false),restoreDone=useRef(false),lastUrlSync=useRef(0),tabId=useRef(crypto.randomUUID()),interactedAt=useRef(new Date(0).toISOString()),interacted=useRef(false);
 const markInteracted=useCallback(()=>{interacted.current=true;interactedAt.current=new Date().toISOString();},[]);
 const client=useMemo(()=>isClientMode(location.search),[]);
 const view=useMemo(()=>client?clientView(project):project,[client,project]);
 const viewDispatch=useCallback((a:Action)=>{if(!client)dispatch(a);},[client]);
 const index=turnIndex(turns,hearingTime),turn=turnAt(turns,hearingTime),slide=slideAt(view.slides,hearingTime);

 useEffect(()=>{turnsRef.current=turns;},[turns]);
 const buildSession=useCallback(():Session=>{
  const t=pb.hearingNow();
  const fields=sessionTurnFields(turnsRef.current,t);
  return {version:1,t,playing:pb.playing,...fields,tab_id:tabId.current,interacted_at:interactedAt.current,updated:new Date().toISOString(),mode:pb.mode,ix:pb.sessionIx()};
 },[pb]);

 const pushSession=useCallback(async(session:Session,beacon=false)=>{
  if(!canPersistSession(interacted.current,restoreDone.current))return;
  const body=JSON.stringify(session);
  try{
   if(beacon&&typeof navigator.sendBeacon==='function'){
    navigator.sendBeacon('/api/session',new Blob([body],{type:'application/json'}));
   }else{
    const r=await fetch('/api/session',{method:'PUT',headers:{'Content-Type':'application/json'},body});
    if(!r.ok&&r.status!==409)throw Error('session save failed');
   }
   try{localStorage.setItem(SESSION_LOCAL_KEY,JSON.stringify({t:session.t}));}catch{}
  }catch{
   try{localStorage.setItem(SESSION_LOCAL_KEY,JSON.stringify({t:session.t}));}catch{}
  }
 },[]);

 const persistSessionNow=useCallback(()=>{void pushSession(buildSession());},[buildSession,pushSession]);

 const syncUrl=useCallback((t:number)=>{
  const sec=Math.floor(t);
  const now=Date.now();
  if(now-lastUrlSync.current<2000)return;
  lastUrlSync.current=now;
  const url=new URL(location.href);
  if(url.searchParams.get('t')===String(sec))return;
  url.searchParams.set('t',String(sec));
  history.replaceState(null,'',url.pathname+url.search+url.hash);
 },[]);

 useEffect(()=>{Promise.all([fetch('/data/turns.json').then(r=>{if(!r.ok)throw Error('Run prepare.py to generate turns');return r.json();}),fetch('/data/peaks.json').then(r=>{if(!r.ok)throw Error('Run prepare.py to generate peaks');return r.json();}),fetch('/data/words.json').then(r=>(r.ok?r.json():null)).catch(()=>null),fetch('/data/flagged_phrases.json').then(r=>r.json()),fetch('/interjections/words.json').then(r=>(r.ok?r.json():null)).catch(()=>null),fetch('/interjections/peaks.json').then(r=>(r.ok?r.json():null)).catch(()=>null)]).then(([t,p,w,fp,iw,ip])=>{setTurns(t);setPeaks(p);setWords(w);setFlagged(parseFlagged(fp)?.phrases??[]);setIxWords(iw);setIxPeaks(ip);}).catch(e=>setError(String(e)));
 (async()=>{try{const r=await fetch('/api/project');if(!r.ok)throw Error('Project API unavailable');const p=await r.json();if(!validProject(p))throw Error('Invalid project');setProject(p);projectRef.current=p;setStatus('Saved');}catch{try{const cached=JSON.parse(localStorage.getItem('argument-studio')??'null');if(!validProject(cached))throw Error();setProject(cached);projectRef.current=cached;setStatus('Offline · local copy');}catch{setError('Project unavailable. Start the Vite server or restore a local backup.');return;}}setReady(true);})();},[]);

 function dispatch(a:Action){revision.current++;setStatus('Unsaved');setProject(p=>{const next=reducer(p,a);projectRef.current=next;return next;});}
 function persist(){const p=projectRef.current,rev=revision.current;const task=saveQueue.current.then(async()=>{try{const r=await fetch('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});if(!r.ok)throw Error('Save failed');savedRevision.current=rev;if(revision.current===rev)setStatus('Saved');try{localStorage.removeItem('argument-studio');}catch{}}catch(e){try{localStorage.setItem('argument-studio',JSON.stringify(p));setStatus('Offline · saved locally');}catch{setStatus('Save failed');}throw e;}});saveQueue.current=task.catch(()=>{});return task;}
 useEffect(()=>{if(!ready||revision.current===savedRevision.current)return;const timer=setTimeout(()=>{persist().catch(()=>{});},500);return()=>clearTimeout(timer);},[project,ready]);
 useEffect(()=>{const handler=(e:BeforeUnloadEvent)=>{if(revision.current!==savedRevision.current){try{localStorage.setItem('argument-studio',JSON.stringify(projectRef.current));}catch{}e.preventDefault();}pushSession(buildSession(),true);};window.addEventListener('pagehide',handler);return()=>window.removeEventListener('pagehide',handler);},[buildSession,pushSession]);

 async function captureRestore(dur:number){
  if(restoredRef.current)return;
  const urlT=new URLSearchParams(location.search).get('t');
  let sessionOk=false;
  let sessionT:number|undefined;
  let sessionMode:Session['mode'];
  let sessionIx:Session['ix'];
  if(urlT===null||urlT===''){
   try{const r=await fetch('/api/session');if(r.ok){const s=parseSessionFile(await r.json());sessionOk=true;sessionT=s.t;sessionMode=s.mode;sessionIx=s.ix;}}catch{}
  }
  let localT:number|undefined;
  try{const raw=JSON.parse(localStorage.getItem(SESSION_LOCAL_KEY)??'null');if(raw&&typeof raw.t==='number')localT=raw.t;}catch{}
  const initialH=Math.min(dur,resolveRestoreTime(urlT,{ok:sessionOk,t:sessionT},localT));
  pendingRestore.current={h:initialH,mode:sessionMode,ix:sessionIx};
  restoredRef.current=true;
  setRestoreTick((n)=>n+1);
 }

 useEffect(()=>{
  if(!pb.manifest||!pendingRestore.current||restoreDone.current)return;
  const p=pendingRestore.current;
  pendingRestore.current=null;
  pb.applySessionRestore(p.h,p.mode,p.ix??undefined);
  restoreDone.current=true;
  if(p.h>0){syncUrl(p.h);setToast(`Resumed at ${clock(p.h)}`);window.setTimeout(()=>setToast(''),3000);}
 },[pb.manifest,restoreTick,pb.applySessionRestore,syncUrl]);

 function seekEdit(t:number){markInteracted();pb.seekEdit(t);held.current=null;persistSessionNow();syncUrl(pb.hearingNow());setChatSnapEpoch(n=>n+1);}
 const seekHearingFromApp=useCallback((hearingSec:number)=>{
  markInteracted();
  const tl=pb.timeline;
  if(tl?.mode==='supercut'&&!hearingInSupercut(tl,hearingSec)){
   pb.setMode('full');
   setToast('Switched to Full hearing for that moment.');
   window.setTimeout(()=>setToast(''),3200);
   pendingAppSeek.current=hearingSec;
   return;
  }
  seekEdit(tl?sourceToEdit(tl,hearingSec):hearingSec);
 },[pb,markInteracted,seekEdit]);
 useEffect(()=>{
  const h=pendingAppSeek.current;
  if(h===null||!pb.timeline||pb.mode!=='full')return;
  pendingAppSeek.current=null;
  seekEdit(sourceToEdit(pb.timeline,h));
 },[pb.mode,pb.timeline,seekEdit]);
 const appTurns=useMemo(():AppTurn[]=>turns.map(t=>({speaker:t.speaker,start:t.start,end:t.end,page_line:t.page_line,text:t.text})),[turns]);
 function toggle(){markInteracted();pb.toggle();}
 function note(){markInteracted();pb.playingRef.current=false;pb.seekEdit(pb.editTime);const line=stageIx?.text??turn?.text??'';setNoteLine({who:stageIx?'You':speakers[turn?.speaker??'']?.display??'',text:line.split(/\s+/).slice(0,14).join(' ')+'…',at:pb.editTime});setComposer(pb.hearingNow());setDraft('');}

 useEffect(()=>{let frame=0;const tick=()=>{const h=pb.hearing.current;if(h&&!pb.stageItem&&!h.paused){const now=h.currentTime;const played=now-lastHearing.current<1.5;const crossed=!played?undefined:[...projectRef.current.slides].sort((a,b)=>a.in-b.in).find(s=>s.mode==='pause-tape'&&s.id!==held.current&&s.in>=lastHearing.current&&s.in<=now);if(crossed){pb.seekEdit(pb.editTime);h.currentTime=crossed.in;held.current=crossed.id;markInteracted();persistSessionNow();}syncUrl(now);lastHearing.current=now;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[pb,persistSessionNow,syncUrl,markInteracted]);

 useEffect(()=>{if(!pb.playing)return;const id=window.setInterval(()=>{persistSessionNow();syncUrl(pb.hearingNow());},2000);return()=>clearInterval(id);},[pb.playing,persistSessionNow,syncUrl,pb]);

 useEffect(()=>{
  const onVis=()=>{if(document.visibilityState==='hidden')pushSession(buildSession(),true);};
  document.addEventListener('visibilitychange',onVis);
  return()=>document.removeEventListener('visibilitychange',onVis);
 },[buildSession,pushSession]);

 const turnPhrases=useMemo(()=>{const m=new Map<number,import('./flaggedPhrases').PhraseRange[]>();if(!flaggedOn)return m;turns.forEach((t,i)=>m.set(i,phraseRangesForText(t.text,flagged)));return m;},[turns,flagged,flaggedOn]);
 const fcItems=useMemo(()=>{const items: {id:string;text:string}[]=[];turns.forEach((t,i)=>items.push({id:`turn-${i}`,text:t.text}));if(ixEnabled)(pb.manifest?.items??[]).filter(it=>typeof it.duration==='number'&&it.duration>0).forEach(it=>items.push({id:`ix-${it.id}`,text:it.text}));return items;},[turns,pb.manifest,ixEnabled]);
 const fact=useFactMarks(fcItems);
 const supercutDuration=useMemo(()=>{if(!pb.manifest)return null;return buildEdit(pb.manifest.items,duration,'supercut',{includeMe:ixEnabled}).duration;},[pb.manifest,duration,ixEnabled]);
 const claimFor=(id:string):FcClaim[]|undefined=>fact.marks.get(id);
 // The exact sentences that raise a bug (bug_sentences.json, checked by scripts/check_bug_sentences.py).
 const turnSentences=turn?bugSentences.filter(x=>x.turn===index):[];
 const stageBugs=[...new Set(turnSentences.flatMap(x=>x.bugs))].map(id=>bugIndex.bugs.find(b=>b.id===id)).filter((b):b is (typeof bugIndex.bugs)[number]=>!!b);
 const levelOf=(ids:string[])=>ids.map(id=>bugIndex.bugs.find(b=>b.id===id)?.level).sort()[0]??'P2';
 const stageMarks=turnSentences.map(x=>({start:x.start,end:x.end,className:`bug-mark bug-mark-${levelOf(x.bugs)}`,title:x.bugs.map(id=>bugIndex.bugs.find(b=>b.id===id)?.short).join(' · ')}));
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(isTypingTarget(e.target)||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='f'||e.key==='F'){if(!isTypingTarget(e.target)){e.preventDefault();stageFs.open?stageFs.exit():stageFs.enter();}return;}if(e.key==='Escape'&&stageFs.open){e.preventDefault();stageFs.exit();return;}if((e.target as HTMLElement).closest('button,[contenteditable]'))return;if(e.code==='Space'){e.preventDefault();toggle();}else if(e.key==='Home'){e.preventDefault();seekEdit(0);}else if(e.key.toLowerCase()==='n'&&!client){e.preventDefault();note();}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;if(e.shiftKey){const i=Math.max(0,Math.min(turns.length-1,index+d));seekEdit(pb.timeline?sourceToEdit(pb.timeline,turns[i]?.start??hearingTime):pb.editTime+d*5);}else seekEdit(pb.editTime+d*5);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[pb,index,turns,hearingTime,toggle,stageFs,note]);
 useEffect(()=>{try{localStorage.setItem(INTERJECTIONS_TOGGLE_KEY,ixEnabled?'1':'0');}catch{}},[ixEnabled]);
 const stageIx=pb.stageItem;
 const noteMarks=useNoteStatus();
 const toEdit=(t:number)=>pb.timeline?sourceToEdit(pb.timeline,t):t;
 /** The line a highlight stands in: who says it, when it plays, and its hearing time. */
 const lineOf=(pick:NotePick)=>{
  const ix=pb.manifest?.items.find(x=>`ix-${x.id}`===pick.lineId),t=ix?undefined:turns[Number(pick.lineId.replace(/^turn-/,''))];
  const seg=ix&&pb.timeline?.segments.find(s=>s.kind==='me'&&s.item.id===ix.id);
  const time=ix?.at??t?.start??pb.hearingNow();
  return {time,at:seg?seg.start:toEdit(time),who:ix?'You':speakers[t?.speaker??pick.speaker]?.display??pick.speaker,line:ix?.text??t?.text??pick.context??''};
 };
 const quoteOf=(pick:NotePick)=>{const l=lineOf(pick);return quoteLine({text:pick.text,who:l.who,at:clock(l.at)});};
 function noteFromPick(pick:NotePick){const l=lineOf(pick);if(pb.playing)pb.toggle();setNoteLine({who:l.who,text:l.line.split(/\s+/).slice(0,14).join(' ')+'…',at:l.at});setDraft(quoteOf(pick)+'\n\n');setComposer(l.time);}
 function addToNote(pick:NotePick,id:string){dispatch({type:'append',id,text:quoteOf(pick)});setToast('Added to the note');window.setTimeout(()=>setToast(''),3000);}
 const openNotes=[...project.notes].filter(n=>noteState(n,noteMarks.status).state==='open').sort((a,b)=>Math.abs(a.time-hearingTime)-Math.abs(b.time-hearingTime)).map(n=>({note:n,clock:clock(toEdit(n.time))}));
 const ixItems=pb.manifest?.items,spokenLine=useCallback((id:string)=>ixItems?.find(x=>x.id===id)?.text,[ixItems]);
 const stageLine=useScreenLine(stageIx?.id,stageIx?.text??'',stageIx?ixWords?.[stageIx.id]:undefined,stageIx?claimFor(`ix-${stageIx.id}`):undefined);
 const meSeg=stageIx&&pb.timeline?pb.timeline.segments.find(s=>s.kind==='me'&&s.item.id===stageIx.id):undefined;
 const meOffset=meSeg&&meSeg.kind==='me'?pb.editTime-meSeg.start:0;
 const stageTakeover=useMemo(()=>resolveStageTakeover(stageIx?.text,meOffset,stageIx?ixWords?.[stageIx.id]:undefined),[stageIx?.text,stageIx?.id,meOffset,ixWords]);
 const hostSpoken=ixEnabled?secondsSpoken(pb.manifest?.items??[],pb.hearingNow(),stageIx?.id)+meOffset:0;
 const spoken:Record<string,number>={};const spokenTo=pb.hearingNow();for(const t of turns){if(t.start>spokenTo)break;spoken[t.speaker]=(spoken[t.speaker]??0)+Math.max(0,Math.min(spokenTo,t.end)-t.start);}
 async function exportProject(){try{await persist();const r=await fetch('/api/export',{method:'POST'});if(!r.ok)throw Error('Export failed');setStatus('Exported · exports/');}catch(e){setError(String(e));}}
 return <WindowManager onRequestClose={(id)=>{if(id==='factcheck')setFcOpen(false);if(id==='drawer')setDrawer(false);if(id==='composer')setComposer(null);if(id==='speaking-time')setSpeakingOpen(false);if(id==='leanings')setLeaningsOpen(false);if(id==='maps')setMapsOpen(false);if(id==='crime')setCrimeOpen(false);if(id==='bugs')setBugsOpen(false);}}><div className={`app-root${stageFs.open?' stage-fs':''}`}><DuPhraseToast hearingTime={hearingTime} playing={pb.playing && !stageIx} /><audio data-testid="audio-hearing" ref={pb.hearing} src="/audio/25-238.mp3" preload="auto" onLoadedMetadata={()=>{const dur=pb.hearing.current!.duration;setDuration(dur);void captureRestore(dur);}} onPause={()=>persistSessionNow()}/><audio data-testid="audio-me" ref={pb.me} preload="auto"/>
 <header className="ui-chrome glass-chrome"><div className="brand"><span className="brand-icon">&lt;/&gt;</span><div className="brand-org"><span>Eocon Defense</span><i aria-hidden>·</i><span>OpenSourceRepublic</span></div><div className="brand-title"><h1>CODE REVIEW: Khaya v. Cook County</h1><small>No. 25-238 · Oral argument, December 2, 2026</small></div></div><div className="header-actions">{!client&&<span className="save" role="status">● {status}</span>}<FontToggle/><SoundToggle/><label className="sq-toggle"><input type="checkbox" checked={flaggedOn} onChange={e=>setFlaggedOn(e.target.checked)} aria-label="Flagged phrases"/><span className="sq-toggle-ui" aria-hidden/><span>Flagged phrases</span></label><label className="sq-toggle"><input type="checkbox" checked={ixEnabled} disabled={pb.mode==='supercut'} onChange={e=>setIxEnabled(e.target.checked)} aria-label="My interjections"/><span className="sq-toggle-ui" aria-hidden/><span>My interjections</span></label>{!client&&<><a className="os-btn" href={clientHref(location.href)} target="_blank" rel="noreferrer" title="Open the view without notes or editing controls">Client view ↗</a><button className="os-btn" onClick={()=>setDrawer(!drawer)}>Slides <b>{project.slides.length}</b></button><button className="os-btn primary" disabled={!ready} onClick={exportProject}>Export draft ↗</button></>}</div></header>
 {error&&<div className="error" role="alert">{error}<button onClick={()=>setError('')}>Dismiss</button></div>}
 {toast&&<div className="toast" role="status">{toast}</div>}
 <main data-layout-panel="desktop"><section className="stage-column stage-fs-target" data-layout-panel="stage"><div className="section-label"><span>01 / STAGE</span><span>{stageIx?'MY INTERJECTION':slide?'INTERJECTION':'LIVE TRANSCRIPT'} · 16:9</span><button type="button" className="os-btn stage-fs-btn" title="Full screen (F)" onClick={()=>(stageFs.open?stageFs.exit():stageFs.enter())}>{stageFs.open?'⨉':'⛶'}</button></div><StageViewport kind={slide?.kind??'speaking'} accent={stageIx?'#f1e6d2':slide?accents[slide.kind]:speakers[turn?.speaker??'']?.color??'#e8c99b'} visual={<>
 <StageVisual item={stageIx??null} time={meOffset} playing={pb.playing} words={stageIx?ixWords?.[stageIx.id]:undefined} levels={stageIx?ixPeaks?.[stageIx.id]:undefined} ready={visualReady} onReady={onVisualReady}/>
 {stageTakeover&&<div className="stage-visual stage-app-takeover" data-stage-app={stageTakeover.app} data-stage-view={stageTakeover.view??''}>
  {stageTakeover.app==='bugs'&&<BugsApp presentation initialView={(stageTakeover.view as BugsView)??'timeline'} turns={appTurns} currentTime={appHearingTime} onSeek={seekHearingFromApp}/>}
  {stageTakeover.app==='crime'&&<CrimeWavesApp presentation initialView={stageTakeover.view??'fits'}/>}
  {stageTakeover.app==='leanings'&&<LeaningsApp presentation highlightJustices={stageTakeover.highlightJustices} turns={appTurns} currentTime={appHearingTime} onSeek={seekHearingFromApp}/>}
  {stageTakeover.app==='speaking-time'&&<SpeakingTimeApp presentation turns={appTurns} currentTime={appHearingTime} onSeek={seekHearingFromApp}/>}
 </div>}
 </>}>{stageTakeover||(stageIx&&visualReady)?null:stageIx?<article className="now"><div className="eyebrow">MY INTERJECTION</div><h2>Emmanuel Theodore</h2><p className="quote">{stageIx?<FlaggedWordText stage text={stageLine.text} words={stageLine.words} time={meOffset} fcId={`ix-${stageIx.id}`} fcSpeaker="emmanuel_theodore" fcPage={String(stageIx.at)} claims={stageLine.claims} onSeek={(t)=>{const seg=pb.timeline?.segments.find(s=>s.kind==='me'&&s.item.id===stageIx.id);if(seg&&seg.kind==='me')seekEdit(seg.start+t);}}/>:null}</p><footer>SCRIPT VOICE · {clock(stageIx.at)}</footer></article>:slide?<article className="slide"><div className="eyebrow">{slide.kind} / {slide.refs.join(' · ')||'ARGUMENT NOTE'}</div><h2>{slide.title}</h2>{slide.payload!==undefined&&slide.payload!==null?<div className="payload-panel"><strong>Payload · {slide.kind}</strong><span>{slide.title}</span><p>{payloadSummary(slide.payload)}</p><p className="payload-hint">Future: @studio-kit/renderPayload</p></div>:<div className="slide-body"><Rich text={slide.body} theorem={slide.kind==='theorem'}/></div>}<footer>{slide.cite}</footer><div className="slide-mode">{slide.mode} · {clock(slide.in)} — {clock(slide.out)}</div></article>:<article className="now"><div className="now-head"><div className="now-name"><div className="eyebrow">NOW SPEAKING</div><h2>{turn?speakers[turn.speaker]?.display:'Court audio'}</h2>{stageBugs.length>0&&<div className="stage-bug-chips" aria-label="Bugs this passage raises">{stageBugs.slice(0,3).map(b=><button key={b.id} type="button" className={`stage-bug level-${b.level}`} onClick={()=>openChatBug(b.id)} title={b.title}><BugIcon icon={b.icon}/><span>{b.short}</span><LevelChip level={b.level as BugLevel}/></button>)}</div>}</div>{turn&&speakers[turn.speaker]&&<div className="now-ring" aria-hidden><VoiceRing ms={hearingTime*1000} levels={peaks} bucketMs={50} size={190} paused={!pb.playing} portraitSrc={speakers[turn.speaker].photo} initials={speakers[turn.speaker].initials}/></div>}</div><p className={'quote '+((turn?.text.length??0)>1100?'long':'')}>{turn?<FlaggedWordText stage text={turn.text} words={words?.[index]} time={hearingTime} flagged={turnPhrases.get(index)} flaggedOn={flaggedOn} marks={stageMarks} fcId={`turn-${index}`} fcSpeaker={turn.speaker} fcPage={turn.page_line} claims={claimFor(`turn-${index}`)} onSeek={(t)=>seekEdit(pb.timeline?sourceToEdit(pb.timeline,t):t)}/>:'Transcript resumes at the next aligned turn.'}</p><footer>{turn?`OFFICIAL TRANSCRIPT / p. ${turn.page_line}`:'BETWEEN ALIGNED TURNS'}</footer></article>}</StageViewport><div className="stage-bottom"><span>OPEN SOURCE REPUBLIC</span><span>{slide?'INTERJECTION ON STAGE':`${index+1} / ${turns.length} TURNS`} <i>●</i></span></div></section>
 <aside className="right ui-chrome group-chat-column" data-layout-panel="group-chat"><TranscriptChat noteMarks={noteMarks} onOpenBug={openChatBug} turns={turns} words={words} ixItems={pb.manifest?.items??[]} ixWords={ixWords} ixEnabled={ixEnabled} hearingTime={hearingTime} stageIx={stageIx} meOffset={meOffset} timeline={pb.timeline} flaggedOn={flaggedOn} turnPhrases={turnPhrases} factMarks={fact.marks} project={view} seekEdit={seekEdit} dispatch={viewDispatch} setDrawer={setDrawer} activeTurnIndex={index} playing={pb.playing} spoken={spoken} hostSpoken={hostSpoken} activeSpeaker={stageIx?'emmanuel_theodore':turn?.speaker??null} chatSnapEpoch={chatSnapEpoch}/></aside></main>
 <div className="ui-chrome" data-layout-panel="timeline"><Timeline turns={turns} peaks={peaks} ixPeaks={ixPeaks??undefined} project={view} editTime={pb.editTime} timeline={pb.timeline} hearingDuration={duration} seek={seekEdit}/> <div className="transport glass-transport"><div className="transport-dock">
 <button type="button" className="os-btn dock-launch" data-launcher="speaking-time" onClick={()=>setSpeakingOpen(true)}><span className="dock-launch-icon speaking-icon" aria-hidden="true"><i /><i /><i /><i /></span>Speaking time</button>
 <button type="button" className="os-btn dock-launch" data-launcher="leanings" onClick={()=>setLeaningsOpen(true)}><span className="dock-launch-icon leaning-icon" aria-hidden="true"><i /><i /><i /></span>Leanings</button>
 <button type="button" className="os-btn dock-launch" data-launcher="maps" onClick={()=>setMapsOpen(true)}><span className="dock-launch-icon maps-icon" aria-hidden="true"><i /><i /><i /><i /></span>Maps</button>
 <button type="button" className="os-btn dock-launch" data-launcher="crime" onClick={()=>setCrimeOpen(true)}><span className="dock-launch-icon" aria-hidden="true"><svg viewBox="0 0 24 20" width="24" height="20"><path d="M1 17L7 5l4 8 5-11 7 14" fill="none" stroke="#e05566" strokeWidth="2.5" strokeLinejoin="round"/></svg></span>Crime waves</button>
 <button type="button" className="os-btn dock-launch" data-launcher="bugs" onClick={()=>setBugsOpen(true)}><span className="dock-launch-icon" aria-hidden="true"><svg viewBox="0 0 24 20" width="24" height="20"><circle cx="6" cy="11" r="4" fill="#e05252"/><circle cx="15" cy="5" r="3" fill="#e0a33c"/><circle cx="18" cy="14" r="2.5" fill="#4fc3e8"/></svg></span>Bugs</button>
 </div><div className="mode-switch glass-mode"><button type="button" className={`os-btn ${pb.mode==='full'?'active':''}`} onClick={()=>pb.setMode('full')}>Full hearing <small>{clock(pb.manifest&&pb.timeline?buildEdit(pb.manifest.items,duration,'full',{includeMe:ixEnabled}).duration:duration)}</small></button><button type="button" className={`os-btn ${pb.mode==='supercut'?'active':''}`} onClick={()=>pb.setMode('supercut')}>Supercut <small>{supercutDuration!=null?clock(supercutDuration):'…'}</small></button></div><button type="button" className="os-btn" title="Back to the start (Home)" onClick={()=>seekEdit(0)}>⏮ Start</button><button className="os-btn play" title={client?'SPACE play · ← → 5 s · SHIFT turn · F stage':'SPACE play · ← → 5 s edit · SHIFT turn · N note · F stage'} onClick={toggle}>{pb.playing?'Ⅱ Pause':'▶ Play'}</button>{pb.stageItem&&<button type="button" className="os-btn" onClick={()=>pb.skip()}>Skip</button>}<button className="os-btn" onClick={()=>seekEdit(pb.editTime-5)}>−5s</button><button className="os-btn" onClick={()=>seekEdit(pb.editTime+5)}>+5s</button><span className="time">{clock(pb.editTime)} <small>edit · {stageIx?'my interjection':`${clock(hearingTime)} hearing`} · / {clock(pb.editDuration)}</small></span><span className="shortcuts">{client?'SPACE · ← → 5s · SHIFT turn · F stage':'SPACE · ← → 5s edit · SHIFT turn · N note · F stage'}</span>{!client&&<button className="os-btn primary" disabled={!ready} onClick={note}>＋ Note at playhead</button>}</div></div>
 {stageFs.open&&<StageFsBar visible={fsBarVisible} playing={pb.playing} toggle={toggle} editTime={pb.editTime} editDuration={pb.editDuration} hearingTime={hearingTime} mode={pb.mode} setMode={pb.setMode} seekEdit={seekEdit} onExit={stageFs.exit} manifest={pb.manifest} hearingDuration={duration} ixEnabled={ixEnabled}/>}
 <FactCheckLayer spokenLine={spokenLine} open={fcOpen} onOpen={(s)=>{setFcSel(s);setFcOpen(true);}} onBubble={()=>{}} notes={openNotes} onNewNote={client?undefined:noteFromPick} onAddToNote={client?undefined:addToNote}/>
 <FactMarkHover claims={fact.claims}/>
 <AppWindow id="factcheck" title="Fact check" open={fcOpen} onClose={()=>setFcOpen(false)} width={520} height={500} initialPosition={{x:840,y:80}}>{fcSel&&<div className="factcheck-pane"><FactCheck selection={fcSel}/></div>}</AppWindow>
 <AppWindow id="drawer" title={`Interjections / ${project.slides.length}`} open={drawer&&!client} onClose={()=>setDrawer(false)} width={520} height={640} initialPosition={{x:360,y:72}}><p className="drawer-help">Order sets stage priority for overlapping slides. Export follows time.</p>{project.slides.map((s,i)=><SlideEditor key={s.id} slide={s} index={i} dispatch={dispatch} seek={(t)=>seekEdit(pb.timeline?sourceToEdit(pb.timeline,t):t)} audioPause={()=>{if(pb.playing)pb.toggle();}}/>)}</AppWindow>
 <AppWindow id="speaking-time" title="Speaking time" open={speakingOpen} onClose={()=>setSpeakingOpen(false)} width={910} height={820} initialPosition={{x:40,y:72}}><SpeakingTimeApp turns={appTurns} currentTime={appHearingTime} onSeek={seekHearingFromApp} /></AppWindow>
 <AppWindow id="leanings" title="Leanings" open={leaningsOpen} onClose={()=>setLeaningsOpen(false)} width={910} height={820} initialPosition={{x:520,y:72}}><LeaningsApp turns={appTurns} currentTime={appHearingTime} onSeek={seekHearingFromApp} /></AppWindow>
 <AppWindow id="maps" title="Maps" open={mapsOpen} onClose={()=>setMapsOpen(false)} width={1080} height={860} initialPosition={{x:120,y:72}}><MapsApp said={stageIx?.text??turns.find(t=>t.start<=hearingTime&&t.end>hearingTime)?.text} /></AppWindow>
 <AppWindow id="crime" title="Crime waves" open={crimeOpen} onClose={()=>setCrimeOpen(false)} width={1080} height={820} initialPosition={{x:80,y:72}}><CrimeWavesApp /></AppWindow>
 <AppWindow id="bugs" title="Bugs" open={bugsOpen} onClose={()=>setBugsOpen(false)} width={1080} height={820} initialPosition={{x:200,y:72}}><BugsApp openBug={bugRequest} turns={appTurns} currentTime={appHearingTime} onSeek={seekHearingFromApp} /></AppWindow>
 <AppWindow id="composer" title="Note at playhead" open={composer!==null&&!client} onClose={()=>setComposer(null)} width={520} height={420} initialPosition={{x:400,y:200}}>{composer!==null&&<form className="composer-form" onSubmit={e=>{e.preventDefault();if(!draft.trim())return;dispatch({type:'add',note:{id:crypto.randomUUID(),time:composer,text:draft.trim(),during:`${noteLine.who}: ${noteLine.text}`}});setComposer(null);}}><p className="composer-lead"><strong>{clock(noteLine.at)} · {noteLine.who}</strong> {noteLine.text}</p><DictateBar warmup onAppend={t=>setDraft(d=>d?(d.endsWith(' ')?d:d+' ')+t:t)} onRecordingChange={rec=>{if(rec&&pb.playing)pb.toggle();}}/><textarea autoFocus required value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Your note…"/><div className="composer-actions"><button type="button" className="os-btn" onClick={()=>setComposer(null)}>Cancel</button><button type="submit" className="os-btn primary">Save note</button></div></form>}</AppWindow>
 </div></WindowManager>;
}

function SlideEditor({slide:s,index,dispatch,seek,audioPause}:{slide:Slide;index:number;dispatch:(a:Action)=>void;seek:(t:number)=>void;audioPause:()=>void}){
 const edit=(patch:Partial<Slide>)=>dispatch({type:'edit',slide:{...s,...patch}});
 const [body,setBody]=useState(s.body);
 useEffect(()=>setBody(s.body),[s.body]);
 return <article className="slide-editor"><div className="editor-top"><span>{String(index+1).padStart(2,'0')} / {s.kind}</span><div><button onClick={()=>seek(s.in)}>Preview</button><button aria-label="Move slide up" onClick={()=>dispatch({type:'move',id:s.id,delta:-1})}>↑</button><button aria-label="Move slide down" onClick={()=>dispatch({type:'move',id:s.id,delta:1})}>↓</button><button onClick={()=>dispatch({type:'delete',id:s.id})}>Delete</button></div></div><label>Title<input value={s.title} onChange={e=>edit({title:e.target.value})}/></label><div className="field-row"><label>Kind<select value={s.kind} onChange={e=>edit({kind:e.target.value as Slide['kind']})}>{Object.keys(accents).map(k=><option key={k}>{k}</option>)}</select></label><label>Mode<select value={s.mode} onChange={e=>edit({mode:e.target.value as Slide['mode']})}><option>pause-tape</option><option>over-tape</option></select></label></div><label>Body<DictateBar warmup={false} onAppend={t=>{const next=body?(body.endsWith('\n')?body:body+' ')+t:t;setBody(next);edit({body:next});}} onRecordingChange={rec=>{if(rec)audioPause();}}/><textarea value={body} onChange={e=>{setBody(e.target.value);edit({body:e.target.value});}}/></label><label>Citation<input value={s.cite} onChange={e=>edit({cite:e.target.value})}/></label><label>References (comma separated)<input value={s.refs.join(', ')} onChange={e=>edit({refs:e.target.value.split(',').map(x=>x.trim())})}/></label><div className="field-row"><label>In · seconds<input type="number" min="0" step="0.1" value={s.in} onChange={e=>{const n=+e.target.value;if(n>=0&&n<s.out)edit({in:n});}}/></label><label>Out · seconds<input type="number" min={s.in+.1} step="0.1" value={s.out} onChange={e=>{const n=+e.target.value;if(n>s.in)edit({out:n});}}/></label></div></article>;
}
