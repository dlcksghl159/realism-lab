"""Replay every flat boot window through the installed marker interface."""

import csv
from math import atan2, cos, sin
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

from capture import CACHE, METHODS, read
from gait import measure

sys.path.insert(
    0, str(Path(__file__).resolve().parents[2] / "skills/realism-lab/scripts")
)
import contacts


def export(folder, hz, rows):
    folder.mkdir(parents=True, exist_ok=True)
    with (
        (folder / "boots.csv").open("w", newline="", encoding="utf8") as stream,
        (folder / "poses.csv").open("w", newline="", encoding="utf8") as transforms,
    ):
        m, q = (csv.writer(f, lineterminator="\n") for f in (stream, transforms))
        m.writerow("time_s,marker,support,planted,x_m,y_m,z_m".split(","))
        q.writerow("time_s,support,x_m,y_m,z_m,qx,qy,qz,qw".split(","))
        for row in rows:
            tick, ox, oz, c, s = row[:5]
            time = tick / hz
            half = 0.5 * atan2(s, c)
            q.writerow([time, "deck", ox, 0, oz, 0, sin(half), 0, cos(half)])
            for i, method in enumerate(METHODS):
                for side in range(2):
                    k = 11 + i * 30 + side * 14
                    m.writerow(
                        [
                            time,
                            method + str(side),
                            "deck",
                            int(row[k]),
                            *row[k + 11 : k + 14],
                        ]
                    )


def compare(folder, hz, rows):
    export(folder, hz, rows)
    report = contacts.analyze(folder / "boots.csv", folder / "poses.csv", 0, 1 / hz)
    windows = {(w["marker"], round(hz * w["start_s"])): w for w in report["windows"]}
    error = 0.0
    isolated = 0
    for i, method in enumerate(METHODS):
        check = measure(rows, hz, 11 + i * 30)
        isolated += check["isolated"]
        for result in check["windows"]:
            w = windows.pop((method + str(result["foot"]), result["first"]))
            assert w["samples"] == result["samples"]
            error = max(
                error,
                abs(w["max_drift_mm"] - result["drift"]),
                abs(
                    max(w["max_clearance_mm"], -w["min_clearance_mm"])
                    - result["height"]
                ),
            )
    assert not windows and isolated == report["isolated_samples"]
    return len(report["windows"]), isolated, error


def replay():
    CACHE.mkdir(exist_ok=True, parents=True)
    count = single = 0
    peak = 0.0
    with TemporaryDirectory(dir=CACHE) as tmp:
        for hz, path, moving, rows in read():
            keep = hz == 60 and path == "weave" and moving
            n, k, err = compare(CACHE / "example" if keep else Path(tmp), hz, rows)
            count += n
            single += k
            peak = max(peak, err)
    assert count == 3920 and single == 24 and peak < 1e-7
    return count, single, peak


if __name__ == "__main__":
    print("Intervals, isolated samples and peak difference (mm)", *replay())
