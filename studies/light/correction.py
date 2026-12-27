"""Third-pass experiment and out-of-grid analytic check."""

import argparse
import csv
import io
import itertools
import json
import math

import transport as first

OLD = first.GRIDS, first.STEPS, first.MOTIONS, first.PATTERNS
NEW = (80, 160, 240), (16, 64, 128), ("translation", "shear"), ("ring", "cross", "bands", "seeds")
NAMES = ("bilinear", "limited", "bfecc")
SUMMARY = first.SNAPSHOT / "correction.json"


def fresh(x, y):
    import numpy as np

    def d(a, b):
        return np.hypot(x - a, y - b)

    ring = np.exp(-(((d(-0.21, 0.13) - 0.274) / 0.092) ** 2))
    dx = np.abs(x + 0.254)
    dy = np.abs(y - 0.205)
    cross = ((dx < 0.061) & (dy < 0.349)) | ((dy < 0.091) & (dx < 0.332))
    patch = np.exp(-((d(-0.17, -0.31) / 0.24) ** 2))
    bands = patch * (0.5 + 0.5 * np.sin(63 * x + 74 * y + 2.11 * np.cos(8 * x - 4 * y)))
    dots = [
        np.exp(-((d(a, b) / s) ** 2))
        for a, b, s in (
            (0.17, -0.112, 0.029),
            (0.179, -0.254, 0.022),
            (-0.064, 0.712, 0.011),
            (0.125, 0.625, 0.037),
            (0.312, -0.521, 0.014),
            (-0.458, -0.281, 0.031),
            (-0.308, 0.285, 0.042),
            (0.573, 0.125, 0.021),
        )
    ]
    return np.stack((ring, cross, bands, np.maximum.reduce(dots)))


def trace(x, y, motion, start, end):
    import numpy as np

    if motion == "translation":
        u = x - 0.742 * (start - end)
        v = y + 0.418 * (start - end)
    else:
        assert motion == "shear"

        def phase(t):
            return 0.0 if t in (0.0, 1.0) else math.sin(t * math.pi)

        def first(v, p):
            return 0.346 * p * np.sin(math.pi * (v + 0.1))

        def second(u, p):
            return 0.491 * p * np.sin(math.pi * (u + 0.14))

        v = y - second(x, phase(end))
        u = x - first(v, phase(end))
        u = u + first(v, phase(start))
        v = v + second(u, phase(start))
    return (u + 1) % 2 - 1, (v + 1) % 2 - 1


def cases(label):
    levels, paint, mapping = (
        (OLD, first.paint, first.departure) if label == "repeat" else (NEW, fresh, trace)
    )
    for n, num, motion in itertools.product(*levels[:3]):
        yield from first.case(
            n, num, motion, extra=True, patterns=levels[3], signal=paint, mapping=mapping
        )
        print(label, n, num, motion, flush=True)


def replay(ledger, levels):
    out = {}
    for method, baseline in [("limited", "bilinear"), ("bfecc", "bilinear"), ("bfecc", "limited")]:
        d = first.report(ledger, levels, NAMES, method, baseline)
        out[method + "_vs_" + baseline] = dict(
            passed=d["passed"], result=d["main"][method], groups=d["groups"]
        )
    return out


def check_regression(p):
    def stable(file):
        with file.open(encoding="ascii", newline="") as f:
            return [r for r in csv.DictReader(f) if r["method"] in NAMES[:2]]

    a = stable(first.LEDGER)
    assert len(a) == 72 * 2 * 4 and a == stable(p)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--run", action="store_true")
    a = p.parse_args()
    report = {}
    for label, levels in [("repeat", OLD), ("fresh", NEW)]:
        ledger = first.SNAPSHOT / ("correction-" + label + ".csv")
        if a.run:
            stream = io.StringIO()
            writer = csv.DictWriter(stream, first.FIELDS, lineterminator="\n")
            writer.writeheader()
            writer.writerows(cases(label))
            ledger.write_bytes(stream.getvalue().encode("ascii"))
        if label == "repeat":
            check_regression(ledger)
        report[label] = replay(ledger, levels)
        for name, data in report[label].items():
            record = data["result"]
            print(
                label,
                name,
                data["passed"],
                record["wins"],
                record["median_gain"],
                record["worst"],
                record["min_gain"],
                flush=True,
            )
    if a.run:
        SUMMARY.write_bytes((json.dumps(report, indent=2) + "\n").encode())
    assert report == json.loads(SUMMARY.read_bytes())
