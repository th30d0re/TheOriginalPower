"""Hear each citizen take: phonemes at the word, for both spellings."""
import json, re, tempfile
from pathlib import Path
import soundfile as sf
from scriptcast.tools.stutter_check import recognize_file
D = Path('script/fix_39/c/ix'); plan = json.load(open('script/fix_39/c/plan.json')); out = []
for i in json.load(open(D / 'manifest.json'))['items']:
    n = round(i['at']) if isinstance(i['at'], (int, float)) else int(re.sub(r'\D', '', str(i['at'])))
    ph, at = recognize_file(D / i['file']); s = ' '.join(ph)
    p = next(x for x in plan if x['n'] == n)
    hits = re.findall(r's ɪ [td] ɪ (\S) ?\S?', s); out.append({**p, 'file': i['file'], 'dur': i['duration'], 'z': hits})
    if p['line'] == 'aaa426': print(s)
    print(n, p['line'], i['duration'], hits, [s[max(0, m.start() - 6):m.end() + 16] for m in re.finditer(r's ɪ [td] ɪ', s)] or s)
json.dump(out, open('script/fix_39/c/heard.json', 'w'), indent=1)
