"""Check the complete sampled-field validation ledger and balanced timing experiment."""

from collections import Counter
import argparse
import hashlib
import itertools
import json
import math
from statistics import median
from data import CACHE, ROOT, SNAPSHOT
from gpu import data, stats, ORDERS

SOLVERS = ("bilinear", "bfecc", "inverse")
SIZES = (512, 1024)
OUTPUTS = ("advect.json", "advect-fields.csv", "advect-times.csv", "advect-stats.json")


def digest(path):
    return hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def run(folder):
    meta = json.loads((folder / "advect.json").read_bytes())
    assert meta["sizes"] == list(SIZES) and meta["draws"] == 4
    assert meta["warmups"] == 24 and meta["repeats"] == 72
    assert meta["source"] == digest(ROOT / "skills" / "realism-lab" / "scripts" / "advect.mjs")
    if folder != SNAPSHOT:
        assert meta["inputs"] == digest(folder / "inputs.json")
    ids = set()
    for i in range(3):
        ids.update(
            itertools.product((i,), ("movie", "reverse", "strong"), (160,), SOLVERS, (1, 8, 16, 24))
        )
        for s in SIZES:
            ids.update(itertools.product((i,), ("n" + str(s),), (s,), SOLVERS, (4,)))
    assert len(ids) == 126 and len(meta["sessions"]) == 3
    checks = data(folder / "advect-fields.csv")
    assert len(checks) == len(ids)
    means = [0.0] * 3
    peaks = [0.0] * 3
    for r in checks:
        s = int(r["session"])
        address = s, r["name"], int(r["size"]), r["method"], int(r["step"])
        assert address in ids
        ids.remove(address)
        mae, peak, lo, hi = [
            float(r[k]) for k in ("mean_error", "max_error", "min_value", "max_value")
        ]
        assert math.isfinite(lo) and math.isfinite(hi) and hi >= lo
        assert 0 <= mae <= 0.0001 and mae <= peak <= 0.01
        means[s] = max(mae, means[s])
        peaks[s] = max(peak, peaks[s])
    assert not ids
    machines = set()
    for i, system in enumerate(meta["sessions"]):
        machines.add((system["renderer"], system["browser"]))
        assert not any(
            k in system["renderer"].lower()
            for k in ("swiftshader", "llvmpipe", "software", "basic render")
        )
        assert system["maxMean"] == means[i] and system["maxPoint"] == peaks[i]
    assert len(machines) == 1
    samples = data(folder / "advect-times.csv")
    assert len(samples) == 1296
    cursor = iter(samples)
    cases = {}
    for s in range(3):
        for j in range(72):
            i = j + 24
            for slot in [1, 0] if (i + s) % 2 else [0, 1]:
                order = ORDERS[(i + 3 * slot + 2 * s) % len(ORDERS)]
                n = SIZES[slot]
                group = {}
                for p, idx in enumerate(order):
                    r = next(cursor)
                    method = SOLVERS[int(idx)]
                    assert (
                        int(r["session"]),
                        int(r["size"]),
                        int(r["round"]),
                        int(r["order"]),
                        r["method"],
                    ) == (s, n, j, p, method)
                    sample = int(r["elapsed_ns"])
                    assert 0 < sample < 2**53
                    group[method] = sample / 4e6
                cases[s, n, j] = group

    def report(size, session=None):
        matched = [
            g for (s, n, j), g in cases.items() if n == size and (session is None or s == session)
        ]
        assert len(matched) == (216 if session is None else 72)
        assert set(Counter(tuple(m) for m in matched).values()) == {len(matched) // 6}
        times = {k: stats(g[k] for g in matched) for k in SOLVERS}
        ratios = {
            a + "_vs_" + b: stats(g[a] / g[b] for g in matched)
            for a, b in (("bfecc", "bilinear"), ("inverse", "bilinear"), ("inverse", "bfecc"))
        }
        # Evaluate the decision on unrounded statistics.
        p95 = sorted(g["inverse"] for g in matched)[math.ceil(0.95 * len(matched)) - 1]
        ratio = median(g["inverse"] / g["bfecc"] for g in matched)
        return dict(milliseconds=times, ratios=ratios, under_limit=p95 < 0.5 and ratio <= 1.25)

    sessions = [{str(n): report(n, s) for n in SIZES} for s in range(3)]
    return dict(
        checks=len(checks),
        queries=len(samples),
        max_mean=max(means),
        peak=max(peaks),
        overall={str(n): report(n) for n in SIZES},
        sessions=sessions,
        meets=all(session["1024"]["under_limit"] for session in sessions),
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    folder = CACHE / "advection" if a.live_cache else SNAPSHOT
    results = run(folder)
    path = folder / "advect-stats.json"
    if a.live_cache:
        path.write_bytes((json.dumps(results, indent=2, allow_nan=False) + "\n").encode())
    assert results == json.loads(path.read_bytes())
    for k in ("max_mean", "peak", "overall", "meets"):
        print(k, results[k])
