"""Check long takes in short pieces cut at pauses, because one full pass can skip or loop: check.py [id prefix ...]"""
import difflib,json,re,sys,numpy as np,soundfile as sf,mlx_whisper
from scipy.signal import resample_poly
F='studio_next/public/interjections/'
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand percent dollar dollars'.split()
norm=lambda t:[w for w in re.findall("[a-z]+",t.lower().replace("'",'').replace('’','')) if w not in U]
for i in json.load(open(F+'manifest.json'))['items']:
    if len(sys.argv)>1 and not any(i['id'].startswith(p) for p in sys.argv[1:]): continue
    a,sr=sf.read(F+i['file']); a=a if a.ndim==1 else a.mean(1); h=int(.05*sr)
    e=np.array([np.sqrt(np.mean(a[k:k+h]**2)) for k in range(0,len(a)-h,h)])
    cuts=[0];t=0
    while len(a)/sr-t>22:
        lo,hi=int((t+12)/.05),int((t+20)/.05); w=np.convolve(e,np.ones(5)/5,'same')[lo:hi]; t=(lo+int(w.argmin()))*.05; cuts.append(t)
    cuts.append(len(a)/sr); text=''
    for x,y in zip(cuts,cuts[1:]):
        s=resample_poly(a[int(x*sr):int(y*sr)],16000,sr).astype('float32')
        text+=' '+mlx_whisper.transcribe(s,path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en',condition_on_previous_text=False,initial_prompt='Sotomayor, Prelogar, Sauer, Bruen, Colfax, Cruikshank.')['text'].strip()
    A,B=norm(i['text']),norm(text); m=difflib.SequenceMatcher(None,A,B,autojunk=False)
    print('##',i['id'][:8],i['duration'],round(m.ratio(),3))
    for op,p,q,r,s in m.get_opcodes():
        if op!='equal': print('   ',op,A[max(0,p-2):q+2],'->',B[max(0,r-2):s+2])
    print('   ',' '.join(re.findall(r'[^ ]*\d[^ ]*',text)))
