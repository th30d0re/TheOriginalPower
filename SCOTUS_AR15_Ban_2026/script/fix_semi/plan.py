"""Sentences to re-record: plan.py <out folder> [id6:word ...]. Writes plan.json and batch.md. Without words, every sentence that says "semiautomatic" the old way."""
import json,re,sys
from pathlib import Path
R=Path(__file__).resolve().parents[2]/'studio_next/public/interjections'
m=json.load(open(R/'manifest.json'))['items']; w=json.load(open(R/'words.json'))
ok={('1f6d4d',19.58),('bc670e',14.24),('bc670e',16.42),('f52c50',66.12),('19bc66',66.84)}
out=Path(sys.argv[1]); out.mkdir(exist_ok=True); extra=[a.split(':') for a in sys.argv[2:]]
plan=[]
for x in m:
    T=x['text'].split(); s=0
    for i,t in enumerate(T):
        if re.search(r'[.!?]["”’)]*$',t) and not re.match(r'^(v|vs|U\.S|No|Mr|Ms|Dr)\.$',t):
            if extra: bad=any(x['id'].startswith(a) and s<=int(k)<=i for a,k in extra)
            else: bad=any(re.search('semi',T[k],re.I) and (x['id'][:6],w[x['id']][k][0]) not in ok for k in range(s,i+1))
            if bad: plan.append({'id':x['id'],'first':s,'last':i,'text':' '.join(T[s:i+1])})
            s=i+1
(out/'plan.json').write_text(json.dumps(plan,indent=1))
(out/'batch.md').write_text('\n\n'.join(f"<!-- NEW at={n+1} -->\nEmmanuel Theodore (00:{n:02d})\n{p['text']}" for n,p in enumerate(plan))+'\n')
print(len(plan))
