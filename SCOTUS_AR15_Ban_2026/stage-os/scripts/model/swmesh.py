import re,struct,numpy as np
PAT=re.compile(rb'\x04\x00\x00\x00(....)(....)(....)',re.S)
def faces(b,start=0,end=None):
    """Yield (offset, verts Nx3, normals Nx3, strips) from a SolidWorks display list."""
    end=end or len(b); o=start
    V=re.compile(rb'\x0c\x00\x00\x00....\x02\x00\x00\x00(....)',re.S)
    while True:
        m=V.search(b,o,end)
        if not m: return
        n=struct.unpack('<I',m.group(1))[0]; p=m.end()
        if not 3<=n<2000000 or p+n*12>end: o=m.start()+1; continue
        # strips array sits just before
        ok=None
        for k in range(1,min(n//3+2,60000)):
            q=m.start()-4*k-16
            if q<start: break
            h=struct.unpack_from('<IIII',b,q)
            if h[0]==4 and h[3]==k and h[2]==2:
                s=np.frombuffer(b,'<u4',k,q+16)
                if s.sum()==n: ok=s; break
        if ok is None: o=m.start()+1; continue
        v=np.frombuffer(b,'<f4',n*3,p).reshape(-1,3); o=p+n*12
        nm=None; m2=V.match(b,o)
        if m2 and struct.unpack('<I',m2.group(1))[0]==n: nm=np.frombuffer(b,'<f4',n*3,m2.end()).reshape(-1,3); o=m2.end()+n*12
        yield m.start(),v,nm,ok
def tris(strips):
    out=[];i=0
    for s in strips:
        s=int(s)
        for k in range(s-2): out.append((i+k,i+k+1,i+k+2) if k%2==0 else (i+k+1,i+k,i+k+2))
        i+=s
    return out
