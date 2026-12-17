import json,re,mlx_whisper
F='script/fix_30/'
p=json.load(open(F+'plan.json')); n=json.load(open(F+'ix/manifest.json'))['items']
norm=lambda s:re.sub(r"[^a-z' ]","",s.lower().replace('-',' ').replace('—',' ')).split()
bad=0
for q,x in zip(p,n):
    assert x['text'].strip()==q['new'].strip(),(x['text'],q['new'])
    h=mlx_whisper.transcribe(F+'ix/'+x['file'],path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en')['text']
    a,b=norm(q['new']),norm(h)
    print(x['duration'],'|',h.strip())
    if a[:3]!=b[:3] or abs(len(a)-len(b))>2:
        bad+=1; print('CHECK',x['id'][:6],'|',q['new'],'|',h.strip())
print('flagged',bad,'of',len(p))
