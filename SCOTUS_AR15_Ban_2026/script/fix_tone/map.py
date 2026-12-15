"""Map tone_audit.md rows to installed sentences. Prints id6:word args; writes rows.json."""
import json,re
from pathlib import Path
B=Path(__file__).resolve().parents[2]
m=json.load(open(B/'studio_next/public/interjections/manifest.json'))['items']
rows=[]
for L in open(B/'script/new_thoughts/tone_audit.md'):
    c=[x.strip() for x in L.split('|')]
    if len(c)>8 and c[1].isdigit():
        rows.append({'n':int(c[1]),'id6':re.search(r'`(\w+)`',c[2]).group(1),'now':c[4],'new':c[5]})
args=[];bad=0
for r in rows:
    x=[i for i in m if i['id'].startswith(r['id6'])]
    assert len(x)==1,r
    T=x[0]['text'].split(); N=r['now'].split()
    hits=[k for k in range(len(T)) if T[k:k+len(N)]==N]
    if len(hits)!=1: print('MISS',r['n'],len(hits),r['now'][:50]); bad+=1; continue
    r['id']=x[0]['id']; r['word']=hits[0]; args.append(f"{r['id6']}:{hits[0]}")
json.dump(rows,open(B/'script/fix_tone/rows.json','w'),indent=1)
print(len(rows),'rows',bad,'missing'); print(' '.join(args))
