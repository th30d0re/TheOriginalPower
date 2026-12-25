import json,numpy as np,soundfile as sf
F='script/fix_37/b/ix/'
for i in json.load(open(F+'manifest.json'))['items']:
    a,sr=sf.read(F+i['file']);a=a if a.ndim==1 else a.mean(1);h=sr//50
    print(i['id'][:6],' '.join(f"{k*.02:.2f}:{int(1000*np.abs(a[k*h:k*h+h]).max())}" for k in range(len(a)//h)))
