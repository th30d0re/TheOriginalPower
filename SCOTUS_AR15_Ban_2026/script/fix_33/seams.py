import json,re,mlx_whisper,soundfile as sf,tempfile
D='studio_next/public/interjections/'
man={x['id']:x for x in json.load(open(D+'manifest.json'))['items']}; W=json.load(open(D+'words.json'))
p=json.load(open('script/fix_33/plan.json'))
norm=lambda s:re.sub(r"[^a-z ]","",s.lower().replace('-',' ').replace('—',' ').replace("'",'')).split()
num={'1893':'eighteen ninety three','1994':'nineteen ninety four','1925':'nineteen twenty five','1934':'nineteen thirty four','2027':'twenty twenty seven','200,000':'two hundred thousand','M16':'m sixteen','14':'fourteen','19':'nineteen','91':'ninety one','3D':'three d','2':'two','-':' '}
bad=0
for q in p:
    T=man[q['id']]['text'].split(); N=q['new'].split()
    k=[i for i in range(len(T)) if T[i:i+len(N)]==N][0]; w=W[q['id']]
    a,sr=sf.read(D+q['id']+'.wav'); t0=max(0,w[k][0]-1.2); t1=min(len(a)/sr,w[k+len(N)-1][1]+1.2)
    f=tempfile.mktemp(suffix='.wav'); sf.write(f,a[int(t0*sr):int(t1*sr)],sr)
    h=mlx_whisper.transcribe(f,path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en',initial_prompt='Justice Sotomayor, Prelogar, Kagan.')['text']
    for d,s in num.items(): h=h.replace(d,s)
    hw=' '.join(norm(h)); nw=norm(q['new'])
    ok=' '.join(nw[:3]) in hw and ' '.join(nw[-2:]) in hw
    print('  ',h.strip())
    if not ok: bad+=1; print('SEAM',q['id'][:6],f'{t0:.1f}','|',q['new'][:60],'|',h.strip()[:160])
print('seam flags',bad,'of',len(p))
