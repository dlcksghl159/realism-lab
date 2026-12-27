"""Convert actual physics streams to the portable marker CSV contract."""

from argparse import ArgumentParser
import csv
from math import atan2, cos, sin
import sys
from tempfile import TemporaryDirectory
from pathlib import Path

from traces import CACHE, HERE, MARKS, RIDE, SETTLE, read
from score import ride

sys.path.insert(0, str(HERE.parents[1] / "skills/realism-lab/scripts"))
import contacts


def save(folder, rate, rows):
    folder.mkdir(parents=True, exist_ok=True)
    with (
        (folder / "world.csv").open("w", encoding="utf8", newline="") as markers,
        (folder / "poses.csv").open("w", encoding="utf8", newline="") as poses,
    ):
        m, q = (csv.writer(f, lineterminator="\n") for f in (markers, poses))
        m.writerow("time_s,marker,support,planted,x_m,y_m,z_m".split(","))
        q.writerow("time_s,support,x_m,y_m,z_m,qx,qy,qz,qw".split(","))
        for row in rows[SETTLE:]:
            t = row[0] / rate
            half = 0.5 * atan2(row[5], row[4])
            q.writerow([t, "deck", *row[1:4], 0, sin(half), 0, cos(half)])
            for i in range(len(MARKS) * len(RIDE)):
                k = 11 + 7 * i
                m.writerow(
                    [
                        t,
                        f"p{i // 4}_{RIDE[i % 4]}",
                        "deck",
                        int(row[k + 6]),
                        *row[k : k + 3],
                    ]
                )


def compare(folder, rate, results):
    out = contacts.analyze(
        folder / "world.csv", folder / "poses.csv", plane_y_m=0, max_gap_s=1 / rate
    )
    windows = out["windows"]
    assert len(windows) == 16 and not out["isolated_samples"]
    for w, r in zip(windows, results, strict=True):
        assert w["marker"] == f"p{r['mark']}_{r['method']}" and w["samples"] == rate * 3
        normal = max(-w["min_clearance_mm"], w["max_clearance_mm"])
        assert abs(normal - 1000 * r["normal"]) < 1e-8
        yield abs(w["max_drift_mm"] - 1000 * r["peak"])


def replay(all_runs):
    CACHE.mkdir(parents=True, exist_ok=True)
    diffs = []
    with TemporaryDirectory(dir=CACHE) as tmp:
        for engine, rate, case, rows in read():
            if case["kind"] != "ride":
                continue
            sample = (
                engine == "jolt"
                and rate == 60
                and case["route"] == "turntable"
                and case["sync"]
            )
            if not all_runs and not sample:
                continue
            path = CACHE / "example" if sample else Path(tmp)
            save(path, rate, rows)
            diffs.extend(compare(path, rate, ride(engine, rate, case, rows)))
    assert len(diffs) == (1920 if all_runs else 16)
    assert max(diffs) < 0.0001
    return len(diffs), max(diffs)


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument(
        "--all", action="store_true", help="Check all 1,920 rides, keep one example"
    )
    args = p.parse_args()
    count, diff = replay(args.all)
    print(
        count, "rides, peak drift difference from the independent yaw scorer (mm)", diff
    )
