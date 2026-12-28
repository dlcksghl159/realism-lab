"""Verify the camera sweep and the gallery using the archived masks and renderer log."""

from hashlib import sha256
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1] / "docs" / "duel"


def read(name):
    return json.loads((HERE / name).read_bytes())


calls = read("view.json")
gpu = read("view-gpu.json")
arc = read("view-arc.json")
web = json.loads((SITE / "views.json").read_bytes())
assert web["cameras"] == list(range(75, -46, -5))
assert len(arc["raw"]) == len(arc["photos"]) == 50
switches = []
for target, id_, tick, gap, levels, exact, peak in (
    ("end", "early", 209, 114.385, [(20, 22, 21), (20, 23, 21)], [124, 60], [2, 1]),
    ("inset", "fit", 211, 0, [(72, 72, 72), (72, 72, 72)], [139, 83], [1, 1]),
):
    page = web[id_]
    call = calls[target]
    assert call["wall"] == tick == page["time"]
    assert gap == page["mm"] == call["near"]["gap"]
    assert abs(1000 * math.dist(call["near"]["head"], call["near"]["blade"]) - gap) < 0.001
    assert 0 <= call["phase"] == page["phase"] <= 1
    rows = call["rows"]
    assert [r[:2] for r in rows] == [[a, b] for b in (-20, 0, 20) for a in range(-180, 180, 5)]
    switches.extend((target, a, b) for a, b, x, y in rows if bool(x[2]) != bool(y[2]))
    assert [r["az"] for r in page["keys"]] == web["cameras"]
    for j, w in enumerate(("320", "960")):
        hw = gpu["shots"][target][w]
        assert len(hw) == len(rows)
        assert (
            tuple(sum(bool(r[2 + j][2]) for r in rows if r[1] == el) for el in (-20, 0, 20))
            == levels[j]
        )
        stats = [r[2 + j] for r in rows]
        assert all(
            a > 0 and b > 0 and 0 <= o <= min(a, b) and (o > 0) == (g == 0) and (g == 0 or g >= 1)
            for a, b, o, g in stats
        )
        assert all(bool(r[2]) == bool(q[2]) for r, q in zip(stats, hw))
        assert sum(r[:3] == q for r, q in zip(stats, hw)) == exact[j]
        assert max(abs(r[2] - q[2]) for r, q in zip(stats, hw)) == peak[j]
        for frame in page["keys"]:
            ref = next(r[2 + j] for r in rows if r[:2] == [frame["az"], 0])
            sample = frame[w]
            assert [sample["pixels"], sample["gap"]] == ref[2:]
            pts = sample["points"]
            assert abs(math.dist(pts[:2], pts[2:]) - ref[3]) <= 0.000051
            assert all(
                0 <= x < int(w) and 0 <= y < int(w) * 9 / 16 for x, y in zip(pts[::2], pts[1::2])
            )
            assert (SITE / "frames" / (frame["label"] + "-" + w + ".png")).stat().st_size > 0
    for frame in page["keys"]:
        name = frame["label"]
        assert (
            sha256((SITE / "frames" / (name + ".webp")).read_bytes()).hexdigest()
            == arc["photos"][name]
        )
        assert bool(arc["raw"][name][2]) == bool(frame["960"]["pixels"])

assert switches == [("end", 50, 0)]
assert web["early"]["keys"][5]["320"]["gap"] == 1
assert web["early"]["keys"][5]["960"]["pixels"] == 2 and arc["raw"]["early-f"][2] == 7
assert web["early"]["keys"][18]["960"]["gap"] == 68.6222
print(
    "Blade and face. 864 CPU/GPU overlap decisions agree, one resolution switch, 50 checked images."
)
