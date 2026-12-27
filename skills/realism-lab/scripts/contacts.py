#!/usr/bin/env python3
"""Measure planted marker drift in support space. Metres, seconds, Y up. Standard library."""

import argparse
import csv
import json
import math
from pathlib import Path


def analyze(path):
    tracks = {}
    windows = []
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        rows = csv.DictReader(f)
        cols = {"time_s", "marker", "support", "planted", "x_m", "y_m", "z_m"}
        if (
            not rows.fieldnames
            or len(rows.fieldnames) != len(set(rows.fieldnames))
            or not cols.issubset(rows.fieldnames)
        ):
            raise ValueError(f"expected {', '.join(sorted(cols))}")
        for i, row in enumerate(rows, 2):
            if None in row or not all((row[k] or "").strip() for k in cols):
                raise ValueError(f"missing field at line {i}")
            t, x, y, z = [float(row[k]) for k in ("time_s", "x_m", "y_m", "z_m")]
            if not all(map(math.isfinite, (t, x, y, z))) or row["planted"] not in ("0", "1"):
                raise ValueError(f"bad value at line {i}")
            marker = row["marker"].strip()
            support = row["support"].strip()
            last, w = tracks.get(marker, (-math.inf, None))
            if t <= last:
                raise ValueError(f"need increasing timestamps per marker at line {i}")
            if row["planted"] == "0":
                tracks[marker] = (t, None)
                continue
            if w is None or support != w["support"]:
                w = dict(
                    marker=marker,
                    support=support,
                    start_s=t,
                    end_s=t,
                    samples=0,
                    max_drift_mm=0.0,
                    path_mm=0.0,
                    max_speed_m_s=0.0,
                    vertical_delta_mm=0.0,
                    max_gap_s=0.0,
                    anchor=(x, y, z),
                    previous=(x, z),
                )
                windows.append(w)
            else:
                step = math.dist((x, z), w["previous"])
                gap = t - w["end_s"]
                w["path_mm"] += step * 1000
                w["max_gap_s"] = max(w["max_gap_s"], gap)
                w["max_speed_m_s"] = max(w["max_speed_m_s"], step / gap)
            ax, ay, az = w["anchor"]
            w["max_drift_mm"] = max(w["max_drift_mm"], 1000 * math.hypot(x - ax, z - az))
            w["vertical_delta_mm"] = max(w["vertical_delta_mm"], 1000 * abs(y - ay))
            w["previous"] = (x, z)
            w["samples"] += 1
            w["end_s"] = t
            tracks[marker] = (t, w)
    for w in windows:
        w.pop("previous")
        w.pop("anchor")
    usable = [w for w in windows if w["samples"] >= 2]
    if not usable:
        raise ValueError("no contact interval with two or more samples")
    return dict(
        measure="local XZ travel since plant, support-local Y up, millimetres",
        note="Validate fixed marker and plant intervals. Rotation over the toe can be intentional.",
        isolated_samples=len(windows) - len(usable),
        windows=usable,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("csv", type=Path)
    args = p.parse_args()
    try:
        print(json.dumps(analyze(args.csv), indent=2, allow_nan=False))
    except (ValueError, OSError, csv.Error) as e:
        p.exit(2, f"contacts: {e}\n")
