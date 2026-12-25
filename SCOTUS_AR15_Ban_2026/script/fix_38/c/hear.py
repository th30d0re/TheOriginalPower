"""What Whisper hears in each new take, without hints: hear.py"""
import json, soundfile as sf, mlx_whisper
from scipy.signal import resample_poly
F='script/fix_38/c/ix/'
for i in json.load(open(F+'manifest.json'))['items']:
    a,sr=sf.read(F+i['file']); a=a if a.ndim==1 else a.mean(1)
    r=mlx_whisper.transcribe(resample_poly(a,16000,sr).astype('float32'),path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en',word_timestamps=True,condition_on_previous_text=False)
    print(i['id'][:6],i['duration'],' '.join(f"{w['word'].strip()}({w['probability']:.2f}@{w['start']:.2f}-{w['end']:.2f})" for g in r['segments'] for w in g['words']))
