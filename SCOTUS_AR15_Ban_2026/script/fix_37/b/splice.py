"""Second pass at 23:24: the new "ban removes" sentence. Run once, after ../splice.py and interjection_words.py.
The quiet hiss after "removes" is the final s. The old join had it twice, which was the stutter. Keep it once."""
import json, numpy as np, soundfile as sf
D='studio_next/public/interjections/'
W,man,P=(json.load(open(D+f+'.json')) for f in('words','manifest','peaks'))
def read(f):
    a,sr=sf.read(f); return (a if a.ndim==1 else a.mean(1)),sr
def fade(b,sr):
    b=b.copy(); k=sr//100; b[:k]*=np.linspace(0,1,k); b[-k:]*=np.linspace(1,0,k); return b
rms=lambda a:np.sqrt(np.mean(a[np.abs(a)>.02]**2))
def save(id,a,sr):
    f=D+id+'.wav'; sf.write(f,np.clip(a,-1,1),sr,subtype=sf.info(f).subtype)
    x=next(x for x in man['items'] if x['id']==id); print(id[:6],x['duration'],'->',round(len(a)/sr,3)); x['duration']=round(len(a)/sr,3); W.pop(id,None); P.pop(id,None)
I='e3c9ff176ed3bafe'; a,sr=read(D+I+'.wav'); h=sr//100
w=next(x for x in man['items'] if x['id']==I)['text'].split(); i=next(k for k in range(len(w)) if w[k:k+2]==['The','only'])
t=W[I][i][0]; quiet=[k for k in range(int((t-.4)*100),int((t+.9)*100)) if np.abs(a[k*h:k*h+h]).max()<.012]
best=[];run=[]
for k in quiet:
    run=run+[k] if run and k==run[-1]+1 else [k]
    if len(run)>len(best): best=run
s,e=best[0]/100,(best[-1]+1)/100; print('pause before',s,e)
b,s2=read('script/fix_37/b/ix/'+next(x['file'] for x in json.load(open('script/fix_37/b/ix/manifest.json'))['items'] if x['id'].startswith('aea72f'))); assert s2==sr
b=b[int(3.375*sr):int(9.14*sr)]; old=a[int(e*sr):int(43.86*sr)]; b=b*min(1.4,max(.7,rms(old)/rms(b)))
save(I,np.concatenate([a[:int((e-.03)*sr)],fade(b,sr),np.zeros(int(.4*sr)),a[int(44.42*sr):]]),sr)
for f,j in(('words',W),('manifest',man),('peaks',P)): json.dump(j,open(D+f+'.json','w'),ensure_ascii=False)
