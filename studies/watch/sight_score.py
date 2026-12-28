"""Reclassify every projected point and report paired errors without NumPy."""

from collections import defaultdict
from gzip import decompress
from hashlib import sha256
import argparse
import json
import math

from screen import (
    HERE,
    ACTORS,
    FIT,
    TEST,
    LEVELS,
    FAMILIES,
    METHODS,
    BUDGET,
    levels,
    code,
    closest,
)


def verify_masks(points, raw, count):
    assert len(points) == count
    patterns = list(zip(*(levels(u, v) for u, v in points)))
    assert len(raw) == len(patterns) == len(FAMILIES)
    for observed, values in zip(raw, patterns):
        assert all(math.isfinite(v) for v in values)
        assert observed == [sum(value < q for value in values) for q in LEVELS]


def views():
    contents = json.loads(decompress((HERE / "sight-views.json.gz").read_bytes()))
    assert (
        sha256((HERE / "sight-bank.json").read_bytes()).hexdigest() == contents["bank"]
    )
    assert set(contents["subjects"]) == set(ACTORS)
    for name in ACTORS:
        frames = contents["subjects"][name]
        assert [tuple(f["camera"]) for f in frames] == list(FIT + TEST)
        for row in frames:
            yaw, tilt, d = row["camera"]
            assert row["key"] == code(*closest(yaw, tilt))
            assert 0 < row["size"] <= 256**2
            assert len(row["points"]) == len(row["predictions"]) == len(METHODS)
            for samples, predicted, count in zip(
                row["points"], row["predictions"], BUDGET
            ):
                verify_masks(samples, predicted, count)
            if d == 2.5:
                assert row["points"][-1] == row["points"][-2]
            for key, dim in (("reference", "size"), ("check", "large")):
                if key == "check" and d == 2.5:
                    continue
                assert len(row[key]) == len(FAMILIES)
                for counts in row[key]:
                    assert sorted(counts) == counts and len(counts) == len(LEVELS)
                    assert 0 <= counts[0] <= counts[-1] <= row[dim]
            yield name, row


class Errors:
    def __init__(self):
        self.values = []
        self.signed = 0.0
        self.alerts = 0
        self.misses = 0
        self.hits = 0

    def add(self, n, den, truth, size):
        diff = n / den - truth / size
        high = 20 * truth >= 7 * size
        above = 20 * n >= 7 * den
        self.values.append(abs(diff))
        self.signed += diff
        self.hits += high
        self.alerts += above and not high
        self.misses += high and not above

    def finish(self):
        x = sorted(self.values)
        n = len(x)
        return dict(
            frames=n,
            positive=self.hits,
            alerts=self.alerts,
            misses=self.misses,
            mae=round(math.fsum(x) / n, 9),
            bias=round(self.signed / n, 9),
            p95=round(x[math.ceil(0.95 * n) - 1], 9),
            maximum=round(x[-1], 9),
        )


def evaluate():
    errors = defaultdict(lambda: defaultdict(Errors))
    pairs = defaultdict(list)
    worst = None
    for name, row in views():
        held = row["camera"][-1] != 2.5
        run = "test" if held else "fit"
        actor = run + "/" + name
        diff = 0
        size = row["size"]
        for f, family in enumerate(FAMILIES):
            keys = (run, actor, run + "/" + family)
            region = 0
            for i, truth in enumerate(row["reference"][f]):
                for p, (method, count) in enumerate(zip(METHODS, BUDGET)):
                    n = row["predictions"][p][f][i]
                    for key in keys:
                        errors[key][method].add(n, count, truth, size)
                if held:
                    large = row["check"][f][i]
                    errors["drift"]["resolution"].add(large, row["large"], truth, size)
                grid, bank = [row["predictions"][j][f][i] for j in (2, 4)]
                delta = abs(size * bank - 9 * truth) - abs(size * grid - 9 * truth)
                region += delta
                if held and (not worst or delta / (size * 9) > worst["change"]):
                    worst = dict(
                        subject=name,
                        camera=row["camera"],
                        family=family,
                        step=i,
                        truth=truth / size,
                        grid=grid / 9,
                        bank=bank / 9,
                        change=delta / (size * 9),
                    )
            pairs[keys[2]].append(
                (region / (size * 9 * len(LEVELS)), name, row["camera"])
            )
            diff += region
        for key in (run, actor):
            pairs[key].append(
                (diff / (size * 9 * len(LEVELS) * len(FAMILIES)), name, row["camera"])
            )
    paired = {}
    for key, values in pairs.items():
        paired[key] = dict(
            better=sum(v < 0 for v, *_ in values),
            worse=sum(v > 0 for v, *_ in values),
            ties=sum(v == 0 for v, *_ in values),
            best=min(values),
            worst=max(values),
        )
    grouped = {
        k: {m: data.finish() for m, data in items.items()}
        for k, items in errors.items()
    }
    return dict(comparison=paired, worst_frame=worst, scores=grouped)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    report = evaluate()
    data = (json.dumps(report, indent=2, sort_keys=True) + "\n").encode()
    dest = HERE / "sight.json"
    if args.write:
        dest.write_bytes(data)
    if dest.read_bytes() != data:
        raise ValueError("Scores changed")
    for k, metrics in report["scores"].items():
        if k in ("test", "fit", "drift"):
            for method, score in metrics.items():
                print(k, method, score)
        elif k.startswith("test/"):
            print(k, [round(g["mae"], 5) for g in metrics.values()])
    print(report["comparison"]["test"], report["worst_frame"])


if __name__ == "__main__":
    main()
