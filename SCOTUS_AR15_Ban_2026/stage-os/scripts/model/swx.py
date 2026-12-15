import zlib,struct,sys
def streams(f):
    d=open(f,'rb').read(); out={}; i=0
    while (i:=d.find(b'\x14\x00\x06\x00\x08\x00',i))>=0:
        try:
            comp,unc,nl=struct.unpack('<III',d[i+14:i+26])
            if 0<nl<200:
                nm=bytes(((b<<4)|(b>>4))&255 for b in d[i+26:i+26+nl]).decode('latin1')
                u=zlib.decompressobj(-15).decompress(d[i+26+nl:i+26+nl+comp])
                if len(u)==unc and unc: out.setdefault(nm,u)
        except Exception: pass
        i+=6
    return out
