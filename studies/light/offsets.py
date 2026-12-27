"""Validate the subpixel addressing contrast on hardware and software backends."""

import argparse
import itertools
import json
from collections import defaultdict
import math
from advect_stats import CACHE, ROOT, SNAPSHOT, digest, data

VARIANTS = tuple(
    a + "_" + b for a, b in itertools.product(("absolute", "relative"), ("rounded", "truncated"))
)
BACKENDS = ("hardware", "swift")


def run(folder):
    meta = json.loads((folder / "offsets.json").read_bytes())
    assert meta["source"] == digest(ROOT / "skills" / "realism-lab" / "scripts" / "advect.mjs")
    assert set(meta["variants"]) == set(VARIANTS) and len(set(meta["variants"].values())) == 4
    assert len(meta["sessions"]) == 2
    for i, d in enumerate(meta["sessions"]):
        assert ("swiftshader" in d["renderer"].lower()) == bool(i)
    if folder != SNAPSHOT:
        assert meta["inputs"] == digest(folder / "inputs.json")
    expected = set(
        itertools.product(
            BACKENDS, VARIANTS, ("movie",), ("bilinear", "bfecc", "inverse"), (1, 8, 16, 24)
        )
    )
    expected.update(
        itertools.product(BACKENDS, VARIANTS, ("checker",), ("x+", "x-", "y+", "y-"), range(12, 26))
    )
    groups = defaultdict(list)
    masks = json.loads((folder / "offset-masks.json").read_bytes())
    for r in data(folder / "offsets.csv"):
        backend, name, case = r["backend"], r["variant"], r["case"]
        key = backend, name, case, r["mode"], int(r["index"])
        assert key in expected
        expected.remove(key)
        w, h = (160, 160) if case == "movie" else (257, 193)
        assert 0 <= int(r["x"]) < w and 0 <= int(r["y"]) < h
        mean, peak = float(r["mean"]), float(r["peak"])
        assert 0 <= mean <= peak and math.isfinite(peak)
        assert 0 <= int(r["over01"]) <= int(r["over001"]) <= w * h
        assert (peak > 0.01) == (int(r["over01"]) > 0)
        assert (peak > 0.001) == (int(r["over001"]) > 0)
        if case == "checker" and int(r["over01"]):
            mask = masks.pop(",".join(map(str, key)))
            col = r["mode"].startswith("x")
            assert set(mask) <= {"0", "1"} and len(mask) == (w if col else h)
            assert mask.count("1") * (h if col else w) == int(r["over01"])
            assert mask[int(r["x"] if col else r["y"])] == "1"
        groups[(backend, case, name)].append((peak, mean, int(r["over01"])))
    assert not expected and not masks

    def group(backend, case):
        def score(rows):
            return dict(
                cases=len(rows),
                failed=sum(v[0] > 0.01 for v in rows),
                max_mean=max(v[1] for v in rows),
                peak=max(v[0] for v in rows),
                exceedances=sum(v[2] for v in rows),
            )

        summary = {k: score(groups[backend, case, k]) for k in VARIANTS}

        def factor(pattern):
            return all((s["failed"] == 0) == (pattern in k) for k, s in summary.items())

        return dict(variants=summary, relative=factor("relative"), rounded=factor("rounded"))

    return {b: {c: group(b, c) for c in ("movie", "checker")} for b in BACKENDS}


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    folder = CACHE / "advection" if a.live_cache else SNAPSHOT
    result = run(folder)
    path = folder / "offsets-stats.json"
    if a.live_cache:
        path.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    assert result == json.loads(path.read_bytes())
    for b, cases in result.items():
        for case, info in cases.items():
            print(
                b,
                case,
                info["relative"],
                info["rounded"],
                [(k, v["failed"], v["peak"]) for k, v in info["variants"].items()],
            )
