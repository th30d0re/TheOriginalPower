"""Fix the three lines at 23:24. Every join sits in a pause and the pause itself is made silent, so no scrap of an old take stays. splice.py <take id for 86255dc3>"""
import json, sys, numpy as np, soundfile as sf
D='studio_next/public/interjections/'; F='script/fix_37/ix/'
new=json.load(open(F+'manifest.json'))['items']; W=json.load(open(D+'words.json')); man=json.load(open(D+'manifest.json')); P=json.load(open(D+'peaks.json'))
def read(f):
    a,sr=sf.read(f); return (a if a.ndim==1 else a.mean(1)),sr
def edges(a,sr,t0,t1,lim=.012):
    """last loud time before and first loud time after the quietest stretch between t0 and t1"""
    h=sr//100; q=[k for k in range(int(t0*100),int(t1*100)) if np.abs(a[k*h:(k+1)*h]).max()<lim]
    best=[];run=[]
    for k in q:
        run=run+[k] if run and k==run[-1]+1 else [k]
        if len(run)>len(best): best=run
    return best[0]/100,(best[-1]+1)/100
def fade(b,sr):
    b=b.copy(); k=sr//100; b[:k]*=np.linspace(0,1,k); b[-k:]*=np.linspace(1,0,k); return b
def tight(b,sr):
    l=np.where(np.abs(b)>.015)[0]; return b[max(0,l[0]-sr//50):l[-1]+sr//16]
rms=lambda a:np.sqrt(np.mean(a[np.abs(a)>.02]**2)); hush=lambda s,sr:np.zeros(int(s*sr))
def save(id,a,sr,text):
    f=D+id+'.wav'; sf.write(f,np.clip(a,-1,1),sr,subtype=sf.info(f).subtype)
    x=next(x for x in man['items'] if x['id']==id); print(id[:6],x['duration'],'->',round(len(a)/sr,3)); x['duration']=round(len(a)/sr,3); x['text']=text(x['text']); W.pop(id,None); P.pop(id,None)
def opening(id,b,t0,t1,text):
    """swap everything before the pause in t0..t1 for take b"""
    a,sr=read(D+id+'.wav'); s,e=edges(a,sr,t0,t1); old=a[:int(s*sr)]; b=tight(b,sr); b=b*min(1.4,max(.7,rms(old)/rms(b)))
    print('  pause',s,e); save(id,np.concatenate([fade(b,sr),hush(e-s-.02,sr),a[int((e-.02)*sr):]]),sr,text)
take={n['id'][:6]:n for n in new}
b,sr=read(F+new[0]['file']); opening('bd582e0e4c8b68ba',b,6.6,7.5,lambda t:t.replace('Stop right on that sentence','Let\'s stop right on that sentence',1))
n=take[sys.argv[1][:6]]; b,sr=read(F+n['file'])
if n is new[1]: opening('86255dc316b8e097',b,1.6,2.8,lambda t:t)
else: opening('86255dc316b8e097',b,11.0,12.5,lambda t:t)
I='e3c9ff176ed3bafe'; a,sr=read(D+I+'.wav')
s,e=edges(a,sr,45.9,47.3); s2,e2=edges(a,sr,1.2,2.6); last=46.20; first=47.09
print('  after removes',s,e,'opening',s2,e2)
save(I,np.concatenate([a[int((e2-.02)*sr):int(last*sr)],hush(.55,sr),a[int(first*sr):]]),sr,lambda t:t.replace("Let's stop right on that sentence. Now let's",'Now let\'s',1))
json.dump(man,open(D+'manifest.json','w'),ensure_ascii=False); json.dump(W,open(D+'words.json','w')); json.dump(P,open(D+'peaks.json','w'))
