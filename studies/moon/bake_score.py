"""Summarize measured positions in imported clips and the separate runtime solve."""

from gzip import decompress
from hashlib import sha256
import json
from pathlib import Path
from itertools import product
import sys

HERE = Path(__file__).resolve().parent
WIDTHS = (30, 60, 120)
RIG = ["L1", "R1", "L2", "R2", "L3", "R3"]
LABELS = ["at_key", "hip", "knee", "ankle", "horizontal", "vertical", "penetration"]


class SampleGroup:
    def __init__(self):
        self.count = [0] * 7
        self.over = [0] * 7
        self.peaks = [0] * 7
        self.first_max = [None] * 7

    def add(self, values, tick, leg):
        for k, x in enumerate(values):
            if x is None:
                continue
            self.count[k] += 1
            self.over[k] += x > 100000
            if x > self.peaks[k]:
                self.peaks[k] = x
                self.first_max[k] = [tick, leg]

    def emit(self, detail=False):
        data = dict(n=self.count, above=self.over, peak_mm=[v / 1e6 for v in self.peaks])
        if detail:
            data["where"] = self.first_max
        return data


def evaluate(c):
    samples = c["rows"]
    rate = c["rate"]
    assert len(samples) == 3073 and rate in WIDTHS
    total = SampleGroup()
    groups = {k: SampleGroup() for k in [*RIG, "turn", "straight", "key", "between"]}
    exact = 960 // rate
    for i, pose in enumerate(samples):
        assert len(pose) == 7 and pose[0] in (0, 1)
        direction = groups["turn" if pose[0] else "straight"]
        timing = groups["between" if i % exact else "key"]
        for name, values in zip(RIG, pose[1:]):
            assert len(values) == 7
            assert all(x is None or type(x) is int and x >= 0 for x in values)
            assert (values[0] is not None) == (i % exact == 0)
            assert (values[4] is None) == (values[5] is None)
            assert all(values[k] is not None for k in (1, 2, 3, 6))
            for g in (total, groups[name], direction, timing):
                g.add(values, i, name)
    assert total.count[0] == 6 * (1 + 384 * rate // 120)
    assert total.count[4] and total.count[4] == total.count[5]
    added = None
    if c["layout"] != "Solve":
        assert len(c["sha256"]) == 64 and c["bytes"] > c["base"] > 0
        added = c["bytes"] - c["base"]
    ok = total.peaks[0] < 10000 and max(total.peaks[1:]) < 100000
    return dict(
        layout=c["layout"],
        rate=rate,
        added=added,
        passed=ok,
        sha256=c["sha256"],
        all=total.emit(True),
        splits={k: g.emit() for k, g in groups.items()},
    )


def score(data):
    todo = set(product(["World", "Root", "Chain"], WIDTHS)) | {("Solve", 120)}
    assert data["order"] == RIG
    results = []
    for record in data["clips"]:
        todo.remove((record["layout"], record["rate"]))
        results.append(evaluate(record))
    assert not todo
    assert len({t["all"]["n"][4] for t in results}) == 1
    accepted = [r for r in results if r["added"] and r["passed"]]
    pick = min(accepted, key=lambda r: r["added"]) if accepted else None
    return dict(
        reader=data["version"],
        metrics=LABELS,
        choice=[pick["layout"], pick["rate"]] if pick else None,
        results=results,
    )


if __name__ == "__main__":
    result = score(json.loads(decompress((HERE / "bake-runs.json.gz").read_bytes())))
    path = HERE / "bake.json"
    raw = (json.dumps(result, indent=2) + "\n").encode()
    if "--write" in sys.argv:
        path.write_bytes(raw)
    assert raw == path.read_bytes()
    for r in result["results"]:
        print(r["layout"], r["rate"], r["passed"], r["added"], *r["all"]["peak_mm"])
        if "--models" in sys.argv and r["sha256"]:
            file = HERE.parents[1] / ".local/moon" / (r["layout"] + str(r["rate"]) + ".glb")
            assert sha256(file.read_bytes()).hexdigest() == r["sha256"]
    print(result["choice"])
