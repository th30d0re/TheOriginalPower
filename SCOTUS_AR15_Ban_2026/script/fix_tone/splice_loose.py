"""Swap re-recorded sentences into the installed lines: splice.py <folder with plan.json and ix/> <interjections folder>. Each swap starts and ends in a pause."""
import json,sys,numpy as np,soundfile as sf
from pathlib import Path
F,D=Path(sys.argv[1]),Path(sys.argv[2])
plan=json.load(open(F/'plan.json')); new=json.load(open(F/'ix/manifest.json'))['items']
man=json.load(open(D/'manifest.json')); W=json.load(open(D/'words.json'))
read=lambda f:(lambda a,sr:(a if a.ndim==1 else a.mean(1),sr))(*sf.read(f))
def pauses(a,sr,q=.012,least=.07):
    h=sr//100; e=np.array([np.abs(a[i:i+h]).max() for i in range(0,len(a)-h+1,h)])<q; r=[];st=None
    for i,x in enumerate(list(e)+[False]):
        if x and st is None: st=i
        if not x and st is not None:
            if (i-st)/100>=least: r.append((st/100,i/100))
            st=None
    return r
def speech(a,sr):
    loud=np.where(np.abs(a)>.015)[0]; return a[max(0,loud[0]-sr//50):loud[-1]+sr//12]
rms=lambda a:np.sqrt(np.mean(a[np.abs(a)>.02]**2))
for id in {p['id'] for p in plan}:
    f=D/(id+'.wav'); a,sr=read(f); w=W[id]; info=sf.info(f); ps=pauses(a,sr)+pauses(a,sr,.03,.2)+pauses(a,sr,.06,.15); n0=len(a)/sr
    for p,n in sorted([(p,n) for p,n in zip(plan,new) if p['id']==id],key=lambda t:-t[0]['first']):
        def gap(t0,t1):   # the longest pause beside the boundary between two sentences
            c=[q for q in ps if q[1]>t0-.35 and q[0]<t1+.35]
            return max(c,key=lambda q:q[1]-q[0]) if c else None
        A=gap(w[p['first']-1][1],w[p['first']][0]) if p['first'] else (0,0)
        last=p['last']+1>=len(w); B=(n0,n0) if last else gap(w[p['last']][1],w[p['last']+1][0])
        if not A or not B: print('NO PAUSE',id[:6],p['text'][:50],A,B); continue
        b,s2=read(F/'ix'/n['file']); assert s2==sr
        old=a[int(A[1]*sr):int(B[0]*sr)]; b=speech(b,sr); b=b*min(1.4,max(.7,rms(old)/rms(b)))
        k=sr//200; b=b.copy(); b[:k]*=np.linspace(0,1,k); b[-k:]*=np.linspace(1,0,k)
        a=np.concatenate([a[:int(A[1]*sr)-sr//50 if p['first'] else 0],b,a[int(B[0]*sr)+(0 if last else sr//12):]])
        print(id[:6],f"{len(old)/sr:.1f}s -> {len(b)/sr:.1f}s pauses {A[1]-A[0]:.2f} {B[1]-B[0]:.2f}",p['text'][:50])
    sf.write(f,np.clip(a,-1,1),sr,subtype=info.subtype)
    next(x for x in man['items'] if x['id']==id)['duration']=round(len(a)/sr,3)
    W.pop(id)
(D/'manifest.json').write_text(json.dumps(man)); (D/'words.json').write_text(json.dumps(W))
