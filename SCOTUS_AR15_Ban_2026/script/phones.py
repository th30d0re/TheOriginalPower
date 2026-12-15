"""Print the sounds in recorded takes, to catch what a transcript hides: phones.py <folder with manifest.json> [id prefix]"""
import json,sys,soundfile as sf,torch
from huggingface_hub import hf_hub_download
from scipy.signal import resample_poly
from transformers import Wav2Vec2FeatureExtractor,Wav2Vec2ForCTC
R='facebook/wav2vec2-lv-60-espeak-cv-ft'
V={i:p for p,i in json.load(open(hf_hub_download(R,'vocab.json',local_files_only=True))).items()}
F=Wav2Vec2FeatureExtractor.from_pretrained(R,local_files_only=True); M=Wav2Vec2ForCTC.from_pretrained(R,local_files_only=True).eval()
def phones(a,sr):
    a=resample_poly(a if a.ndim==1 else a.mean(1),16000,sr).astype('float32')
    with torch.no_grad(): ids=M(F(a,sampling_rate=16000,return_tensors='pt').input_values).logits[0].argmax(-1).tolist()
    return [V[i] for k,i in enumerate(ids) if (k==0 or i!=ids[k-1]) and V[i] not in('<pad>','<s>','</s>','<unk>')]
if __name__=='__main__':
    for x in json.load(open(sys.argv[1]+'/manifest.json'))['items']:
        if len(sys.argv)>2 and not x['id'].startswith(sys.argv[2]): continue
        a,sr=sf.read(sys.argv[1]+'/'+x['file']); print(x['text'][:60]); t=0
        while t<len(a)/sr-.3: print(f'  {t:5.1f}',' '.join(phones(a[int(t*sr):int((t+3)*sr)],sr))); t+=2.5
