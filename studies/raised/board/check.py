"""Check portable copies and recorded inversion comparisons without a browser."""
from __future__ import annotations

import csv
import json
import re
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
WEB = ROOT / "web/raised"
LOCALES = "en ko ja zh-Hans zh-Hant fr de es pt-BR".split()
SIZES = (160, 320, 800)
PAIRS = "half sixth moved aligned tilt both screen repeat".split()
VERSIONS = {"chrome": "159.0.8154.113", "firefox": "146.0.1", "webkit": "26.0"}
COLUMNS = "browser version size start pair samples changed ge5 ge32 peak sum_max".split()


def read(name: str) -> str:
    return (WEB / name).read_text("utf-8")


def copies():
    words = {tag: json.loads(read(f"text/{tag}.json")) for tag in LOCALES}
    for text in words.values():
        assert list(text) == list(words["en"])
        for k, v in text.items():
            assert v and isinstance(v, str)
            assert sorted(re.findall(r"{\w+}", v)) == sorted(re.findall(r"{\w+}", words["en"][k]))
    options = "".join(f'<option lang="{k}" value="{k}">{v["name"]}</option>' for k, v in words.items())
    art = re.sub(r"^export function (render|dialCells)\(", r"function \1(", read("art/dial.mjs"), flags=re.M)
    assert "const spanBias = 1e-9" in art and art.count(" - spanBias))") == 4
    ui = read("page.mjs").replace("__TRANSLATIONS__", json.dumps(words, ensure_ascii=False, separators=(",", ":")))
    code = ';(()=>{\n"use strict"\n' + art + "\n" + ui + "\n})()"
    assert not re.search(r"\b(fetch|localStorage|sessionStorage|sendBeacon|WebSocket|XMLHttpRequest)\b", code)
    expected = (read("page.html")
                .replace("<!-- languages -->", options)
                .replace("/* design */", read("page.css"))
                .replace("/* source */", code))
    for dest in ("docs/raised/index.html", "skills/realism-lab/scripts/raised.html"):
        assert (ROOT / dest).read_text("utf-8") == expected, "Run node web/raised/build.mjs"
    assert (HERE / "turn.webp").read_bytes()[8:12] == b"WEBP"


def count_centers(size):
    radius = size * 2 // 5
    return 4 * sum(x * x + y * y < 4 * radius**2
                   for x in range(1, 2 * radius, 2)
                   for y in range(1, 2 * radius, 2))


def tables():
    samples = {size: count_centers(size) for size in SIZES}
    assert list(samples.values()) == [12892, 51468, 321696]
    cases = list(product(SIZES, range(0, 360, 15), PAIRS))
    initial = {"chrome": (32, 96), "firefox": (32, 121), "webkit": (32, 369)}
    anchored = {"chrome": (10547, 7422, 95191, 98709), "firefox": (10547, 7420, 95143, 98661),
                "webkit": (10862, 7506, 99969, 103427)}
    contrasts = []
    for browser, version in VERSIONS.items():
        for suffix in ("", "-fixed"):
            with (HERE / f"{browser}{suffix}.tsv").open(encoding="utf-8", newline="") as f:
                t = csv.DictReader(f, delimiter="\t")
                assert t.fieldnames == COLUMNS
                data = list(t)
            assert len(data) == len(cases)
            changed = {}
            for case, row in zip(cases, data):
                size, angle, pair = case
                assert (row["browser"], row["version"]) == (browser, version)
                assert (int(row["size"]), int(row["start"]), row["pair"]) == case
                n, any_rgb, five, large, peak, amount = [int(row[k]) for k in COLUMNS[5:]]
                assert n == samples[size] and 0 <= large <= five <= any_rgb <= n
                assert any_rgb + 4 * five + 27 * large <= amount <= any_rgb * peak
                assert 0 <= peak <= 255 and (peak > 0) == bool(any_rgb)
                assert (peak >= 5) == bool(five) and (peak >= 32) == bool(large)
                if pair == "repeat" or (pair == "half" and suffix):
                    assert peak == 0
                elif pair != "half":
                    assert large > 0
                changed[case] = any_rgb
                if suffix and size == 800 and angle == 0 and browser == "chrome" and pair in ("screen", "sixth"):
                    contrasts.append((any_rgb, large, peak))
            if not suffix:
                false_diffs = [n for k, n in changed.items() if k[2] == "half" and n]
                assert (len(false_diffs), max(false_diffs)) == initial[browser]
            else:
                assert tuple(changed[800, 0, p] for p in ("moved", "aligned", "tilt", "both")) == anchored[browser]
                for s, a in product(SIZES, range(0, 360, 15)):
                    assert 0 < changed[s, a, "aligned"] < changed[s, a, "moved"] < changed[s, a, "tilt"]
    assert contrasts == [(121116, 119300, 136), (121116, 80490, 148)]


if __name__ == "__main__":
    copies()
    tables()
    print("High or hollow? Two copies, nine locales, 3,456 recorded pairs.")
