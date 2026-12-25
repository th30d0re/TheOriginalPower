#!/usr/bin/env python3
"""How each spoken line looks on screen: digits where the script spells a number out for the voice.

Writes public/interjections/display.json: {line id: [one string per spoken word]}. Words that join into one
number ("twenty twenty-six" -> "2026") leave empty strings behind, so the word timing still lines up.

Screen rules:
  - Cardinals -> digits, including inside hyphenated compounds (day-one -> day-1, step-two -> step-2).
  - Ordinals stay English words (first step, Fourteenth Amendment, nineteenth-century), except a day
    after a month name (December second -> December 2), which is a calendar numeral.
  - FIXED entries cover calibers, citations, and Roman/model names (Heller II, .22 LR, 5.56).
"""
import json, re, sys
from pathlib import Path

D = Path(__file__).resolve().parents[1] / "public/interjections"
UNITS = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split())} | {"oh": 0, "aught": 0}
TENS = {w: 10 * i for i, w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split(), 2)}
DECADES = {"twenties": 20, "thirties": 30, "forties": 40, "fifties": 50, "sixties": 60, "seventies": 70, "eighties": 80, "nineties": 90}
ORD = {w: i for i, w in enumerate("tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth".split(), 10)}
DAYS = {w: i for i, w in enumerate("first second third fourth fifth sixth seventh eighth ninth".split(), 1)} | ORD
NUM = "|".join(sorted([*UNITS, *TENS, "hundred", "thousand", "million", "billion", "point", *DECADES], key=len, reverse=True))
RUN = re.compile(rf"\b(?:{NUM})(?:[ -](?:{NUM}))*\b", re.I)
MONTH = "January|February|March|April|May|June|July|August|September|October|November|December"

# Names and citations that follow their own style.
FIXED = [
    (r"\bfive-five-six\b", "5.56"), (r"\btwo-two-three\b", ".223"), (r"\bthirty-aught-six\b", ".30-06"), (r"\bthree-fifty Legend", ".350 Legend"), (r"\bthree-hundred Blackout", ".300 Blackout"),
    (r"\btwenty-two long rifle", ".22 LR"), (r"\bpoint three-five-seven to point five-one-five", ".357 to .515"),
    (r"\bfive-point-seven\b", "5.7"), (r"\bFive-Seven\b", "Five-Seven"), (r"\bMini-fourteen five-F", "Mini-14 5F"), (r"\bfive-F\b", "5F"),
    (r"\bM-fourteen slash twenty-C-F", "M-14/20CF"), (r"\bM-one\b", "M1"), (r"\bPS-ninety\b", "PS90"), (r"\bP-ninety\b", "P90"),
    (r"\bType Three-A", "Type IIIA"), (r"\bType Three\b", "Type III"), (r"\bType Four\b", "Type IV"), (r"\bHeller Two\b", "Heller II"),
    (r"\bnine twenty-two g nine", "922(g)(9)"), (r"\bnine twenty-two g eight", "922(g)(8)"), (r"\bg eight\b", "(g)(8)"), (r"\bg nine\b", "(g)(9)"),
    (r"\bfifty-four dash two-twelve and two-thirteen", "54-212 and 213"), (r"\bfifty-three dash two-oh-two-d\b", "53-202d"),
    (r"\btwo eighteen forty-nine\b", "2 1849"), (r"\bnineteen sixty-three to sixty-four", "1963 to 1964"),
    (r"\bthree quarters\b", "3/4"), (r"\btwo fifths\b", "2/5"), (r"\bOne Big Beautiful Bill", "One Big Beautiful Bill"), (r"\bfrom two hundred dollars to zero", "from $200 to $0"),
    (r"\b[Tt]wo hundred dollars?\b", "$200"), (r"\btwo-hundred-dollar", "$200"),
    (r"\bnine-millimeter", "9-millimeter"), (r"\bone-year\b", "1-year"), (r"\bfifteens\b", "15s"), (r"\bsixteens\b", "16s"),
    # "one" as a pronoun stays a word: "some who want one", "harms no one".
    *((rf"\b{w} one\b(?!-)", f"{w} one") for w in ("want", "this", "Every", "buys", "uses", "no", "own", "afford", "single")),
]


def plain(words):
    """Standard cardinal, or None."""
    total = cur = 0
    for w in words:
        if w in UNITS: cur += UNITS[w]
        elif w in TENS: cur += TENS[w]
        elif w == "hundred": cur = (cur or 1) * 100
        elif w in ("thousand", "million", "billion"):
            total += (cur or 1) * {"thousand": 10**3, "million": 10**6, "billion": 10**9}[w]; cur = 0
    return total + cur


def pairs(words):
    """'six twenty-seven' -> [6, 27]: the groups people read aloud."""
    out, i = [], 0
    while i < len(words):
        w = words[i]
        if w in TENS and i + 1 < len(words) and 0 < UNITS.get(words[i + 1], 0) < 10 and words[i + 1] != "oh": out.append(TENS[w] + UNITS[words[i + 1]]); i += 2
        elif w in ("oh", "aught") and i + 1 < len(words): out.append("0%d" % UNITS[words[i + 1]]); i += 2
        else: out.append(TENS.get(w, UNITS.get(w))); i += 1
    return out


def number(run):
    words = re.split(r"[ -]", run.lower())
    if words[-1] in DECADES:
        n = DECADES[words[-1]]
        return f"{plain(words[:-1])}{n}s" if len(words) > 1 else f"’{n}s"
    if "point" in words:
        k = words.index("point")
        if k == len(words) - 1: return None
        head = plain(words[:k]) if k else 0
        return f"{head}." + "".join(str(p) for p in pairs(words[k + 1:]))
    if words == ["oh"]:
        return None
    if words == ["one"]:
        return "1"
    if words == ["zero"]:
        return "0"
    if set(words) <= {"thousand", "million", "billion", "hundred"} and len(words) == 1: return None
    if words[-1] in ("million", "billion") and len(words) > 1: return f"{plain(words[:-1])} {words[-1]}"
    if "hundred" in words or "thousand" in words:
        n = plain(words)
        return str(n) if 2000 <= n <= 2035 else f"{n:,}"
    return "".join(str(p) for p in pairs(words))


def screen(text):
    """(spoken words, what the screen shows for each)."""
    edits = []
    free = lambda a, b: all(b <= s or a >= e for s, e, _ in edits)
    for pat, rep in FIXED:
        for m in re.finditer(pat, text):
            if free(*m.span()): edits.append((*m.span(), rep))
    # Calendar day after a month -> digit. Other ordinals stay words.
    for m in re.finditer(rf"(?:{MONTH}) ({'|'.join(DAYS)})\b(?! Amendment)", text):
        if free(*m.span(1)): edits.append((*m.span(1), str(DAYS[m[1]])))
    for m in RUN.finditer(text):
        if free(*m.span()) and (r := number(m[0])) is not None: edits.append((*m.span(), r))
    toks = [m.span() for m in re.finditer(r"\S+", text)]
    out = [text[a:b] for a, b in toks]
    groups = []
    for a, b, rep in sorted(edits):
        i = next(k for k, t in enumerate(toks) if t[1] > a); j = max(k for k, t in enumerate(toks) if t[0] < b)
        if groups and groups[-1][0] <= i <= groups[-1][1]: groups[-1][1] = max(j, groups[-1][1]); groups[-1][2].append((a, b, rep))
        else: groups.append([i, j, [(a, b, rep)]])
    for i, j, es in groups:
        s, pos = "", toks[i][0]
        for a, b, rep in es: s += text[pos:a] + rep; pos = b
        parts = (s + text[pos : toks[j][1]]).split(" "); n = j - i + 1
        if len(parts) > n: parts = parts[: n - 1] + [" ".join(parts[n - 1 :])]
        out[i : j + 1] = [""] * n
        for k, p in enumerate(parts): out[i + k * n // len(parts)] = p
    return [text[a:b] for a, b in toks], out


def write():
    items = json.loads((D / "manifest.json").read_text())["items"]
    (D / "display.json").write_text(json.dumps({x["id"]: screen(x["text"])[1] for x in items}, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    if "--show" in sys.argv:
        seen = set()
        for x in json.loads((D / "manifest.json").read_text())["items"]:
            a, b = screen(x["text"]); i = 0
            assert len(a) == len(b)
            while i < len(a):
                if a[i] != b[i]:
                    j = i
                    while j + 1 < len(a) and a[j + 1] != b[j + 1]: j += 1
                    s = " ".join(a[i : j + 1]) + " => " + " ".join(filter(None, b[i : j + 1]))
                    if s not in seen: seen.add(s); print(s, end=" | ")
                    i = j
                i += 1
    write()
