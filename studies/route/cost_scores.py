"""Check ordering and recompute the GPU and script measurements in cost-plan.md."""

import argparse
import gzip
from hashlib import sha256
import json
from math import ceil
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TREATMENTS = ("flat", "local", "compare", "full")
SIZES = ((1280, 720), (1920, 1080), (844, 390))


def verify(profile, sources=False):
    assert profile["targets"] == [1, 52, 119, 136, 178, 191]
    versions = profile["browsers"]
    assert len(versions) == 3 and len(set(versions)) == 1
    runs = profile["runs"]
    assert len(runs) == 9 and len({r["gpu"] for r in runs}) == 1
    print(versions[0], runs[0]["gpu"])
    if sources:
        for name, digest in profile["source"].items():
            path = (ROOT / name).resolve()
            assert path.is_relative_to(ROOT)
            assert (
                sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest() == digest
            ), name
        print("Verified", len(profile["source"]), "source files")
    for i, r in enumerate(runs):
        assert r["session"] == i // 3
        w, h = SIZES[(i // 3 + i % 3) % 3]
        assert (r["width"], r["height"]) == (w, h)
        assert r["device"] == ("touch" if w == 844 else "keyboard")
        assert len(r["cpu"]) == 6
        assert all(
            0 < a["visible"] <= a["frames"] <= 500 and min(a["camera"], a["panel"]) > 0
            for a in r["cpu"]
        )
        draws = r["draws"]
        assert [x[:3] for x in draws] == [
            [target, rep, (rep + shift) % 4]
            for target in profile["targets"]
            for rep in range(24)
            for shift in (0, 1, 3, 2)
        ]
        assert all(
            submit >= 0 and min(calls, tris, ns) > 0
            for _, _, _, submit, calls, tris, ns in draws
        )
        for j in range(0, len(draws), 4):
            flat, local, compare, full = sorted(draws[j : j + 4], key=lambda a: a[2])
            assert full[4] > compare[4] > local[4] == flat[4]
            assert full[5] > local[5] == flat[5]


def q(values, p):
    return sorted(values)[ceil(len(values) * p) - 1]


def distribution(samples):
    return (
        len(samples),
        median(samples),
        q(samples, 0.95),
        sum(v > 16.667 for v in samples),
    )


def summary(runs):
    GPU, CPU = [], []
    for i in range(4):
        rows = [x for r in runs for x in r["draws"] if x[2] == i]
        GPU.append(distribution([x[6] / 1e6 for x in rows]))
        CPU.append(distribution([x[3] / 1e3 for x in rows]))
    paired = []
    for r in runs:
        for j in range(0, len(r["draws"]), 4):
            data = sorted(r["draws"][j : j + 4], key=lambda x: x[2])
            paired.append(data[3][6] / data[1][6])
    return GPU, CPU, median(paired)


def show(data, raw=False):
    print(
        "Treatment n, GPU median and p95 (ms), samples above 16.667 ms, CPU submit median and p95 (ms)"
    )
    for w, h in SIZES:
        group = [r for r in data["runs"] if r["width"] == w]
        assert len(group) == 3
        gpu, cpu, pairs = summary(group)
        print(w, h)
        for i, label in enumerate(TREATMENTS):
            n, med, tail, slow = gpu[i]
            print(
                label,
                n,
                f"{med:.4f}",
                f"{tail:.4f}",
                slow,
                f"{cpu[i][1]:.4f}",
                f"{cpu[i][2]:.4f}",
            )
        passed = gpu[1][2] <= gpu[3][2]
        print("Pooled paired ratio", round(pairs, 4))
        for r in group:
            timings, _, ratio = summary([r])
            passed &= timings[1][1] <= 0.8 * timings[3][1]
            print(
                "Session",
                r["session"],
                "medians",
                *(f"{x[1]:.4f}" for x in timings),
                "paired",
                round(ratio, 4),
            )
        print("Fallback meets both conditions", passed)
        for component in ("camera", "panel"):
            times = [t[component] / 1000 / t["frames"] for r in group for t in r["cpu"]]
            print(
                component,
                "ms per frame per run",
                *(f"{x:.4f}" for x in (min(times), median(times), max(times))),
            )
            if raw:
                print(*(f"{t:.4f}" for t in times))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--local", action="store_true")
    p.add_argument(
        "--sources",
        action="store_true",
        help="Verify source digests on the original release",
    )
    p.add_argument("--raw", action="store_true")
    args = p.parse_args()
    folder = ROOT / ".local/route" if args.local else HERE
    profile = json.loads(gzip.decompress((folder / "cost.json.gz").read_bytes()))
    verify(profile, args.sources)
    show(profile, args.raw)
