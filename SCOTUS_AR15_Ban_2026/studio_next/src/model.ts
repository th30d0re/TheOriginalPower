import {speakers} from './speakers';
export type Turn={speaker:string;page_line:string;start:number;end:number;text:string;matched_fraction?:number};
/** `during` says which line was playing: many of his lines share one hearing time. */
export type Note={id:string;time:number;text:string;during?:string};
export type Slide={id:string;kind:'holding'|'theorem'|'history'|'data'|'commentary';title:string;body:string;cite:string;refs:string[];in:number;out:number;mode:'pause-tape'|'over-tape';source_note_id?:string;/** Reserved for @studio-kit/renderPayload */payload?:unknown};
export function payloadSummary(payload:unknown):string{
 if(payload===null||payload===undefined)return 'empty';
 if(typeof payload!=='object')return String(payload);
 const o=payload as Record<string,unknown>;
 const keys=Object.keys(o);
 if(!keys.length)return 'object (no keys)';
 return keys.slice(0,6).map(k=>{const v=o[k];const t=v===null?'null':Array.isArray(v)?`array(${v.length})`:typeof v;return `${k}: ${t}`;}).join(' · ')+(keys.length>6?` · +${keys.length-6} more`:'');
}
/** A highlighted passage as it stands in a note, with the line it comes from. */
export const quoteLine=(q:{text:string;who:string;at:string})=>`"${q.text.replace(/[\s,;:]+$/,'')}" (${q.who}, ${q.at})`;
export type Project={version:1;notes:Note[];slides:Slide[]};
export const empty:Project={version:1,notes:[],slides:[]};
export function turnIndex(turns:Turn[],time:number){let lo=0,hi=turns.length;while(lo<hi){const mid=(lo+hi)>>>1;if(turns[mid].start<=time)lo=mid+1;else hi=mid;}return lo-1;}
export function turnAt(turns:Turn[],time:number){const t=turns[turnIndex(turns,time)];return t&&time<t.end?t:undefined;}
export const slideAt=(slides:Slide[],time:number)=>slides.find(s=>s.in<=time&&time<=s.out);
export function clock(t:number){t=Math.max(0,Math.floor(t));return `${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;}
export type Action={type:'add';note:Note}|{type:'promote';id:string;slideId:string}|{type:'edit';slide:Slide}|{type:'delete';id:string}|{type:'deleteNote';id:string}|{type:'append';id:string;text:string}|{type:'move';id:string;delta:number};
export function reducer(p:Project,a:Action):Project{
 switch(a.type){
 case 'add':return {...p,notes:[...p.notes,a.note]};
 case 'promote':{const n=p.notes.find(n=>n.id===a.id);if(!n)return p;return {...p,slides:[...p.slides,{id:a.slideId,kind:'commentary',title:'Interjection',body:n.text,cite:'',refs:[],in:n.time,out:n.time+8,mode:'pause-tape',source_note_id:n.id}]};}
 case 'edit':return {...p,slides:p.slides.map(s=>s.id===a.slide.id?a.slide:s)};
 case 'delete':return {...p,slides:p.slides.filter(s=>s.id!==a.id)};
 case 'append':return {...p,notes:p.notes.map(n=>n.id===a.id?{...n,text:`${n.text}\n\n${a.text}`}:n)};
 case 'deleteNote':return {...p,notes:p.notes.filter(n=>n.id!==a.id)};
 case 'move':{const slides=[...p.slides],i=slides.findIndex(s=>s.id===a.id),j=i+a.delta;if(i<0||j<0||j>=slides.length)return p;[slides[i],slides[j]]=[slides[j],slides[i]];return {...p,slides};}
 }
}
export function exportMarkdown(p:Project,turns:Turn[]){return '# Argument Studio — script draft\n\n'+[...p.slides].sort((a,b)=>a.in-b.in).map(s=>{
const preceding=turns.filter(t=>t.start<s.in).slice(-2).map(t=>`> ${speakers[t.speaker]?.display??t.speaker} · ${clock(t.start)} · p. ${t.page_line}\n> ${t.text.replace(/\n/g,'\n> ')}`).join('\n\n');
return `${preceding}\n\n## ${s.title}\n\nKind: ${s.kind} | Mode: ${s.mode} | In: ${s.in} (${clock(s.in)}) | Out: ${s.out} (${clock(s.out)})\n\n${s.body}\n\nCite: ${s.cite}\n\nRefs: ${s.refs.join(', ')}\n`;
}).join('\n---\n\n');}
export function validProject(v:unknown):v is Project{
 if(!v||typeof v!=='object')return false;const p=v as Project;
 return p.version===1&&Array.isArray(p.notes)&&Array.isArray(p.slides)&&p.notes.every(n=>n&&typeof n.id==='string'&&typeof n.text==='string'&&Number.isFinite(n.time)&&n.time>=0)&&p.slides.every(s=>s&&typeof s.id==='string'&&['holding','theorem','history','data','commentary'].includes(s.kind)&&['title','body','cite'].every(k=>typeof s[k as keyof Slide]==='string')&&Array.isArray(s.refs)&&s.refs.every(r=>typeof r==='string')&&Number.isFinite(s.in)&&Number.isFinite(s.out)&&s.in>=0&&s.out>s.in&&['pause-tape','over-tape'].includes(s.mode));
}
