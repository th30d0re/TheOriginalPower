"""Check the words on both sides of every splice, which seams.py does not: neighbours.py <plan.json> ..."""
import json,re,sys,mlx_whisper,soundfile as sf,tempfile
D='studio_next/public/interjections/'
man={x['id']:x for x in json.load(open(D+'manifest.json'))['items']}; W=json.load(open(D+'words.json'))
for pl in sys.argv[1:]:
    for q in json.load(open(pl)):
        T=man[q['id']]['text'].split(); N=q['new'].split(); w=W[q['id']]; a,sr=sf.read(D+q['id']+'.wav')
        k=[i for i in range(len(T)) if T[i:i+len(N)]==N]
        if not k: print('LATER CHANGE',q['id'][:6],q['new'][:50]); continue
        for side,c in (('before',k[0]),('after',k[0]+len(N))):
            if c in (0,len(T)): continue
            lo,hi=max(0,c-7),min(len(T),c+7)
            f=tempfile.mktemp(suffix='.wav'); sf.write(f,a[int(max(0,w[lo][0]-.3)*sr):int((w[hi-1][1]+.3)*sr)],sr)
            h=mlx_whisper.transcribe(f,path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en')['text']
            print(q['id'][:6],side,'\n  WANT',' '.join(T[lo:c]),'|',' '.join(T[c:hi]),'\n  HEAR',h.strip())
