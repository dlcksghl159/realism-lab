"""Offline cross-checks for the recorded coordinates and browser tests."""

import csv
import json
import struct
from collections import Counter, defaultdict
from itertools import product
from math import floor

from bound import check, rounded, worst
from more import pieces
from probe import BASES, TONES, EM, ROOT, manifest, place


def rows(name):
    with (ROOT / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def optimum(a):
    return min(max(abs(x - k) for x in a) for k in range(min(a), max(a) + 1))


def geometry():
    assert rounded(-1, 1, 2) == 0 and rounded(3, 1, 2) == 2
    assert place(None, [(0, 0, 0, 0, 0)], "ก") == "missing"
    assert place(None, [(0, 4, 0, 0, 0)], "ปี") == "clusters"
    for a in product(range(-2, 4), repeat=3):
        assert optimum(a) == worst(a)
    table = defaultdict(dict)
    points = rows("points")
    assert len(points) == 1680
    for r in points:
        assert r["status"] == "ok" and r["upem"] == "1000"
        k = (r["face"], r["base"], r["tone"])
        assert r["vowel"] not in table[k]
        table[k][r["vowel"]] = int(r["bottom"])
    assert set(table) == set(product((s["name"] for s in manifest()), BASES,
                                     (format(ord(c), "04X") for c in TONES)))
    cells = ["-", "0E34", "0E35", "0E36", "0E37", "0E38", "0E39"]
    for i, size in enumerate(EM):
        a, b = [], []
        for group in table.values():
            assert set(group) == set(cells)
            y = [floor(group[key] * size / 1000 + .5) for key in cells]
            a.append(optimum(y))
            b.append(max(optimum(y[1:5]), optimum([y[0], *y[5:]])))
        assert sum(x == 0 for x in a) == 0
        assert sum(x >= 2 for x in a) == (144, 240, 240, 240)[i]
        assert max(b) <= 1 and b.count(0) == (100, 60, 96, 96)[i]
    for s in rows("context"):
        assert all(int(s["different_" + k]) == 48 for k in ("glyph", "center", "bottom", "y_offset"))
        assert (s["no_mkmk_glyph"], s["no_mkmk_position"], s["no_both_glyph"]) == ("0", "192", "0")
    assert sum(int(s["no_both_position"]) for s in rows("context")) == 1523
    for size, exact in zip(EM, (1388, 1320, 1387, 1334)):
        cal = [s for s in rows("calibration") if int(s["px_per_em"]) == size]
        assert [sum(int(s[k]) for s in cal) for k in ("two_exact", "two_better", "equal_error", "two_worse")] == [
            exact, 660, 880, 0]
    check()


def browser():
    displays, labels, more = (rows(p) for p in ("display", "labels", "more"))
    extra = json.loads((ROOT / "extra.json").read_text(encoding="utf-8"))
    specs = [("th", manifest()), ("ar", extra["fonts"])]
    assert len(more) == 160 and len(displays) == 300 and len(labels) == 960
    names = {(lang, f["name"], w) for lang, faces in specs for f in faces for w in extra[lang]}
    assert {(r["language"], r["face"], r["word"]) for r in more} == names
    assert all(pieces(r["word"]) == r["breaks"].split("|") for r in more)
    assert Counter((r["language"], r["effect"], r["no_kern"]) for r in more) == {
        ("th", "position", "same"): 6, ("th", "same", "same"): 124, ("ar", "glyphs", "glyphs"): 30}
    for r in json.loads((ROOT / "execution.json").read_text(encoding="utf-8")):
        eng = r["engine"]
        d = [row for row in displays if row["engine"] == eng]
        assert len(d) == 100
        assert all(s["inside"] == "1" and s["new_prefix"] == s["repeat"] == s["by_cluster"] == "0" for s in d)
        assert sum(s["one_by_one"] != "0" for s in d) == r["codePoint"] == (86 if eng == "webkit" else 88)
        assert len({(s["face"], s["word"], s["px_per_em"], s["one_by_one"]) for s in d}) == 50
        lab = [s for s in labels if s["engine"] == eng]
        assert len(lab) == 320
        assert {(s["language"], s["face"], s["word"], int(s["px_per_em"])) for s in lab} == {
            (*item, size) for item in names for size in (16, 32)}
        assert all(s["inside"] == "1" and s["prefix_pixels"] == "0" for s in lab)
        assert Counter((s["language"], s["measure_change"] != "0", s["cluster_pixels"] != "0")
                       for s in lab) == {("th", False, False): 248, ("th", True, True): 11,
                                         ("th", True, False): 1, ("ar", True, True): 58, ("ar", False, True): 2}
        mismatch = [(s["word"], int(s["px_per_em"])) for s in lab
                    if (s["measure_change"] == "0") != (s["cluster_pixels"] == "0")]
        assert sorted(mismatch) == sorted([("رجوع", 16), ("رجوع", 32), ("คะแนน", 16)])
    for filename, height in (("joins", 520), ("reveal", 560)):
        pic = (ROOT / (filename + ".png")).read_bytes()
        assert pic.startswith(b"\x89PNG\r\n\x1a\n") and struct.unpack(">II", pic[16:24]) == (1060, height)


if __name__ == "__main__":
    geometry()
    browser()
    print("1,680 contexts, 300 short draws and 960 label comparisons verified offline.")
