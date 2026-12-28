"""Compare point layouts, angular blends, and signed changes over one-degree steps."""

import argparse
from collections import defaultdict
from gzip import decompress
from hashlib import sha256
from itertools import product
import json
import math

from rail_masks import ANGLES, SWEEP, FREQUENCIES, PHASES, NAMES, METHODS, masks, phase
from screen import ACTORS, GRID, HERE, ROOT, closest


def load():
    data = json.loads(decompress((HERE / "orbit.json.gz").read_bytes()))
    for path, digest in data["inputs"].items():
        file = (ROOT / path).resolve()
        assert file.is_relative_to(ROOT)
        assert sha256(file.read_bytes()).hexdigest() == digest
    assert len(data["orbits"]) == len(ACTORS) * len(ANGLES)
    return data


def predict(points, rail):
    assert len(points) == 9
    cells = [sum(row) / 9 for row in zip(*(masks(u, v) for u, v in points))]
    if rail:
        cells.extend(sum(phase(u, k, p) for u, v in points) / 9 for k, p in SWEEP)
    return cells


def frame(row, yaw):
    size, truth, points = row
    rail = yaw % 15 == 0
    assert 0 < size <= 256 * 256 and len(truth) == len(NAMES) + (
        len(SWEEP) if rail else 0
    )
    assert min(truth) >= 0 and max(truth) <= size
    grid, bank, left, right = [predict(p, rail) for p in [GRID, *points]]
    delta = yaw % 45
    spread = left if delta < 22.5 else right
    blend = [((45 - delta) * a + delta * b) / 45 for a, b in zip(left, right)]
    return list(zip([n / size for n in truth], grid, bank, spread, blend))


def stats(values):
    return [
        round(x, 9)
        for x in (
            math.fsum(values) / len(values),
            sorted(values)[math.ceil(0.95 * len(values)) - 1],
            max(values),
        )
    ]


def inspect(cases):
    out = {"count": len(cases)}
    motion = cases[0][1] is not None
    if motion:
        out["true_flips"] = sum((a[0] >= 0.35) != (b[0] >= 0.35) for a, b in cases)
    for i, method in enumerate(METHODS, 1):
        delta = [abs(a[i] - a[0]) for a, _ in cases]
        s = dict(
            error=stats(delta),
            zero=sum(a[i] == 0 and a[0] >= 0.5 for a, _ in cases),
            false=sum(a[i] >= 0.35 > a[0] for a, _ in cases),
            missed=sum(a[i] < 0.35 <= a[0] for a, _ in cases),
        )
        if motion:
            s.update(
                change=stats([abs((a[i] - b[i]) - (a[0] - b[0])) for a, b in cases]),
                flips=sum((a[i] >= 0.35) != (b[i] >= 0.35) for a, b in cases),
            )
        out[method] = s
    return out


def report(data):
    groups = defaultdict(list)
    for (name, tilt, d, rows), (actor, (angle, r)) in zip(
        data["orbits"], product(ACTORS, ANGLES)
    ):
        assert name == actor and tilt == angle and d == r and len(rows) == 360
        stack = [frame(row, yaw) for yaw, row in enumerate(rows)]
        for yaw, values in enumerate(stack):
            crossed = closest(yaw, tilt) != closest((yaw - 1) % 360, tilt)
            for j, field in enumerate(NAMES):
                pair = values[j], stack[yaw - 1][j]
                for key in [
                    "orbit",
                    "orbit/" + name,
                    "orbit/" + field,
                    "crossing" if crossed else "inside",
                ]:
                    groups[key].append(pair)
            for step, v in enumerate(values[len(NAMES) :]):
                frequency = FREQUENCIES[step // len(PHASES)]
                for key in ["sweep", "sweep/" + name, "sweep/" + str(frequency)]:
                    groups[key].append((v, None))
    results = {key: inspect(group) for key, group in groups.items()}
    a, b = [
        sum((4 * u + 0.137) % 1 < 0.6625 for u, v in points)
        for points in data["revisit"]
    ]
    return dict(groups=results, revisit=[a, b, (a * 25 + b * 20) / (45 * 9)])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    parts = report(load())
    data = (json.dumps(parts, indent=2, sort_keys=True) + "\n").encode()
    path = HERE / "orbit.json"
    if args.write:
        path.write_bytes(data)
    if data != path.read_bytes():
        raise ValueError("Scores changed")
    print("Revisit", parts["revisit"])
    for key in ("sweep", "orbit", "crossing", "inside"):
        result = parts["groups"][key]
        print(key, result["count"], result.get("true_flips"))
        for method in METHODS:
            print(method, result[method])


if __name__ == "__main__":
    main()
