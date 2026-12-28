"""Reconstruct the dense and sampled clocks, check every query budget and classify events."""

from collections import Counter, defaultdict
from gzip import decompress
from itertools import product
import math
import argparse
import json

from screen import ACTORS, HERE

CLIPS = ("Full", "Split", "Slide", "Low", "Passing", "Railing")
POLICIES = ("Hold", "Confirm", "Stagger", "StaggerCheck", "Clock")
PERIODS = (1, 3, 6, 12, 24)
LENGTHS = (12, 24, 34, 35, 36, 37, 48, 72, 96, 144)
CAP = 36 * 2048


def change(n, d):
    return (2048 * (3 * n - d) + d) // (2 * d)


def dense(steps, period=1, phase=0):
    """Independent integer score at a full or decimated clock."""
    value = 0
    for t in range(phase, 288, period):
        v = steps[t]
        if v > 0 and value + period * v >= CAP:
            return t + (CAP - value - 1) // v
        value = max(0, value + period * v)
    return -1


class Checks:
    def __init__(self):
        self.counts = Counter()
        self.errors = []
        self.peak = 0

    def add(self, desired, shots, readings):
        c = self.counts
        c["clips"] += 1
        c["phase_sensitive"] += int(len({r[0] >= 0 for r in readings}) > 1)
        for t, total, extra, peak, checked in readings:
            c["trials"] += 1
            c["desired"] += int(desired >= 0)
            c["detected"] += int(t >= 0)
            c["extra_alert"] += int(t >= 0 > desired)
            c["lost"] += int(desired >= 0 > t)
            c["zero"] += int(t >= 0 and shots[t][0] == 0)
            c["queries"] += total
            c["additional"] += extra
            c["refreshes"] += checked
            self.peak = max(self.peak, peak)
            if t >= 0 and desired >= 0:
                c["early"] += int(t < desired)
                c["late"] += int(t > desired)
                c["exact"] += int(t == desired)
                self.errors.append(abs(t - desired))

    def summary(self):
        e = sorted(self.errors)
        metrics = dict(self.counts, peak=self.peak)
        if e:
            metrics.update(
                mean_abs_ticks=round(sum(e) / len(e), 6),
                p95_ticks=e[math.ceil(0.95 * len(e)) - 1],
                max_ticks=e[-1],
            )
        return metrics


def sources():
    return [
        json.loads(decompress((HERE / f"{p}.json.gz").read_bytes()))
        for p in ("shutter", "notice-runs")
    ]


def score():
    inputs, rows = sources()
    cases = list(product(ACTORS, range(8), LENGTHS, CLIPS))
    assert len(inputs) == len(rows) == len(cases) == 1440
    groups = defaultdict(lambda: defaultdict(Checks))
    shadow = {}
    for i, (case, raw, record) in enumerate(zip(cases, inputs, rows)):
        name, k, n, clip = case
        actor, a, b, dt, rule, size, frames = raw
        assert [name, 13 + 45 * k, (3, 26)[k % 2], n, clip] == [actor, a, b, dt, rule]
        assert len(frames) == n + 18 * int(clip == "Split")
        assert 0 < size <= 65536 and all(
            0 <= h <= size and 0 <= bits <= 511 for h, bits in frames
        )
        assert len(record) == sum(PERIODS)
        timing = clip in ("Full", "Split")
        if timing:
            if name == ACTORS[0] and k == 0:
                shadow[n, clip] = record
            assert shadow[n, clip] == record
            assert all((count, bits) in ((0, 0), (size, 511)) for count, bits in frames)
        shots = [(0, 0)] * 37 + frames + [(0, 0)] * (251 - len(frames))
        gain = [change(h, size) for h, _ in shots]
        wanted = dense(gain)
        if clip == "Full":
            assert wanted == (72 if n >= 36 else -1)
        if clip == "Split":
            a = n // 2
            first = 72 if a >= 36 else -1
            if a < 36 and n >= 45:
                first = 37 + 18 + 45 - 1
            assert wanted == first
        offset = 0
        for p in PERIODS:
            data = record[offset : offset + p]
            offset += p
            by_method = {m: [] for m in POLICIES}
            for phase, values in enumerate(data):
                control = dense(gain, p, phase)
                by_method["Clock"].append([control, 0, 0, 0, 0])
                assert len(values) == 4
                for j, (method, v) in enumerate(zip(POLICIES, values)):
                    event, total, extra, peak, refresh = v
                    assert -1 <= event < 288 and total - extra == 9 * 288 // p
                    assert 0 <= extra <= 9 * refresh and 0 < peak <= 9
                    if j % 2 == 0:
                        assert extra == refresh == 0
                    if j % 2 and event >= 0:
                        assert shots[event][1].bit_count() > 3
                    if p == 1:
                        assert v == values[0]
                        assert event == dense(
                            [change(z.bit_count(), 9) for _, z in shots]
                        )
                    if timing and j == 0:
                        assert event == control
                    by_method[method].append(v)
            partitions = ["all", str(p), clip, "timing" if timing else "geometry"]
            if timing and k == 0 and name == ACTORS[0]:
                partitions += ["unique_timing", "unique_timing/" + str(p)]
            for key in partitions:
                for m, decisions in by_method.items():
                    groups[key][m].add(wanted, shots, decisions)
    return {
        key: {m: g.summary() for m, g in items.items()} for key, items in groups.items()
    }


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    args = p.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    results = score()
    data = (json.dumps(results, indent=2, sort_keys=True) + "\n").encode()
    file = HERE / "notice.json"
    if args.write:
        file.write_bytes(data)
    if data != file.read_bytes():
        raise ValueError("Changed results")
    for key in ["all", "unique_timing", "geometry"]:
        print(key)
        for name, r in results[key].items():
            print(name, r)
