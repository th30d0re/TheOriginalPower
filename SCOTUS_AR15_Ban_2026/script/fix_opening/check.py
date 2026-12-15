import json,re,mlx_whisper
F='script/fix_opening/'
p=json.load(open(F+'plan.json')); n=json.load(open(F+'ix/manifest.json'))['items']
norm=lambda s:re.sub(r"[^a-z' ]","",s.lower().replace('-',' ').replace('—',' ')).split()
bad=0
for q,x in zip(p,n):
    pass
    h=mlx_whisper.transcribe(F+'ix/'+x['file'],path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en')['text']
    a,b=norm(q['new']),norm(h)
    if True:
        print('HEARD',x['id'][:6],'|',q['new'],'|',h.strip())
print('flagged',bad,'of',len(p))
