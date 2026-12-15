"""Count how each speaker phrases the Heller test in Khaya v. Cook County oral argument.

AND  = "dangerous and unusual" / "unusual and dangerous"
OR   = "dangerous or unusual" / "unusual or dangerous"
ANDOR= "and/or"
UD   = "unusually dangerous" (a different test: one quality, not two)
SELFFIX = a self-correction inside one breath (dash or restarted connector)
BOTH = both readings named back to back on purpose
Was: SWITCH = a self-correction inside one breath: "X and -- or Y", "dangerous and unusual or dangerous or unusual", etc.

Reads studio_next/public/data/turns.json.
Writes the same rows to stage-os/src/duTracker.json and studio_next/public/data/duTracker.json.
"""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
turns = json.load(open(ROOT / "studio_next/public/data/turns.json"))
W = r"(?:[\"“”]?\s*--\s*[\"“”]?|[\"“”]?\s+[\"“”]?|[\"“”]?,\s*[\"“”]?)"
PAT = re.compile(
    r"(?=(?P<whole>(?P<a>dangerous|unusual)(?:ness|ity)?" + W + r"(?P<c>and/or|and|or)" + W + r"(?:--\s*)?(?:(?P<b>unusual|dangerous)(?:ness|ity)?)\b"
    r"|(?P<ud>unusually\s+dangerous)))", re.I)
rows = []
for i, t in enumerate(turns):
    text = t["text"]
    hits = []          # (kind, start, end, matched)
    kept_end = -1      # end of the last counted phrase; overlapping bridges are not counted
    for m in PAT.finditer(text):
        whole = m.group("whole"); st = m.start(); en = st + len(whole)
        if m.group("ud"):
            hits.append(("UD", st, en, whole)); continue
        a, b, c = m.group("a").lower(), m.group("b").lower(), m.group("c").lower()
        k = {"and": "AND", "or": "OR", "and/or": "ANDOR"}[c]
        prev = [h for h in hits if h[0] in ("AND", "OR", "ANDOR")]
        if a == b:
            # Same word on both sides: the speaker restarted the connector ("dangerous -- or dangerous",
            # "dangerous and/or dangerous or unusual").  That is a self-correction, not a phrase.
            if k == "ANDOR":
                hits.append(("ANDOR", st, en, whole))
            elif ("--" in whole or prev) and prev and st - prev[-1][2] < 5 and k != prev[-1][0]:
                hits.append(("SELFFIX", prev[-1][1], en, f"{prev[-1][0]}->{k}: " + text[prev[-1][1]:en]))
            continue
        if st < kept_end:
            continue
        if prev and prev[-1][0] == "ANDOR" and st < prev[-1][2]:
            hits.append(("SELFFIX", prev[-1][1], en, f"ANDOR->{k}: " + text[prev[-1][1]:en]))
        hits.append((k, st, en, whole)); kept_end = en
    phrases = [h for h in hits if h[0] in ("AND", "OR")]
    for h1, h2 in zip(phrases, phrases[1:]):
        if h1[0] != h2[0] and h2[1] - h1[2] < 40:
            hits.append(("BOTH", h1[1], h2[2], f"{h1[0]}->{h2[0]}: " + text[h1[1]:h2[2]]))
    for kind, st, en, s_ in hits:
        rows.append({"speaker": t["speaker"], "time": round(t["start"], 2), "page_line": t.get("page_line"), "kind": kind,
                     "match": s_, "context": text[max(0, st - 100): en + 100]})
payload = json.dumps(rows, indent=1, ensure_ascii=False)
for rel in ("stage-os/src/duTracker.json", "studio_next/public/data/duTracker.json"):
    (ROOT / rel).write_text(payload)
from collections import Counter, defaultdict
tab = defaultdict(Counter)
for r in rows: tab[r["speaker"]][r["kind"]] += 1
print(f"{'speaker':14} AND  OR  AND/OR  UNUSUALLY-DANG  SELF-FIX  BOTH")
for s, c in sorted(tab.items(), key=lambda kv: -sum(kv[1].values())):
    print(f"{s:14} {c['AND']:3} {c['OR']:3} {c['ANDOR']:6} {c['UD']:14} {c['SELFFIX']:8} {c['BOTH']:4}")
for kind in ("SELFFIX", "BOTH", "ANDOR"):
    print(kind + ":")
    for r in rows:
        if r["kind"] == kind: print(" ", r["speaker"], r["time"], r["page_line"], "|", r["context"][:300].replace("\n", " "))
