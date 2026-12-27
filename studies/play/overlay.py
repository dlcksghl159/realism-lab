"""Compare depth readbacks from the browser with the offline geometry result."""

import argparse
from statistics import median
import json
import gzip
from ray_scores import STUDY, read

DRIVERS = ("hardware", "software")
VARIANTS = ("native", "adjusted", "plane")
DEST = STUDY / "overlay.json.gz"
CACHE = STUDY.parents[2] / ".local" / "mesh"
LIMIT = 768 * 432 * 0.0025


def collect():
    result = {}
    for backend in DRIVERS:
        result[backend] = {}
        for method in VARIANTS:
            data = json.loads((CACHE / f"{backend}-{method}.json").read_bytes())
            result[backend][method] = {
                k: {r["pose"]: [r["a"], r["b"]] for r in items}
                for k, items in data.items()
            }
    return result


def inspect(data):
    measured = read(STUDY / "transfer.json.gz")
    assert set(data) == set(DRIVERS)
    report = {}
    for driver in DRIVERS:
        assert set(data[driver]) == set(VARIANTS)
        for variant, run in data[driver].items():
            assert set(run) == {"source", "uniform", "guarded", "count"}
            deviations = []
            per_mode = {}
            alarm = 0
            for treatment, values in run.items():
                assert set(values) == set(measured["scores"])
                diff = []
                for pose, (a, b) in values.items():
                    assert min(a, b) >= 0 and a + b <= 768 * 432
                    if treatment == "source":
                        assert a == b == 0
                        continue
                    row = measured["scores"][pose][treatment]["all"]
                    x, y = row["switched"], row["depth_only"]
                    d = abs(a + b - x - y)
                    if max(abs(a - x), abs(b - y), d) >= LIMIT:
                        alarm += 1
                    deviations.append(d)
                    diff.append(d)
                if diff:
                    per_mode[treatment] = [median(diff), max(diff)]
            gain = median(
                100 * (1 - sum(run["count"][k]) / sum(run["uniform"][k]))
                for k in measured["views"]
            )
            assert len(deviations) == 252
            report[f"{driver}-{variant}"] = dict(
                typical=median(deviations),
                peak=max(deviations),
                rows=per_mode,
                alarms=alarm,
                gain=gain,
            )
            if variant == "plane":
                assert not alarm and abs(gain - 97.60763) < 1
    return report


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--collect", action="store_true")
    if p.parse_args().collect:
        result = collect()
        inspect(result)
        DEST.write_bytes(
            gzip.compress(
                json.dumps(result, separators=(",", ":"), sort_keys=True).encode(),
                mtime=0,
            )
        )
    for name, results in inspect(read(DEST)).items():
        print(name, results)
