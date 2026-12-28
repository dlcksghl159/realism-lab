"""Cross-check silhouettes against the original placement log, browser and web crops."""

import gzip
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1] / "docs" / "media" / "route"


def read(name):
    return json.loads(gzip.decompress((HERE / name).read_bytes()))


log = read("arrow.json.gz")
original = read("markers-release.json.gz")["shots"]
assert len(original) == len(log["samples"]) == 54
assert sum(len(s["rows"]) for s in original) == 12564
assert len(log["checks"]) == 66
assert [tuple(map(sum, zip(*(row["check"][i] for row in log["checks"])))) for i in range(2)] == [
    (0, 320, 189304),
    (220, 0, 6432),
]
rows = {}
for s, ref in zip(log["samples"], original):
    assert s["drift"] == 0 and all(s[j] == ref[j] for j in ("w", "h", "path", "device", "look"))
    track = {f: (a, b) for f, _, _, _, a, b in ref["rows"]}
    for f, a, b in s["rows"]:
        k = (s["w"], s["path"], s["look"], f)
        assert k not in rows and a and a[0] > 0 and track[f][0] and bool(b) == bool(track[f][1])
        if b:
            assert b[0] == a[0]
        for layer in (a, b):
            if layer:
                parcel, plate, tip, box, total, d, e = layer
                assert 0 <= tip <= box and max(plate, tip) <= total <= min(plate + tip, parcel)
                assert 0 <= e <= d and (plate == 0) == (d > 0) and (total == 0) == (e > 0)
        rows[k] = (a, b)
assert len(rows) == 11268
for i, expected in enumerate(
    [(11268, 979, 415, 430, 1026, 47, 15, 11), (10971, 0, 0, 0, 0, 0, 0, 0)]
):
    side = [r[i] for r in rows.values() if r[i]]
    assert (
        len(side),
        *(sum(bool(a[j]) for a in side) for j in range(1, 5)),
        sum(a[2] > 0 and a[1] == 0 for a in side),
        sum(a[3] > 0 and a[2] == 0 for a in side),
        sum(a[3] > 0 and a[4] == 0 for a in side),
    ) == expected
screen = {}
for key, *levels in log["screen"]:
    k = tuple(key[:-1])
    assert key[-1] == "before" and k in rows and k not in screen
    screen[k] = levels
    for p, t, n in levels:
        assert 0 <= max(p, t) <= n <= p + t
    for a, b, c in zip(*levels):
        assert a >= b >= c >= 0
assert len(screen) == 1120
assert all(k in screen for k, (a, _) in rows.items() if a[4])
for i, expected in enumerate([(983, 420, 1034, 51), (982, 413, 1029, 47), (979, 399, 1026, 47)]):
    art = [t[i] for t in screen.values()]
    assert (
        *(sum(z[j] > 0 for z in art) for j in range(3)),
        sum(p == 0 and t > 0 for p, t, _ in art),
    ) == expected
    assert sum(bool(rows[k][0][4] and v[i][2]) for k, v in screen.items()) == 1026
frames = json.loads((SITE / "frames.json").read_bytes())["mark"]
jump = (1248, "jump", "normal")
assert [f["i"] for f in frames] == list(range(117, 149))
assert all((*jump, f["i"]) in rows for f in frames)
assert rows[(*jump, 130)] == ([14113, 0, 0, 24, 0, 15, 1], [14113, 0, 0, 0, 0, 32, 17])
assert rows[(*jump, 131)] == ([14111, 921, 110, 300, 1031, 0, 0], [14111, 0, 0, 0, 0, 32, 16])
clips = json.loads((SITE / "loupe.json").read_bytes())
assert set(clips) == {"130", "131"}
for n, r in clips.items():
    values = r["pixels"]
    assert len(values) == 768 and all(0 <= p < 512 for p in values)
    if n == "130":
        assert sorted(p - 256 for p in values if p > 256) == [64, 96]
    for t, (_, arrow, _) in zip((32, 128, 224), screen[(*jump, int(n))]):
        assert sum(p >= 256 + t for p in values) == arrow
print("Waypoint pixels. 11,268 carrying pairs, 1,120 browser checks, 1,026 vs 0 shape conflicts.")
