#!/usr/bin/env python3
"""Crop a passage of Paper/The_Original_Power.pdf to a PNG for on-screen book excerpts.

    python3 tools/book_excerpt.py <id> "<first words>" "<last words>" [--dpi 300] [--pad 14] [--vpad 5]

Finds the first page whose text contains <first words>, takes every line from the one that starts
the phrase through the line that ends <last words> (same page), and crops the text column across
those lines. Writes artifacts/book/<id>.png and artifacts/book/<id>.json (page, printed-page label,
source phrases, crop box in PDF points) so the scene can cite the page. Re-run after the PDF changes.
Matching ignores case, punctuation and whitespace, so hyphenation and ligatures in the PDF do not
break it.
"""
import argparse, json, re, subprocess, sys
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
PDF = ROOT / 'Paper' / 'The_Original_Power.pdf'
OUT = Path(__file__).resolve().parents[1] / 'artifacts' / 'book'
CACHE = OUT / '.bbox_cache.html'

norm = lambda s: re.sub(r'[^a-z0-9]', '', unescape(s).lower().replace('ﬁ', 'fi').replace('ﬂ', 'fl'))


def pages():
    if not CACHE.exists() or CACHE.stat().st_mtime < PDF.stat().st_mtime:
        OUT.mkdir(parents=True, exist_ok=True)
        subprocess.run(['pdftotext', '-bbox-layout', str(PDF), str(CACHE)], check=True)
    html = CACHE.read_text()
    for n, page in enumerate(re.findall(r'<page[^>]*>(.*?)</page>', html, re.S), start=1):
        lines = []
        for line in re.findall(r'<line[^>]*>(.*?)</line>', page, re.S):
            words = [(float(a), float(b), float(c), float(d), w) for a, b, c, d, w in
                     re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', line)]
            if words:
                lines.append(words)
        yield n, lines


def find(first, last):
    f, l = norm(first), norm(last)
    for n, lines in pages():
        text = [''.join(norm(w[4]) for w in ln) for ln in lines]
        joined = ''.join(text)
        i = joined.find(f)
        if i < 0:
            continue
        j = joined.find(l, i)
        if j < 0:
            sys.exit(f'page {n}: found the opening but not the closing phrase on the same page')
        j += len(l) - 1
        starts, pos = [], 0
        for t in text:
            starts.append(pos); pos += len(t)
        a = max(k for k, s in enumerate(starts) if s <= i)
        b = max(k for k, s in enumerate(starts) if s <= j)
        sel = [w for ln in lines[a:b + 1] for w in ln]
        allw = [w for ln in lines for w in ln]
        return n, (min(w[0] for w in allw), min(w[1] for w in sel), max(w[2] for w in allw), max(w[3] for w in sel)), lines
    sys.exit(f'opening phrase not found: {first!r}')


def page_label(lines):
    # The printed folio is the last short numeric line on the page (footer).
    for ln in reversed(lines):
        t = ' '.join(w[4] for w in ln).strip()
        if re.fullmatch(r'[0-9ivxlc]+', t):
            return t
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('id'); ap.add_argument('first'); ap.add_argument('last')
    ap.add_argument('--dpi', type=int, default=300); ap.add_argument('--pad', type=float, default=14)
    # Vertical padding stays under half a line so the neighbouring lines' ascenders and descenders stay out.
    ap.add_argument('--vpad', type=float, default=5)
    a = ap.parse_args()
    n, (x0, y0, x1, y1), lines = find(a.first, a.last)
    x0, y0, x1, y1 = x0 - a.pad, y0 - a.vpad, x1 + a.pad, y1 + a.vpad
    s = a.dpi / 72
    OUT.mkdir(parents=True, exist_ok=True)
    stem = OUT / a.id
    subprocess.run(['pdftoppm', '-png', '-singlefile', '-r', str(a.dpi), '-f', str(n), '-l', str(n),
                    '-x', str(round(x0 * s)), '-y', str(round(y0 * s)), '-W', str(round((x1 - x0) * s)), '-H', str(round((y1 - y0) * s)),
                    str(PDF), str(stem)], check=True)
    meta = {'id': a.id, 'pdf_page': n, 'printed_page': page_label(lines), 'first': a.first, 'last': a.last,
            'box_pt': [round(v, 1) for v in (x0, y0, x1, y1)], 'dpi': a.dpi}
    (OUT / f'{a.id}.json').write_text(json.dumps(meta, indent=2) + '\n')
    print(json.dumps(meta))


if __name__ == '__main__':
    main()
