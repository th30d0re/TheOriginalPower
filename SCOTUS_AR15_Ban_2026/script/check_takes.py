"""Check recorded takes against their text: check_takes.py <ix folder> ... Prints only the words that differ, plus how the take ends."""
import difflib, json, re, sys
import mlx_whisper, numpy as np, soundfile as sf
w = lambda s: re.findall(r"[a-z']+", re.sub(r'(?<=[a-z])-(?=[a-z])', ' ', s.lower()).replace('semi automatic', 'semiautomatic'))
NUM = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen fifteens sixteen sixteens seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million point and eighties s th'.split())
for folder in sys.argv[1:]:
    for i in json.load(open(folder + '/manifest.json'))['items']:
        f = f"{folder}/{i['file']}"
        r = mlx_whisper.transcribe(f, path_or_hf_repo='mlx-community/whisper-large-v3-turbo', condition_on_previous_text=False, temperature=0.0)
        a, b = w(i['text']), w(r['text'])
        d = [(' '.join(a[p:q]), ' '.join(b[k:l])) for op, p, q, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if op != 'equal']
        d = [(x, y) for x, y in d if not (set(x.split()) | set(y.split())) <= NUM]
        x, sr = sf.read(f); x = x.mean(1) if x.ndim > 1 else x
        loud = np.where(np.abs(x) > .02)[0]; end = loud[-1] / sr if len(loud) else 0
        print(f"{i['at']:8.2f} {i['id'][:6]} {i['duration']:5.1f}s sound ends {end:5.1f}s | {i['text'][:38]} | {d[:14]}", flush=True)
