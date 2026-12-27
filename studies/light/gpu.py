"""Validate transport timings, all placement triples and exact CPU ledger cross-links."""

import argparse
from collections import defaultdict
import csv
import hashlib
import itertools
import json
import math
from statistics import median
from data import CACHE, ROOT, SNAPSHOT

NAMES = ("bilinear", "limited", "bfecc")
ORDERS = ["012", "120", "201", "210", "102", "021"]


def data(file):
    with file.open(encoding="ascii", newline="") as f:
        return list(csv.DictReader(f))


def stats(sequence):
    a = sorted(sequence)
    return dict(
        count=len(a), median=round(median(a), 7), p95=round(a[math.ceil(0.95 * len(a)) - 1], 7)
    )


def report(folder):
    info = json.loads((folder / "gpu.json").read_bytes())
    assert info["sizes"] == [512, 1024] and info["draws"] == 4 and info["repeats"] == 72
    assert info["steps"] == 64 and info["warmups"] == 24
    shader = (ROOT / "docs" / "dye.js").read_bytes().replace(b"\r\n", b"\n")
    assert info["source"] == hashlib.sha256(shader).hexdigest()
    systems = info["sessions"]
    assert len(systems) == 3 and len({(s["renderer"], s["browser"]) for s in systems}) == 1
    assert not any(
        token in systems[0]["renderer"].lower()
        for token in ("swiftshader", "llvmpipe", "software", "basic render")
    )

    def addr(x):
        return x["motion"], x["source"], x["method"], int(x["quarter"])

    cpu = {
        addr(x): float(x["mae"])
        for x in data(SNAPSHOT / "correction-fresh.csv")
        if x["steps"] == "64" and x["grid"] == "160"
    }
    assert len(cpu) == 96
    checked = set()
    grid = data(folder / "gpu-fields.csv")
    worst = 0
    for s, session in enumerate(systems):
        errors = []
        peaks = []
        for row in grid:
            if int(row["session"]) != s:
                continue
            pos = addr(row)
            key = (s, *pos)
            assert pos in cpu and key not in checked
            ref = float(row["cpu_vs_truth"])
            d = float(row["mae_vs_cpu"])
            e = float(row["mae_vs_truth"])
            peak = float(row["max_vs_cpu"])
            assert 0 <= d <= 0.001 and d <= peak <= 0.05
            assert -0.000001 <= float(row["min_value"]) <= float(row["max_value"]) <= 1.000001
            assert abs(ref - cpu[pos]) <= 1.0e-12 and abs(e - ref) <= d + 1.0e-12
            checked.add(key)
            errors.append(d)
            peaks.append(peak)
            worst = max(worst, abs(e - ref))
        assert (len(errors), max(errors), max(peaks)) == (
            96,
            session["worstMean"],
            session["worstMax"],
        )
    assert len(grid) == len(checked) == 288

    times = data(folder / "gpu-times.csv")
    assert len(times) == 1296
    by_group = defaultdict(dict)
    groups = (range(3), (512, 1024), range(72))
    expected_keys = set(itertools.product(*groups))
    for row in times:
        s, n, repeat, slot, idx, ns = map(
            int, (row[k] for k in ("session", "size", "round", "order", "step", "elapsed_ns"))
        )
        key = s, n, repeat
        assert key in expected_keys and slot in range(3) and 0 < ns < 2**53
        i = repeat + 24
        assert idx == (i * 17 + s * 13) % 61
        order = ORDERS[(i + 3 * (n == 1024) + 2 * s) % 6]
        method = row["method"]
        assert NAMES[int(order[slot])] == method and method not in by_group[key]
        by_group[key][method] = ns / 4.0e6
    assert set(by_group) == expected_keys and all(len(x) == 3 for x in by_group.values())

    def results(n, s=None):
        cases = [v for key, v in by_group.items() if key[1] == n and (s is None or s == key[0])]
        assert len(cases) == (216 if s is None else 72)
        return dict(
            milliseconds={m: stats(x[m] for x in cases) for m in NAMES},
            ratios={
                a + "_vs_" + b: stats(x[a] / x[b] for x in cases)
                for a, b in (("limited", "bilinear"), ("bfecc", "bilinear"), ("bfecc", "limited"))
            },
        )

    return dict(
        queries=len(times),
        checks=len(grid),
        fields_per_session=96,
        max_truth_mae_change=worst,
        maximum_mean=max(v["worstMean"] for v in systems),
        peak=max(v["worstMax"] for v in systems),
        overall={str(n): results(n) for n in info["sizes"]},
        sessions=[{str(n): results(n, s) for n in info["sizes"]} for s in range(3)],
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    folder = CACHE / "gpu" if a.live_cache else SNAPSHOT
    result = report(folder)
    summary = folder / "gpu-stats.json"
    if a.live_cache:
        summary.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    assert result == json.loads(summary.read_bytes())
    print("GPU fidelity", result["checks"], result["maximum_mean"], result["peak"])
    for n, row in result["overall"].items():
        print(n, row)
