"""Extract outside parts of the M4 display model. Internal action parts are never read."""
import sys; sys.path.insert(0,'.')
from swx import streams; from swmesh import faces,tris
import numpy as np, os, pickle, xml.etree.ElementTree as ET
D=os.environ.get('AR15_CAD_DIR', os.path.expanduser('~/GFiles/AR/AR15 Complete'))+'/'
G={'lower':['AR-15A3 LOWER','TRIGGER GUARD','TRIGGER','MAG RELEASE BUTTON','SLIDE RELEASE','SAFETY SWITCH','REAR PIVOT PIN','FRONT PIVOT PIN'],
'upper':['M4-upper receiver','AR15-foward assist','AR15-charging handle','AR15-charge handle latch','AR15-eject port cover'],
'barrel':['M4-barrel','AR15-barrel nut','AR15-front sight','AR15-front sight post','AR15-sling swivel','FRONT STOCK RELEASE'],
'muzzle':['AR15-flash hider 2'],'shroud':['M4-handguard half','M4-handguard cap'],
'stock':['AR15-main stock','STOCK LATCH','AR15-stock swivel1'],'tube':['BUFFER TUBE','BUFFER TUBE NUT'],
'grip':['Grip'],'magazine':['AR15-magazine shell','AR15-floor plate']}
want={n:g for g,l in G.items() for n in l}
files={f.rsplit('.',1)[0].lower():f for f in os.listdir(D) if f.lower().endswith('.sldprt')}
q='{http://www.solidworks.com/sw2003/schema}'
def tree(f,key):
    r=ET.fromstring(streams(D+f)['swXmlContents/COMPINSTANCETREE']); M={m.get('id'):m for m in r.iter(q+'swModel')}
    top=[m for m in M.values() if m.get('swName')==key][-1]; tops=[m for m in M.values() if m.get('swName')==key and m.find(q+'swReference') is not None]
    return M,tops[0]
cache={}
def mesh(n):
    if n not in cache:
        V=[];N=[];T=[];o=0
        for _,v,nm,s in faces(streams(D+files[n.lower()])['Contents/DisplayLists']):
            t=np.array(tris(s),int).reshape(-1,3); V.append(v); T.append(t+o); o+=len(v)
        cache[n]=(np.vstack(V).astype(float),np.vstack(T)) if V else None
    return cache[n]
out={}
def walk(M,m,X):
    for c in m.findall(q+'swReference'):
        A=np.array([float(x) for x in c.get('swTransform').split()]).reshape(4,4)@X; n=c.get('swName'); k=M.get(c.get('swModelRef'))
        sub=k is not None and k.find(q+'swReference') is not None
        if n=='AR15 -Magazine' and not sub:
            M2,t=tree('AR15 -Magazine.SLDASM','AR15 -Magazine'); walk(M2,t,A); continue
        if sub: walk(M,k,A)
        elif n in want:
            r=mesh(n)
            if r is None: print('no mesh',n); continue
            v=np.c_[r[0],np.ones(len(r[0]))]@A; out.setdefault(want[n],[]).append((n,v[:,:3],r[1]))
M,t=tree('COLT AR-15A3.SLDASM','COLT AR-15A3'); walk(M,t,np.eye(4))
for g,l in out.items():
    V=np.vstack([v for _,v,_ in l]); print(g,[n for n,*_ in l],sum(len(t) for *_,t in l),V.min(0).round(3),V.max(0).round(3))
pickle.dump(out,open('sw/m4.pkl','wb'))
print('missing',[n for n in want if not any(n==x[0] for l in out.values() for x in l)])
