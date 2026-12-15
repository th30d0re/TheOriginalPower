import React,{useCallback,useEffect,useRef,useState} from 'react';
import {FontToggle} from './FontToggle';
import {bench,counsel,speakers} from './speakers';
import {clock,empty,payloadSummary,reducer,slideAt,turnAt,turnIndex,validProject,type Project,type Slide,type Turn,type Action} from './model';
import {Timeline} from './Timeline';
import {StageViewport} from './StageViewport';
import {DictateBar} from './DictateBar';
import {WordText} from './WordText';
import {SESSION_LOCAL_KEY,canPersistSession,parseSessionFile,sessionTurnFields,type Session,resolveRestoreTime} from './session';
import {type WordTiming} from './words';
import {useInterjections} from './useInterjections';
import {secondsSpoken} from './interjections';

const accents={holding:'#e8c99b',theorem:'#e0a33c',history:'#e08a3c',data:'#4fc3e8',commentary:'#f1e6d2'};

function Rich({text,theorem=false}:{text:string;theorem?:boolean}){return <>{text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|[∀¬↔∨∧→⊢⊥∴⇒])/g).map((s,i)=>s.startsWith('**')?<strong key={i}>{s.slice(2,-2)}</strong>:s.startsWith('*')?<em key={i}>{s.slice(1,-1)}</em>:s.startsWith('`')?<code key={i}>{s.slice(1,-1)}</code>:theorem&&/^[∀¬↔∨∧→⊢⊥∴⇒]$/.test(s)?<mark key={i}>{s}</mark>:s)}</>;}

export function App(){
 const [turns,setTurns]=useState<Turn[]>([]),[peaks,setPeaks]=useState<number[]>([]),[words,setWords]=useState<WordTiming[][]|null>(null),[project,setProject]=useState<Project>(empty),[ready,setReady]=useState(false),[status,setStatus]=useState('Loading'),[error,setError]=useState(''),[time,setTime]=useState(0),[duration,setDuration]=useState(8198.5),[playing,setPlaying]=useState(false),[drawer,setDrawer]=useState(false),[composer,setComposer]=useState<number|null>(null),[draft,setDraft]=useState(''),[toast,setToast]=useState('');
 const audio=useRef<HTMLAudioElement>(null),currentBubble=useRef<HTMLDivElement>(null),revision=useRef(0),savedRevision=useRef(0),saveQueue=useRef(Promise.resolve()),projectRef=useRef(project),lastTime=useRef(0),held=useRef<string|null>(null),playingRef=useRef(false),turnsRef=useRef<Turn[]>([]),restoredRef=useRef(false),restoreDone=useRef(false),lastUrlSync=useRef(0),tabId=useRef(crypto.randomUUID()),interactedAt=useRef(new Date(0).toISOString()),interacted=useRef(false);
 const ix=useInterjections(audio);
 const markInteracted=useCallback(()=>{interacted.current=true;interactedAt.current=new Date().toISOString();},[]);
 const index=turnIndex(turns,time),turn=turnAt(turns,time),slide=slideAt(project.slides,time);

 useEffect(()=>{turnsRef.current=turns;},[turns]);
 useEffect(()=>{playingRef.current=playing;},[playing]);

 const buildSession=useCallback(():Session=>{
  const t=audio.current?.currentTime??time;
  const fields=sessionTurnFields(turnsRef.current,t);
  return {version:1,t,playing:playingRef.current,...fields,tab_id:tabId.current,interacted_at:interactedAt.current,updated:new Date().toISOString()};
 },[time]);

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

 useEffect(()=>{Promise.all([fetch('/data/turns.json').then(r=>{if(!r.ok)throw Error('Run prepare.py to generate turns');return r.json();}),fetch('/data/peaks.json').then(r=>{if(!r.ok)throw Error('Run prepare.py to generate peaks');return r.json();}),fetch('/data/words.json').then(r=>(r.ok?r.json():null)).catch(()=>null)]).then(([t,p,w])=>{setTurns(t);setPeaks(p);setWords(w);}).catch(e=>setError(String(e)));
 (async()=>{try{const r=await fetch('/api/project');if(!r.ok)throw Error('Project API unavailable');const p=await r.json();if(!validProject(p))throw Error('Invalid project');setProject(p);projectRef.current=p;setStatus('Saved');}catch{try{const cached=JSON.parse(localStorage.getItem('argument-studio')??'null');if(!validProject(cached))throw Error();setProject(cached);projectRef.current=cached;setStatus('Offline · local copy');}catch{setError('Project unavailable. Start the Vite server or restore a local backup.');return;}}setReady(true);})();},[]);

 function dispatch(a:Action){revision.current++;setStatus('Unsaved');setProject(p=>{const next=reducer(p,a);projectRef.current=next;return next;});}
 function persist(){const p=projectRef.current,rev=revision.current;const task=saveQueue.current.then(async()=>{try{const r=await fetch('/api/project',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});if(!r.ok)throw Error('Save failed');savedRevision.current=rev;if(revision.current===rev)setStatus('Saved');try{localStorage.removeItem('argument-studio');}catch{}}catch(e){try{localStorage.setItem('argument-studio',JSON.stringify(p));setStatus('Offline · saved locally');}catch{setStatus('Save failed');}throw e;}});saveQueue.current=task.catch(()=>{});return task;}
 useEffect(()=>{if(!ready||revision.current===savedRevision.current)return;const timer=setTimeout(()=>{persist().catch(()=>{});},500);return()=>clearTimeout(timer);},[project,ready]);
 useEffect(()=>{const handler=(e:BeforeUnloadEvent)=>{if(revision.current!==savedRevision.current){try{localStorage.setItem('argument-studio',JSON.stringify(projectRef.current));}catch{}e.preventDefault();}pushSession(buildSession(),true);};window.addEventListener('pagehide',handler);return()=>window.removeEventListener('pagehide',handler);},[buildSession,pushSession]);

 async function restorePlayhead(dur:number){
  if(restoredRef.current)return;
  restoredRef.current=true;
  const urlT=new URLSearchParams(location.search).get('t');
  let sessionOk=false;
  let sessionT:number|undefined;
  if(urlT===null||urlT===''){
   try{const r=await fetch('/api/session');if(r.ok){const s=parseSessionFile(await r.json());sessionOk=true;sessionT=s.t;}}catch{}
  }
  let localT:number|undefined;
  try{const raw=JSON.parse(localStorage.getItem(SESSION_LOCAL_KEY)??'null');if(raw&&typeof raw.t==='number')localT=raw.t;}catch{}
  const initial=Math.min(dur,resolveRestoreTime(urlT,{ok:sessionOk,t:sessionT},localT));
  if(initial>0){
   const a=audio.current!;
   a.currentTime=initial;
   lastTime.current=initial;
   setTime(initial);
   syncUrl(initial);
   setToast(`Resumed at ${clock(initial)}`);
   window.setTimeout(()=>setToast(''),3000);
  }
  restoreDone.current=true;
 }

 function seek(t:number){markInteracted();ix.onSeek(t);const value=Math.max(0,Math.min(duration,t));audio.current!.currentTime=value;lastTime.current=value;held.current=null;setTime(value);syncUrl(value);persistSessionNow();}
 function toggle(){markInteracted();if(ix.isPlayingInterjection()){ix.togglePlayback();return;}const a=audio.current!;if(a.paused){held.current=slideAt(projectRef.current.slides,a.currentTime)?.id??null;a.play().catch(e=>setError(String(e)));}else a.pause();}
 function note(){markInteracted();audio.current!.pause();setComposer(audio.current!.currentTime);setDraft('');}

 useEffect(()=>{let frame=0;const tick=()=>{const a=audio.current;if(a){let now=a.currentTime;if(!a.paused&&!ix.isPlayingInterjection()){ix.onHearingTick(lastTime.current,now);const crossed=[...projectRef.current.slides].sort((a,b)=>a.in-b.in).find(s=>s.mode==='pause-tape'&&s.id!==held.current&&s.in>=lastTime.current&&s.in<=now&&!ix.interjectionAt(s.in));if(crossed){a.pause();a.currentTime=crossed.in;now=crossed.in;held.current=crossed.id;markInteracted();persistSessionNow();}setTime(now);syncUrl(now);}else if(ix.onStage){setTime(a.currentTime);}lastTime.current=now;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[ix,persistSessionNow,syncUrl,markInteracted]);

 useEffect(()=>{if(!playing)return;const id=window.setInterval(()=>{persistSessionNow();syncUrl(audio.current?.currentTime??time);},2000);return()=>clearInterval(id);},[playing,persistSessionNow,syncUrl,time]);

 useEffect(()=>{
  const onVis=()=>{if(document.visibilityState==='hidden')pushSession(buildSession(),true);};
  document.addEventListener('visibilitychange',onVis);
  return()=>document.removeEventListener('visibilitychange',onVis);
 },[buildSession,pushSession]);

 useEffect(()=>{currentBubble.current?.scrollIntoView({block:'center',behavior:'smooth'});},[index,turns]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement).closest('input,textarea,select,button,[contenteditable]')||e.metaKey||e.ctrlKey||e.altKey)return;if(e.code==='Space'){e.preventDefault();toggle();}else if(e.key.toLowerCase()==='n'){e.preventDefault();note();}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;seek(e.shiftKey?(turns[Math.max(0,Math.min(turns.length-1,index+d))]?.start??time):time+d*5);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[time,index,turns,duration,toggle]);
 const stageIx=ix.onStage;
 const hostSpoken=ix.enabled?secondsSpoken(ix.manifest?.items??[],time,stageIx?.id):0;
 const spoken:Record<string,number>={};for(const t of turns){if(t.start>time)break;spoken[t.speaker]=(spoken[t.speaker]??0)+Math.max(0,Math.min(time,t.end)-t.start);}
 async function exportProject(){try{await persist();const r=await fetch('/api/export',{method:'POST'});if(!r.ok)throw Error('Export failed');setStatus('Exported · exports/');}catch(e){setError(String(e));}}
 const inline=[...project.notes.map(n=>({id:n.id,time:n.time,label:n.text,note:n})),...project.slides.map(s=>({id:s.id,time:s.in,label:s.title,note:null}))];

 return <><audio ref={audio} src="/audio/25-238.mp3" preload="metadata" onLoadedMetadata={()=>{const dur=audio.current!.duration;setDuration(dur);void restorePlayhead(dur);}} onPlay={()=>setPlaying(true)} onPause={()=>{setPlaying(false);persistSessionNow();}} onEnded={()=>{setPlaying(false);persistSessionNow();}} onError={()=>setError('Audio unavailable. Run python3 studio/scripts/prepare.py.')}/>
 <header><div className="brand"><span className="brand-icon">A / S</span><div><h1>ARGUMENT STUDIO</h1><small>25–238 · ORAL ARGUMENT WORKSPACE</small></div></div><div className="header-actions"><span className="save" role="status">● {status}</span><FontToggle/><label className="toggle-ix"><input type="checkbox" checked={ix.enabled} onChange={e=>ix.setEnabled(e.target.checked)}/> My interjections</label><button onClick={()=>setDrawer(!drawer)}>Slides <b>{project.slides.length}</b></button><button disabled={!ready} onClick={exportProject}>Export draft ↗</button></div></header>
 {error&&<div className="error" role="alert">{error}<button onClick={()=>setError('')}>Dismiss</button></div>}
 {toast&&<div className="toast" role="status">{toast}</div>}
 <main><section className="stage-column"><div className="section-label"><span>01 / STAGE</span><span>{stageIx?'MY INTERJECTION':slide?'INTERJECTION':'LIVE TRANSCRIPT'} · 16:9</span></div><StageViewport kind={slide?.kind??'speaking'} accent={stageIx?'#f1e6d2':slide?accents[slide.kind]:speakers[turn?.speaker??'']?.color??'#e8c99b'}>{stageIx?<article className="now"><div className="eyebrow">MY INTERJECTION</div><h2>Emmanuel Theodore</h2><p className="quote">{stageIx.text}</p><footer>SCRIPT VOICE · {clock(stageIx.at)}</footer></article>:slide?<article className="slide"><div className="eyebrow">{slide.kind} / {slide.refs.join(' · ')||'ARGUMENT NOTE'}</div><h2>{slide.title}</h2>{slide.payload!==undefined&&slide.payload!==null?<div className="payload-panel"><strong>Payload · {slide.kind}</strong><span>{slide.title}</span><p>{payloadSummary(slide.payload)}</p><p className="payload-hint">Future: @studio-kit/renderPayload</p></div>:<div className="slide-body"><Rich text={slide.body} theorem={slide.kind==='theorem'}/></div>}<footer>{slide.cite}</footer><div className="slide-mode">{slide.mode} · {clock(slide.in)} — {clock(slide.out)}</div></article>:<article className="now"><div className="eyebrow">NOW SPEAKING</div><h2>{turn?speakers[turn.speaker]?.display:'Court audio'}</h2><p className={'quote '+((turn?.text.length??0)>1100?'long':'')}>{turn?<WordText stage text={turn.text} words={words?.[index]} time={time} onSeek={seek}/>:'Transcript resumes at the next aligned turn.'}</p><footer>{turn?`OFFICIAL TRANSCRIPT / p. ${turn.page_line}`:'BETWEEN ALIGNED TURNS'}</footer></article>}</StageViewport><div className="stage-bottom"><span>THE ORIGINAL POWER</span><span>{slide?'INTERJECTION ON STAGE':`${index+1} / ${turns.length} TURNS`} <i>●</i></span></div></section>
 <aside className="right"><section className="ensemble"><div className="section-label"><span>02 / ENSEMBLE</span><span>SPOKEN SO FAR</span></div><div className="bench">{bench.map(id=><div className={'person bench-tile '+(!stageIx&&turn?.speaker===id?'active':'')} key={id} style={{'--side':speakers[id].color} as React.CSSProperties} title={speakers[id].display}><div className="monogram">{speakers[id].photo?<img src={speakers[id].photo} alt=""/>:speakers[id].initials}</div><div className="person-label"><span className="person-name">{id[0].toUpperCase()+id.slice(1)}</span><small className="person-meta">{clock(spoken[id]??0)}</small></div></div>)}</div><div className="counsel">{counsel.map(id=><div key={id} className={'person counsel-tile '+(!stageIx&&turn?.speaker===id?'active':'')} style={{'--side':speakers[id].color} as React.CSSProperties} title={speakers[id].display}><div className="monogram">{speakers[id].photo?<img src={speakers[id].photo} alt=""/>:speakers[id].initials}</div><div className="person-label"><span className="person-name">{id[0].toUpperCase()+id.slice(1)}</span><small className="person-meta">{speakers[id].side} · {clock(spoken[id]??0)}</small></div></div>)}</div>
<div className="host"><div className={'person host-tile '+(stageIx?'active':'')} style={{'--side':speakers.emmanuel_theodore.color} as React.CSSProperties} title="Emmanuel Theodore"><div className="monogram">{speakers.emmanuel_theodore.photo?<img src={speakers.emmanuel_theodore.photo} alt=""/>:speakers.emmanuel_theodore.initials}</div><div className="person-label"><span className="person-name">Emmanuel</span><small className="person-meta">host · {clock(hostSpoken)}</small></div></div></div></section>
 <div className="section-label chat-heading"><span>03 / TRANSCRIPT</span><span>CLICK TO SEEK</span></div><section className="chat">{turns.map((t,i)=><React.Fragment key={i}><div ref={i===index?currentBubble:undefined} className={`bubble ${speakers[t.speaker]?.side==='bench'?'left':'counsel-bubble'} ${i===index?'current':''}`} style={{'--side':speakers[t.speaker]?.color} as React.CSSProperties} role="button" tabIndex={0} onClick={()=>seek(t.start)} onKeyDown={e=>{if(e.key==='Enter')seek(t.start);}}><div className="bubble-label">{speakers[t.speaker]?.display} <span>· {clock(t.start)} · p. {t.page_line}</span></div><p>{i===index&&words?.[i]?<WordText text={t.text} words={words[i]} time={time} onSeek={seek}/>:t.text}</p></div>{inline.filter(n=>turnIndex(turns,n.time)===i).sort((a,b)=>a.time-b.time).map(n=><div className="inline-note" key={n.id}><button className="marker-label" onClick={()=>seek(n.time)}>{n.note?'●':'└─┘'} {clock(n.time)} · {n.label}</button>{n.note&&<><button onClick={()=>{dispatch({type:'promote',id:n.id,slideId:crypto.randomUUID()});setDrawer(true);}}>Promote</button><button aria-label="Delete note" onClick={()=>dispatch({type:'deleteNote',id:n.id})}>×</button></>}</div>)}</React.Fragment>)}</section></aside></main>
 <Timeline turns={turns} peaks={peaks} project={project} time={time} duration={duration} seek={seek} interjections={ix.enabled?ix.manifest?.items.filter(it=>it.duration&&it.duration>0)??[]:[]}/><div className="transport"><div><button className="play" onClick={toggle}>{playing||ix.onStage?'Ⅱ Pause':'▶ Play'}</button>{ix.onStage&&<button type="button" onClick={()=>ix.skipCurrent()}>Skip</button>}<button onClick={()=>seek(time-5)}>−5s</button><button onClick={()=>seek(time+5)}>+5s</button><span className="time">{clock(time)} <small>/ {clock(duration)}</small></span></div><span className="shortcuts">SPACE play / pause &nbsp; ← → 5s &nbsp; SHIFT + ← → turn &nbsp; N note</span><button className="primary" disabled={!ready} onClick={note}>＋ Note at playhead</button></div>
 {composer!==null&&<div className="modal-backdrop"><form className="composer" onSubmit={e=>{e.preventDefault();if(!draft.trim())return;dispatch({type:'add',note:{id:crypto.randomUUID(),time:composer,text:draft.trim()}});setComposer(null);}}><div className="eyebrow">NOTE / {clock(composer)} · {composer.toFixed(2)}s</div><h2>Capture the argument.</h2><DictateBar warmup onAppend={t=>setDraft(d=>d?(d.endsWith(' ')?d:d+' ')+t:t)} onRecordingChange={rec=>{if(rec)audio.current?.pause();}}/><textarea autoFocus required value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Your observation…"/><div><button type="button" onClick={()=>setComposer(null)}>Cancel</button><button className="primary">Save note</button></div></form></div>}
 {drawer&&<section className="drawer"><div className="section-label"><span>INTERJECTIONS / {project.slides.length}</span><button onClick={()=>setDrawer(false)}>Close ×</button></div><p className="drawer-help">Order sets stage priority for overlapping slides. Export follows time.</p>{project.slides.map((s,i)=><SlideEditor key={s.id} slide={s} index={i} dispatch={dispatch} seek={seek} audioPause={()=>audio.current?.pause()}/>)}</section>}
 </>;
}

function SlideEditor({slide:s,index,dispatch,seek,audioPause}:{slide:Slide;index:number;dispatch:(a:Action)=>void;seek:(t:number)=>void;audioPause:()=>void}){
 const edit=(patch:Partial<Slide>)=>dispatch({type:'edit',slide:{...s,...patch}});
 const [body,setBody]=useState(s.body);
 useEffect(()=>setBody(s.body),[s.body]);
 return <article className="slide-editor"><div className="editor-top"><span>{String(index+1).padStart(2,'0')} / {s.kind}</span><div><button onClick={()=>seek(s.in)}>Preview</button><button aria-label="Move slide up" onClick={()=>dispatch({type:'move',id:s.id,delta:-1})}>↑</button><button aria-label="Move slide down" onClick={()=>dispatch({type:'move',id:s.id,delta:1})}>↓</button><button onClick={()=>dispatch({type:'delete',id:s.id})}>Delete</button></div></div><label>Title<input value={s.title} onChange={e=>edit({title:e.target.value})}/></label><div className="field-row"><label>Kind<select value={s.kind} onChange={e=>edit({kind:e.target.value as Slide['kind']})}>{Object.keys(accents).map(k=><option key={k}>{k}</option>)}</select></label><label>Mode<select value={s.mode} onChange={e=>edit({mode:e.target.value as Slide['mode']})}><option>pause-tape</option><option>over-tape</option></select></label></div><label>Body<DictateBar warmup={false} onAppend={t=>{const next=body?(body.endsWith('\n')?body:body+' ')+t:t;setBody(next);edit({body:next});}} onRecordingChange={rec=>{if(rec)audioPause();}}/><textarea value={body} onChange={e=>{setBody(e.target.value);edit({body:e.target.value});}}/></label><label>Citation<input value={s.cite} onChange={e=>edit({cite:e.target.value})}/></label><label>References (comma separated)<input value={s.refs.join(', ')} onChange={e=>edit({refs:e.target.value.split(',').map(x=>x.trim())})}/></label><div className="field-row"><label>In · seconds<input type="number" min="0" step="0.1" value={s.in} onChange={e=>{const n=+e.target.value;if(n>=0&&n<s.out)edit({in:n});}}/></label><label>Out · seconds<input type="number" min={s.in+.1} step="0.1" value={s.out} onChange={e=>{const n=+e.target.value;if(n>s.in)edit({out:n});}}/></label></div></article>;
}