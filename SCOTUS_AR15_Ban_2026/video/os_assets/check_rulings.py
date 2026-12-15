#!/usr/bin/env python3 -I
"""Verify the ruling assets built by make_rulings.py.

Checks per entry in rulings/rulings.json:
1. page and crop images exist and are not blank;
2. every box (crop box, highlights on page, highlights on crop) is inside 0-1;
3. the text inside the highlight boxes, re-extracted from the PDF, equals the
   stored quote after normalizing spaces;
4. the printed page number read from the page equals the pin.
Exits non-zero if any check fails.
"""

import json
import os
import subprocess
import sys

import importlib.util

ROOT = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mr", os.path.join(ROOT, "make_rulings.py"))
mr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mr)

failures = []


def fail(eid, msg):
    failures.append((eid, msg))
    print("FAIL %-20s %s" % (eid, msg))


def main():
    from PIL import Image, ImageStat
    entries = json.load(open(os.path.join(ROOT, "rulings", "rulings.json")))
    if not entries:
        sys.exit("no entries in rulings.json")
    bbox_cache = {}

    for e in entries:
        eid = e["id"]
        # 1. images exist and are not blank
        for key in ("page_image", "crop_image"):
            p = os.path.join(ROOT, e[key])
            if not os.path.exists(p):
                fail(eid, "missing image " + p)
                continue
            im = Image.open(p).convert("L")
            sd = sum(ImageStat.Stat(im).stddev)
            if sd < 5.0:
                fail(eid, "blank image " + e[key])
            if key == "crop_image":
                pw, ph = e["page_size_px"]
                cb = e["crop_box_page"]
                expected_h = (cb[3] - cb[1]) * ph
                if abs(im.size[1] - expected_h) > 3:
                    fail(eid, "crop height %d vs box %.1f" % (im.size[1], expected_h))
        # 2. boxes inside 0-1
        boxes = {"crop_box_page": [e["crop_box_page"]],
                 "highlights_page": e["highlights_page"],
                 "highlights_crop": e["highlights_crop"]}
        if not e["highlights_page"]:
            fail(eid, "no highlight boxes")
        for name, bl in boxes.items():
            for b in bl:
                if len(b) != 4 or b[0] < 0 or b[1] < 0 or b[2] > 1.0000001 or b[3] > 1.0000001 \
                        or b[0] >= b[2] or b[1] >= b[3]:
                    fail(eid, "bad %s box %r" % (name, b))
        # crop-relative boxes must equal page boxes mapped through the crop box
        cb = e["crop_box_page"]
        for hp, hc in zip(e["highlights_page"], e["highlights_crop"]):
            expect = [hp[0], (hp[1] - cb[1]) / (cb[3] - cb[1]),
                      hp[2], (hp[3] - cb[1]) / (cb[3] - cb[1])]
            if any(abs(a - b) > 1e-6 for a, b in zip(hc, expect)):
                fail(eid, "crop highlight inconsistent with page highlight")
        # 3. re-extract text inside the highlight boxes from the PDF
        pdf_rel = os.path.basename(e["pdf_file"])
        if pdf_rel not in bbox_cache:
            bbox_cache[pdf_rel] = mr.get_bbox(e["pdf_file"])
        pages, tokens = bbox_cache[pdf_rel]
        pdoc = pages[e["pdf_page"] - 1]
        hbs = [[b[0] * pdoc["width"], b[1] * pdoc["height"],
                b[2] * pdoc["width"], b[3] * pdoc["height"]] for b in e["highlights_page"]]
        picked = []
        for t in tokens:
            if t.page != e["pdf_page"] - 1:
                continue
            cx = (t.box[0] + t.box[2]) / 2
            cy = (t.box[1] + t.box[3]) / 2
            if any(b[0] - 0.5 <= cx <= b[2] + 0.5 and b[1] - 0.5 <= cy <= b[3] + 0.5
                   for b in hbs):
                picked.append(t)
        keys = mr.stored_keys(e["quote"])
        used = mr.try_consume_strict(picked, keys, 0)
        extras = [t for t in picked if t not in [picked[i] for i in used or []]]
        extra_ok = all(t.raw.isdigit() and len(t.raw) <= 2 for t in extras)
        if not used or not extra_ok:
            got = " ".join(t.raw for t in picked)
            fail(eid, "re-extracted text != quote:\n      got: %s" % got[:300])
        # 4. printed page number equals the pin
        if e["printed_page"] != e["pin"]:
            fail(eid, "printed %s != pin %s" % (e["printed_page"], e["pin"]))
        if e["printed_page_source"] not in ("text", "ocr"):
            fail(eid, "printed page source %r" % e["printed_page_source"])

    print()
    if failures:
        print("%d FAILURES across %d entries" % (len(failures), len(entries)))
        sys.exit(1)
    print("ALL CHECKS PASS: %d entries" % len(entries))


if __name__ == "__main__":
    main()
