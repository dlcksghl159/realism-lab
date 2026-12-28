"""Reconstruct coverage and sound categories from integer centi-centimetre observations."""

from gzip import decompress
from math import hypot, atan2, degrees, isclose
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
CHART = json.loads((HERE.parents[1] / "web/moon/bench.json").read_text(encoding="utf8"))
NAMES = ("West", "East")


def grid():
    walls = [[round(100 * x) for x in w] for w in CHART["covers"].values()]
    for e in CHART["eyes"]:
        x, z = e["x"] * 100, e["z"] * 100
        w = round(e["side"] * 50)
        walls.append((x - w, z - w, x + w, z + w))
    for x in range(-4420, 4421, 20):
        for z in range(-3020, 3021, 20):
            if all(
                max(a - x, 0, x - c) ** 2 + max(b - z, 0, z - d) ** 2 >= 380**2
                for a, b, c, d in walls
            ):
                yield x, z


def score(data):
    assert data["scanned"] == 481 * 341
    ears = data["poses"]
    assert ears == [[-1800, 200], [1700, -500]]
    counts = {
        mode: {e: dict(direct=0, turned=0, rejected=0, outside=0, peak=None) for e in NAMES}
        for mode in ("foot", "uniform", "bell")
    }
    n = 0
    for (u, v), (x, z, brass, *reports) in zip(grid(), data["rows"], strict=True):
        assert (u, v) == (x, z)
        assert brass == any((x - a) ** 2 + (z - b) ** 2 < 1650**2 for a, b in ears)
        n += 1
        for name, (a, b), (length, i, j, points) in zip(NAMES, ears, reports, strict=True):
            dx, dz = x - a, z - b
            tx, tz = i - a, j - b
            direct = hypot(dx, dz)
            assert points >= 2 and length + 1e-8 >= direct > 0 and hypot(tx, tz)
            if points == 2:
                assert (i, j) == (x, z) and isclose(length, direct)
            else:
                assert (i, j) != (x, z) and length + 1e-8 >= hypot(tx, tz) + hypot(x - i, z - j)
            for mode, budget in zip(counts, (2200 if brass else 1000, 2200, 3600)):
                result = counts[mode][name]
                if direct > budget:
                    result["outside"] += 1
                elif length > budget + 1e-8:
                    result["rejected"] += 1
                elif points == 2:
                    result["direct"] += 1
                else:
                    result["turned"] += 1
                    angle = round(degrees(atan2(abs(dx * tz - dz * tx), dx * tx + dz * tz)), 6)
                    if result["peak"] is None or angle > result["peak"]["angle"]:
                        result["peak"] = dict(
                            angle=angle, source=[x, z], goal=[i, j], length=round(length / 100, 6)
                        )
    return dict(scanned=data["scanned"], clear=n, pairs=n * 2, results=counts)


if __name__ == "__main__":
    table = score(json.loads(decompress((HERE / "bell-runs.json.gz").read_bytes())))
    raw = (json.dumps(table, indent=2) + "\n").encode()
    path = HERE / "bell.json"
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert raw == path.read_bytes()
    print(table)
