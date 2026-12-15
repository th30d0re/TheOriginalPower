import {useEffect,useRef,useState} from 'react';
import {clock,type Project,type Turn} from './model';
import {speakers} from './speakers';
import {type InterjectionItem} from './interjections';
type Props={turns:Turn[];peaks:number[];project:Project;time:number;duration:number;seek:(t:number)=>void;interjections?:InterjectionItem[]};
export function Timeline({turns,peaks,project,time,duration,seek,interjections=[]}:Props){
 const canvas=useRef<HTMLCanvasElement>(null);const [zoom,setZoom]=useState(1),[offset,setOffset]=useState(0),[follow,setFollow]=useState(true);const span=duration/zoom;
 const start=follow?Math.max(0,Math.min(duration-span,time-span*.35)):Math.min(offset,duration-span);
 useEffect(()=>{const el=canvas.current!;const draw=()=>{const w=el.clientWidth,h=el.clientHeight,dpr=devicePixelRatio;el.width=w*dpr;el.height=h*dpr;const c=el.getContext('2d')!;c.scale(dpr,dpr);c.clearRect(0,0,w,h);const x=(t:number)=>(t-start)/span*w;
 for(let i=0;i<=10;i++){const xx=w*i/10;c.fillStyle='#a8977c';c.font='11px '+getComputedStyle(document.documentElement).getPropertyValue('--font-mono');c.fillText(clock(start+span*i/10),Math.min(xx,w-60),14);c.fillStyle='#e8c99b16';c.fillRect(xx,20,1,h-20);}
 for(const t of turns){if(t.end<start||t.start>start+span)continue;c.fillStyle=speakers[t.speaker]?.color??'#e8c99b';c.fillRect(x(t.start),24,Math.max(1,x(t.end)-x(t.start)),12);}
 c.fillStyle='#8a6a45';for(let px=0;px<w;px++){const a=Math.floor((start+px/w*span)/.05),b=Math.min(peaks.length,Math.ceil((start+(px+1)/w*span)/.05));let peak=0;for(let j=a;j<b;j++)peak=Math.max(peak,peaks[j]??0);c.fillRect(px,80-peak*36,1,Math.max(1,peak*72));}
 for(const s of project.slides){c.strokeStyle='#4fc3e8';c.beginPath();c.moveTo(x(s.in),126);c.lineTo(x(s.in),118);c.lineTo(x(s.out),118);c.lineTo(x(s.out),126);c.stroke();}
 for(const n of project.notes){c.fillStyle='#e0a33c';c.beginPath();c.arc(x(n.time),136,3,0,Math.PI*2);c.fill();}
 for(const j of interjections){if(j.at<start||j.at>start+span)continue;c.fillStyle='#f1e6d2';c.fillRect(x(j.at),108,2,14);}
 c.fillStyle='#f1e6d2';c.fillRect(x(time),20,1,h-20);c.beginPath();c.moveTo(x(time)-5,20);c.lineTo(x(time)+5,20);c.lineTo(x(time),26);c.fill();};draw();const ro=new ResizeObserver(draw);ro.observe(el);return()=>ro.disconnect(); },[turns,peaks,project,time,start,span,interjections]);
 const scrub=(e:React.PointerEvent<HTMLCanvasElement>)=>{const r=e.currentTarget.getBoundingClientRect();seek(Math.max(0,Math.min(duration,start+(e.clientX-r.left)/r.width*span)));};
 function changeZoom(next:number){setOffset(Math.max(0,time-duration/next*.35));setZoom(next);}
 return <section className="timeline"><div className="timeline-label"><span>OFFICIAL AUDIO <b> / </b> SPEAKER TRACK + WAVEFORM</span><div><span className="legend">● NOTES &nbsp; └─┘ INTERJECTIONS</span><button onClick={()=>changeZoom(Math.max(1,zoom/2))}>−</button><span>{zoom}×</span><button onClick={()=>changeZoom(Math.min(128,zoom*2))}>+</button><button aria-pressed={follow} onClick={()=>{setOffset(start);setFollow(!follow);}}>Follow {follow?'on':'off'}</button></div></div><canvas ref={canvas} aria-label="Audio timeline, drag to scrub" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scrub(e);}} onPointerMove={e=>{if(e.buttons===1)scrub(e);}} onWheel={e=>{if(e.ctrlKey){e.preventDefault();changeZoom(Math.max(1,Math.min(128,e.deltaY<0?zoom*2:zoom/2)));}}}/><input aria-label="Timeline viewport" type="range" min={0} max={Math.max(0,duration-span)} step="0.1" value={start} onChange={e=>{setFollow(false);setOffset(+e.target.value);}}/></section>;
}
