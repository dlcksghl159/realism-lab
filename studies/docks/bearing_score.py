"""Cross-check the bearing against an independent perspective construction."""

from argparse import ArgumentParser
from collections import Counter
from itertools import product
from math import dist, isfinite, radians, tan
import gzip
import json

from guide_score import CACHE, HERE, STOPS, TILTS, decide, metrics, records


def expected(w, h, x, y, depth, fov):
    # One square pixel in each direction. Use the physical camera FOV,
    # not the engine's matrix or its unprojection code.
    focal = h * 0.5 / tan(radians(fov * 0.5))
    a, b = w * 0.5, h * 0.5
    dx, dy = focal * x, -focal * y
    scale = max(abs(dx) / (a - 40), abs(dy) / (b - 42))
    if depth >= 0.1 and scale <= depth:
        return [a + dx / depth, b + dy / depth, 0]
    if scale < 1.0e-6:
        return [a, h - 42, 1]
    return [a + dx / scale, b + dy / scale, 1]


def verify(pans, reverse):
    rows = 360 if reverse else 120
    sizes = range(12, 18) if reverse else range(12)
    keys = set()
    for i in sizes:
        tilts = (0.146, 0.387, 0.93) if reverse else TILTS[int(i >= 4)]
        keys.update(product([i], range(3), STOPS, tilts))
    assert len(keys) == len(pans)
    groups = [[], []]
    flags = Counter()
    maximum = [0.0, 0.0]
    worst = [(0,), (0,)]
    for i, mode, step, angle, w, h, frames in pans:
        keys.remove((i, mode, step, round(angle, 3)))
        variants = [[], []]
        previous = [None, None]
        for s, row in enumerate(frames):
            assert len(row) == 13 and all(map(isfinite, row[:7] + row[8:11]))
            ref = expected(w, h, *row[:4])
            band = 0.0 < row[2] < 0.1
            flags["positive_inside_near"] += int(band)
            for k in (0, 1):
                name = ("old", "new")[k]
                x, y, clipped, slot = row[4 + k * 4 : 8 + k * 4]
                error = dist(ref[:2], [x, y])
                maximum[k] = max(maximum[k], error)
                bad = error > 0.5 or ref[2] != clipped
                flags[name + "_errors"] += int(bad)
                flags[name + "_wrong_in_band"] += int(band and bad)
                variants[k].append([x, y, clipped, 0, 0, row[12], slot])
                if slot and previous[k]:
                    movement = dist(previous[k][:2], slot[:2]) / min(w, h)
                    if movement > worst[k][0]:
                        yaw = (0.5 - s) % 360 if reverse else s * 3
                        worst[k] = (
                            round(movement, 9),
                            i,
                            mode,
                            step,
                            round(angle, 3),
                            yaw,
                        )
                previous[k] = slot
        for k in (0, 1):
            groups[k].append([i, mode, step, angle, w, h, variants[k]])
    assert not keys
    a, b = [metrics(g, True, rows) for g in groups]
    good = (
        flags["new_errors"] == 0
        and flags["old_wrong_in_band"] > 0
        and not b["blocked"]
        and decide(a, b)
    )
    table = {
        "old": a,
        "new": b,
        "maximum_error": [round(v, 5) for v in maximum],
        "worst_hops": worst,
        "direction": dict(flags),
        "accept": good,
    }
    for m in (a, b):
        for k, v in m.items():
            if type(v) is float:
                m[k] = round(v, 10)
    return table


def capture(name):
    path = CACHE / (name + ".jsonl")
    return path.read_bytes()


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--capture", action="store_true")
    write = parser.parse_args().capture
    report = {}
    for name in ("revisit", "reverse"):
        path = (CACHE if write else HERE) / ("bearing-" + name + ".jsonl.gz")
        if write:
            path.write_bytes(gzip.compress(capture(name), 6, mtime=0))
        result = verify(records(path), name == "reverse")
        report[name] = result
        print(name, path.stat().st_size, result)
    encoded = (json.dumps(report, indent=2, allow_nan=False) + "\n").encode()
    if write:
        (CACHE / "bearing-summary.json").write_bytes(encoded)
    else:
        assert encoded == (HERE / "bearing-summary.json").read_bytes()
