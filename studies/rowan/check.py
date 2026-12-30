"""Offline check of the original pixels, display-size challenges and decisions."""
from collections import Counter, defaultdict
from csv import DictReader
from itertools import product

import distance
from measure import AREAS, HERE, LIMITS, ORDER, PHASES, largest, rank, summary, test, tsv

if not __debug__:
    raise RuntimeError("Run the checks without -O.")

assert largest([]) == 0
assert largest([(0, 0), (1, 1), (1, 2), (3, 2)]) == 2
assert largest((x, y) for x in range(100) for y in range(20)) == 2000

rows = test()
assert len(rows) == 288 * 4
observed = {(r["slot"], r["reverse"], r["wind"], r["normal"], r["layer"], r["policy"]) for r in rows}
assert observed == set(product(range(6), [False, True], range(4), [False, True],
                               ["none", "behind", "front"], ORDER))
for r in rows:
    assert r["tag"] == (0 if r["layer"] == "none" else 103)
    loss = 6 if r["layer"] == "behind" and r["policy"] == "star" else 0
    assert r["missing"] == r["new"] == loss
    for u in PHASES:
        large, medium, small = (r["areas"][u, t] for t in LIMITS)
        assert large >= medium >= small >= 0

assert tsv(summary(rows)) == (HERE / "scores.tsv").read_text(encoding="utf8")
for side, normal in product((False, True), repeat=2):
    for layer, winner in zip(["clear", "none", "behind", "front"], ["edge", "star", "shape", "star"]):
        stats, selection = rank(rows, side, normal, layer, 48, 4)
        assert selection == winner
        choices = Counter(rank(rows, side, normal, layer, t, n)[1] for t in LIMITS for n in AREAS)
        if layer in ("none", "front"):
            assert choices == {"star": 9}
        if not side and not normal and layer == "none":
            assert [stats[p][5] for p in ORDER] == [120, 38, 98, 0]
            assert [stats[p][3] for p in ORDER] == [0, 3780, 1170, 2390]
        if not side and not normal and layer == "clear":
            assert choices == {"edge": 6, "star": 3}
            assert [stats[p][3] for p in ORDER] == [0, 1212, 354, 600]

far = list(distance.report())
assert tsv(far) == (HERE / "distance.tsv").read_text(encoding="utf8")
sums = defaultdict(Counter)
for side, policy, slot, wind, step, n, pick, mean, lo, floor in far[1:]:
    assert n == step**2
    assert (lo < 4) == (pick > 0)
    assert (floor < 4) == (mean > 0)
    sums[side, policy, step].update(cases=n, pick=pick, mean=mean)
for key, inc in sums.items():
    side, p, step = key
    assert inc["cases"] == 24 * step**2
    if step == 2:
        full = [r for r in rows if r["layer"] == "front" and r["reverse"] == side and
                r["policy"] == p and not r["normal"]]
        assert inc["pick"] == sum(r["areas"][u, 48] < 4 for r in full for u in PHASES[1:])
    if p == "star":
        assert inc["pick"] == {2: 0, 3: 4, 4: 126 + 2 * side}[step]
        assert inc["mean"] == {2: 0, 3: 16 + 2 * side, 4: 344}[step]

# The optional JavaScript replay draws the final badges. These are checks of its stored totals.
entries = {}
for src in ("mini", "reserve"):
    with (HERE / (src + ".tsv")).open(encoding="utf8", newline="") as f:
        for row in DictReader(f, delimiter="\t"):
            k = row.pop("layout"), int(row.pop("other")), int(row.pop("step"))
            assert k not in entries
            entries[k] = {key: int(v) for key, v in row.items()}
assert len(entries) == 16
for side in (0, 1):
    for step in (3, 4, 6):
        placed = entries["stamp", side, step]
        separate = entries["separate", side, step]
        count = step * step * 24
        assert placed["spoiled"] == placed["count"] == count and placed["missed"] == 0
        assert placed["outside"] == {3: 0, 4: 96, 6: 864}[step]
        assert separate["count"] == count and separate["spoiled"] == separate["outside"] == 0
        assert separate["overlap"] == (0 if step == 3 else count)
        assert separate["missed"] == (724 if step == 6 else 0)
        if step < 6:
            packed = entries["reserve", side, step]
            assert packed["count"] == count and packed["minimum"] >= 4
            assert packed["edits"] == count * 25
            assert not any(packed[k] for k in "missed spoiled lost outside pixels overlap spill".split())
print("Rowan · 288 settings, 576 scores, both reductions and 16 badge summaries checked.")
print("First-side misses at 48 levels and 4 cells · hue 120, shape 38, edge 98, star 0.")
# The optional font and browser replays inspect glyph IDs and draw words.
# This offline pass checks the exact inputs, recorded outcomes and files that ship.
from base64 import b64encode
from hashlib import sha256
import json

ROOT = HERE.parents[1]
table = json.loads((ROOT / "web/rowan/words.json").read_text(encoding="utf8"))
assert len(table) == 9 and all(s.keys() == table["en"].keys() for s in table.values())
installed = (ROOT / "skills/realism-lab/scripts/rowan.html").read_text(encoding="utf8")
page = (ROOT / "docs/rowan/index.html").read_text(encoding="utf8")
license_text = (ROOT / "docs/fonts/reed-license.txt").read_text(encoding="utf8").strip()
assert license_text in installed and license_text in page
regions = {"ko": "kr", "ja": "jp", "zh-Hans": "sc", "zh-Hant": "tc"}
faces = {f"reed-{region}-{name}.woff2" for region in regions.values() for name in ("berry", "hill")}
omit = "reed-tc-omit.woff2"
faces.add(omit)
seen = {}
with (HERE / "letters.tsv").open(encoding="utf8", newline="") as f:
    for row in DictReader(f, delimiter="\t"):
        tag, filename, key = row["language"], row["file"], row["key"]
        assert filename.startswith("reed-" + regions[tag] + "-")
        assert filename in faces and (filename, key) not in seen
        seen[filename, key] = row
        msg = table[tag].copy()
        info = json.loads((ROOT / f"web/reed/words/{tag}.json").read_text(encoding="utf8"))
        msg.update(name=info["name"], language=info["language"])
        if filename.endswith("hill.woff2"):
            msg = {k: msg[k] for k in ("title", "legend", "prompt", "keep", "replace")}
        if filename == omit:
            for k in ("keep", "replace"):
                del msg[k]
        required = {c for s in msg.values() for c in s if ord(c) >= 0x2e80}
        assert int(row["mapped"]) == len(required)
        missing = "".join(c for c in table[tag][key] if ord(c) >= 0x2e80 and c not in required)
        assert row["absent"] == (missing or "-")
        path = (HERE if filename == omit else ROOT / "docs/fonts") / filename
        data = path.read_bytes()
        assert sha256(data).hexdigest() == row["sha256"]
        assert (b64encode(data).decode("ascii") in installed) == (filename != omit)
        assert (filename in page) == (filename != omit)

assert set(seen) == set(product(faces, ["keep", "replace", "title"]))
assert seen[omit, "keep"]["absent"] == "保留這" and seen[omit, "replace"]["absent"] == "始"
labels = [table["zh-Hant"][k] for k in ("title", "keep", "replace")]
for engine in ("chromium", "firefox", "webkit"):
    with (HERE / f"ink-{engine}.tsv").open(encoding="utf8", newline="") as f:
        result = list(DictReader(f, delimiter="\t"))
    assert [r["text"] for r in result] == labels + list("".join(labels))
    for r in result:
        assert r["engine"] == engine and r["os"] == "win32"
        assert r["completeReady"] == r["omitReady"] == r["bookReady"] == "1"
        assert r["sameCut"] == r["control"] == "0"
        different = bool(set("保留這始").intersection(r["text"]))
        assert (int(r["changedFallback"]) > 0) == different
        assert (int(r["host"]) > 0) == different
    counts = [int(r["changedFallback"]) for r in result[:3]]
    assert counts == ([0, 2534, 847] if engine == "chromium" else [0, 2045, 654])
print("Nine font inventories, both game builds and 45 recorded comparisons checked.")
