import type {Plugin} from 'vite';
import {readFile,writeFile,rename,mkdir,copyFile} from 'node:fs/promises';
import {constants} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {exportMarkdown,validProject,type Turn} from '../src/model';
import {emptySession,parseSessionFile,sessionWriteAccepted,validSession,type Session} from '../src/session';
import {ensurePhonon,parseMultipartFile,shutdownPhonon,transcribeBlob} from './phonon';
import {applyPatch,emptyStatus,validMark,validStatusFile,type NoteStatusFile} from '../src/noteStatus';

const root=fileURLToPath(new URL('../',import.meta.url));

async function atomic(path:string,data:string){const temp=`${path}.${crypto.randomUUID()}.tmp`;await writeFile(temp,data);await rename(temp,path);}

async function readSessionBody():Promise<Session>{
 try{
  const raw=JSON.parse(await readFile(root+'session.json','utf8'));
  return parseSessionFile(raw);
 }catch(e:unknown){
  if(e&&typeof e==='object'&&'code' in e&&(e as NodeJS.ErrnoException).code==='ENOENT')return emptySession();
  throw e;
 }
}

async function readStatusFile():Promise<NoteStatusFile>{
 try{const v=JSON.parse(await readFile(root+'notes_status.json','utf8'));if(!validStatusFile(v))throw new Error('notes_status.json is not valid');return v;}
 catch(e:unknown){if(e&&typeof e==='object'&&'code' in e&&(e as NodeJS.ErrnoException).code==='ENOENT')return emptyStatus;throw e;}
}

async function readJsonBody(req:import('node:http').IncomingMessage,max=64_000):Promise<unknown>{
 let body='';
 for await(const chunk of req){body+=chunk;if(body.length>max)throw new RangeError('Body too large');}
 return JSON.parse(body||'{}');
}

async function readRawBody(req:import('node:http').IncomingMessage,max:number):Promise<Buffer>{
 const chunks:Buffer[]=[];
 let size=0;
 for await(const chunk of req){
  const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);
  size+=b.length;
  if(size>max)throw new RangeError('Body too large');
  chunks.push(b);
 }
 return Buffer.concat(chunks);
}

function studioOriginOk(req:import('node:http').IncomingMessage):boolean{
 const origin=req.headers.origin;
 if(!origin)return true;
 return /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
}

export function notesApi():Plugin{return {name:'studio-project',async configureServer(server){
 await copyFile(root+'seed/project.seed.json',root+'project.json',constants.COPYFILE_EXCL).catch(e=>{if(e.code!=='EEXIST')throw e;});
 let queue=Promise.resolve();
 server.httpServer?.on('close',()=>shutdownPhonon());
 process.on('exit',()=>shutdownPhonon());
 server.middlewares.use(async(req,res,next)=>{
 const path=req.url?.split('?')[0];
 if(path!=='/api/project'&&path!=='/api/note-status'&&path!=='/api/export'&&path!=='/api/session'&&path!=='/api/transcribe'&&path!=='/api/phonon/warmup')return next();
 res.setHeader('Content-Type','application/json');
 try{
 if(path==='/api/project'&&req.method==='GET'){await queue;res.end(await readFile(root+'project.json','utf8'));return;}
 if(path==='/api/project'&&req.method==='PUT'){
 const value=await readJsonBody(req,2_000_000);
 if(!validProject(value)){res.statusCode=400;res.end('{"error":"Invalid project"}');return;}
 const save=queue.then(()=>atomic(root+'project.json',JSON.stringify(value,null,2)));queue=save.catch(()=>{});await save;res.end('{"ok":true}');return;
 }
 if(path==='/api/note-status'&&req.method==='GET'){await queue;res.end(JSON.stringify(await readStatusFile()));return;}
 if(path==='/api/note-status'&&req.method==='PATCH'){
 if(!studioOriginOk(req)){res.statusCode=403;res.end('{"error":"Forbidden origin"}');return;}
 const v=await readJsonBody(req) as {id?:unknown;mark?:unknown};
 if(typeof v.id!=='string'||!v.id||(v.mark!==null&&!validMark(v.mark))){res.statusCode=400;res.end('{"error":"Invalid note status"}');return;}
 const patch={id:v.id,mark:v.mark as import('../src/noteStatus').NoteMark|null};
 let out:NoteStatusFile=emptyStatus;
 const save=queue.then(async()=>{out=applyPatch(await readStatusFile(),patch);await atomic(root+'notes_status.json',JSON.stringify(out,null,2)+'\n');});queue=save.catch(()=>{});await save;res.end(JSON.stringify(out));return;
 }
 if(path==='/api/export'&&req.method==='POST'){
 await queue;const p=JSON.parse(await readFile(root+'project.json','utf8'));const turns:Turn[]=JSON.parse(await readFile(root+'public/data/turns.json','utf8'));
 await mkdir(root+'exports',{recursive:true});await atomic(root+'exports/script_draft.md',exportMarkdown(p,turns));await atomic(root+'exports/slides.json',JSON.stringify([...p.slides].sort((a,b)=>a.in-b.in),null,2));res.end('{"ok":true}');return;
 }
 if(path==='/api/session'&&req.method==='GET'){await queue;res.end(JSON.stringify(await readSessionBody()));return;}
 if(path==='/api/session'&&(req.method==='PUT'||req.method==='POST')){
 const value=await readJsonBody(req);
 if(!validSession(value)){res.statusCode=400;res.end('{"error":"Invalid session"}');return;}
 const existing=await readSessionBody();
 if(!sessionWriteAccepted(value,existing)){res.statusCode=409;res.end('{"error":"Stale session tab"}');return;}
 const save=queue.then(()=>atomic(root+'session.json',JSON.stringify(value,null,2)));queue=save.catch(()=>{});await save;res.end('{"ok":true}');return;
 }
 if(path==='/api/phonon/warmup'&&req.method==='POST'){
 if(!studioOriginOk(req)){res.statusCode=403;res.end('{"error":"Forbidden origin"}');return;}
 await ensurePhonon();
 res.end('{"ok":true}');return;
 }
 if(path==='/api/transcribe'&&req.method==='POST'){
 if(!studioOriginOk(req)){res.statusCode=403;res.end('{"error":"Forbidden origin"}');return;}
 const body=await readRawBody(req,50_000_000);
 const file=parseMultipartFile(body,String(req.headers['content-type']??''));
 if(!file){res.statusCode=400;res.end('{"error":"Expected multipart file"}');return;}
 const text=await transcribeBlob(file.data,file.filename);
 res.end(JSON.stringify({text}));
 return;
 }
 res.statusCode=405;res.end('{"error":"Method not allowed"}');
 }catch(e){
 if(e instanceof SyntaxError||e instanceof RangeError){res.statusCode=400;res.end(JSON.stringify({error:String(e)}));return;}
 res.statusCode=500;res.end(JSON.stringify({error:String(e)}));
 }
 });
}};}