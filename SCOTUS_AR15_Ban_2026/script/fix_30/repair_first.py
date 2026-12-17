"""The splice cut "First," from bfc0101d. Put it back from the line as it was before the splice: repair_first.py <old wav>"""
import json,sys,numpy as np,soundfile as sf
D='studio_next/public/interjections/'; I='bfc0101d676e1323'
o,sr=sf.read(sys.argv[1]); a,s2=sf.read(D+I+'.wav'); info=sf.info(D+I+'.wav'); assert sr==s2
a=np.concatenate([a[:int(19.48*sr)],o[int(19.35*sr):int(20.10*sr)],a[int(19.48*sr):]])
sf.write(D+I+'.wav',a,sr,subtype=info.subtype)
m=json.load(open(D+'manifest.json')); next(x for x in m['items'] if x['id']==I)['duration']=round(len(a)/sr,3); json.dump(m,open(D+'manifest.json','w'),ensure_ascii=False)
for f in('words.json','peaks.json'):
    w=json.load(open(D+f)); w.pop(I); json.dump(w,open(D+f,'w'))
