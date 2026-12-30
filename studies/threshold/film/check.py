"""Replay archived transport checks and verify the published deliveries without a codec."""

import csv
import hashlib
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MOVIE = ROOT / "docs" / "media" / "glass"
SITE = ROOT / "docs" / "glass"
CUTS = (0, 60, 126, 207, 276, 372, 510, 594, 672, 780)
CUES = (0, 60, 126, 189, 276, 372, 420, 510, 594, 672, 780)
ANCHORS = sorted(
    {0, 30, 116, 151, 246, 334, 408, 490, 532, 628, 720, 779}
    | {f + d for f in CUTS[1:-1] for d in (-1, 0, 1)}
)
ASSETS = {
    "approach.jpg": "c2805ab0480199d5d6a7a29ee1b81cb652872785949af6ad2bf7b1e2f8a862a9",
    "glasshouse.mp4": "fbb573a0a94b7a2ea95e362fc36a0db415b7fb2239291c982006c8c4308be99b",
    "glasshouse.webm": "94083a05953cab39bb0220601a1ae84f15d872ceba66178ff9fa93e2d71a299c",
}


def timestamp(f):
    sec, msec = divmod(round(1000 * f / 30), 1000)
    return f"00:00:{sec:02}.{msec:03}"


def check_page():
    for name, digest in ASSETS.items():
        assert hashlib.sha256((MOVIE / name).read_bytes()).hexdigest() == digest, name
    html = (SITE / "film.html").read_text(encoding="utf-8")
    entries = json.loads((ROOT / "web/glass/film/words.json").read_text(encoding="utf-8"))
    tags = set(json.loads((ROOT / "web/reed/editions.json").read_text(encoding="utf-8")))
    assert set(entries) == tags == {p.stem for p in (SITE / "text").glob("*.vtt")}
    assert len(tags) == html.count('<track kind="captions"') == 9
    assert all("../media/glass/" + name in html for name in ASSETS)
    for tag, row in entries.items():
        cues = row["cues"]
        assert len(cues) == len(CUES) - 1 and len(set(cues)) == len(cues)
        vtt = (SITE / "text" / f"{tag}.vtt").read_text(encoding="utf-8")
        expected = ["WEBVTT"]
        for a, b, line in zip(CUES, CUES[1:], cues):
            assert line.strip() and line in html and "-->" not in line
            expected.append(f"{timestamp(a)} --> {timestamp(b)}\n{line}")
        assert vtt == "\n\n".join(expected) + "\n", tag
        assert f'srclang="{tag}"' in html and f'src="text/{tag}.vtt"' in html


def replay(path):
    with path.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    assert [int(r["frame"]) for r in rows] == sorted(ANCHORS, reverse="back" in path.stem)
    hit = correct = 0
    wrong = []
    for row in rows:
        n, first, last, ties = (int(row[k]) for k in ("frame", "first", "last", "ties"))
        assert int(row["cursor"]) == n and row["stamp_ok"] == "1"
        assert abs(30 * float(row["clock"]) - n) < 1.1
        assert row["callback"] == ("-" if path.name.startswith("webkit") else str(n))
        assert 0 <= first <= last < 780 and 1 <= ties <= last - first + 1
        assert (first == last) == (ties == 1)
        candidate = int(row["hit"])
        # A tie need not occupy consecutive frames. Keep the recorded membership
        # for interior candidates unless the endpoints and count determine it.
        assert candidate in (0, 1)
        if n in (first, last) or ties == last - first + 1 or not first <= n <= last:
            assert candidate == int(first <= n <= last)
        error, best = (float(row[k]) for k in ("requested_rms", "best_rms"))
        assert math.isfinite(error) and 0 <= best <= error <= 255
        assert not candidate or best == error
        idx = max(i for i, f in enumerate(CUTS) if n >= f)
        ok = CUTS[idx] <= first <= last < CUTS[idx + 1]
        assert int(row["shot_ok"]) == int(ok)
        if not ok:
            wrong.append(n)
        hit += candidate
        correct += ok
    return hit, correct, wrong


def main():
    check_page()
    assert len(ANCHORS) == 36
    current = 0
    for name, hits in (("chromium", 35), ("firefox", 34), ("webkit", 32)):
        prior = replay(HERE / f"{name}-prior.tsv")
        assert prior == ((1, 28, list(CUTS[1:-1])) if name == "webkit" else (35, 36, []))
        for direction in ("forward", "back"):
            data = replay(HERE / f"{name}-mp4-{direction}.tsv")
            assert data == (hits, 36, [])
            current += data[0]
        if name != "webkit":
            fallback = replay(HERE / f"{name}-webm-back.tsv")
            assert fallback == (34, 36, [])
            current += fallback[0]
    assert current == 270
    print("Glasshouse film · 3 files, 90 captions, 108 prior and 288 published seek records")


if __name__ == "__main__":
    main()
