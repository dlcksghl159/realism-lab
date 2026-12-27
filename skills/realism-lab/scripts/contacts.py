#!/usr/bin/env python3
"""Planted marker drift in a rigid support frame. Metres, seconds, Y up."""

import argparse
import csv
import json
import math
from pathlib import Path


def samples(path, keys):
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        rows = csv.DictReader(f)
        fields = rows.fieldnames
        if (
            not fields
            or len(fields) != len(set(fields))
            or not set(keys).issubset(fields)
        ):
            raise ValueError(f"{path.name} expected {', '.join(keys)}")
        for i, row in enumerate(rows, 2):
            if None in row or not all((row[k] or "").strip() for k in keys):
                raise ValueError(f"{path.name} missing field at line {i}")
            for key in keys:
                if key in {"support", "marker", "planted"}:
                    row[key] = row[key].strip()
                else:
                    v = float(row[key])
                    if not math.isfinite(v):
                        raise ValueError(f"{path.name} bad number at line {i}")
                    row[key] = v
            yield i, row


def read_poses(path):
    # Quaternion rotates from the support into world space. q and -q coincide.
    poses = {}
    keys = ("time_s", "support", "x_m", "y_m", "z_m", "qx", "qy", "qz", "qw")
    for i, row in samples(path, keys):
        k = (row["time_s"], row["support"])
        if k in poses:
            raise ValueError(f"duplicate support pose at line {i}")
        q = tuple(row[c] for c in keys[5:])
        size = math.hypot(*q)
        if abs(size - 1) > 1e-3:
            raise ValueError(f"expected unit quaternion at line {i}")
        poses[k] = (tuple(row[c] for c in keys[2:5]), tuple(c / size for c in q))
    if not poses:
        raise ValueError("empty pose table")
    return poses


def local(point, position, rotation):
    # Rotate the translated point by the conjugate of a unit quaternion.
    a, b, c, w = rotation
    x, y, z = (v - o for v, o in zip(point, position, strict=True))
    tx, ty, tz = 2 * (c * y - b * z), 2 * (a * z - c * x), 2 * (b * x - a * y)
    return (
        x + w * tx + c * ty - b * tz,
        y + w * ty + a * tz - c * tx,
        z + w * tz + b * tx - a * ty,
    )


def analyze(path, poses=None, plane_y_m=None, max_gap_s=None):
    if plane_y_m is not None and not math.isfinite(plane_y_m):
        raise ValueError("plane height must be finite")
    if max_gap_s is not None and (not math.isfinite(max_gap_s) or max_gap_s <= 0):
        raise ValueError("max gap must be finite and positive")
    table = read_poses(poses) if poses is not None else None
    tracks = {}
    windows = []
    keys = ("time_s", "marker", "support", "planted", "x_m", "y_m", "z_m")
    for i, row in samples(path, keys):
        if row["planted"] not in ("0", "1"):
            raise ValueError(f"bad planted flag at line {i}")
        marker, support, t = row["marker"], row["support"], row["time_s"]
        last, w = tracks.get(marker, (-math.inf, None))
        if t <= last:
            raise ValueError(f"need increasing timestamps per marker at line {i}")
        if row["planted"] == "0":
            tracks[marker] = (t, None)
            continue
        x, y, z = row["x_m"], row["y_m"], row["z_m"]
        if table is not None:
            if (t, support) not in table:
                raise ValueError(
                    f"missing same-time pose for {support} at marker line {i}"
                )
            x, y, z = local((x, y, z), *table[t, support])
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
            if (
                max_gap_s is not None
                and gap > max_gap_s
                and not math.isclose(gap, max_gap_s, rel_tol=1e-9)
            ):
                raise ValueError(f"contact gap exceeds limit at line {i}")
            w["path_mm"] += step * 1000
            w["max_gap_s"] = max(w["max_gap_s"], gap)
            w["max_speed_m_s"] = max(w["max_speed_m_s"], step / gap)
        ax, ay, az = w["anchor"]
        w["max_drift_mm"] = max(w["max_drift_mm"], 1000 * math.hypot(x - ax, z - az))
        w["vertical_delta_mm"] = max(w["vertical_delta_mm"], 1000 * abs(y - ay))
        if plane_y_m is not None:
            delta = 1000 * (y - plane_y_m)
            w["min_clearance_mm"] = min(w.get("min_clearance_mm", delta), delta)
            w["max_clearance_mm"] = max(w.get("max_clearance_mm", delta), delta)
        w["previous"] = (x, z)
        w["samples"] += 1
        w["end_s"] = t
        tracks[marker] = (t, w)
    for w in windows:
        w.pop("previous")
        w.pop("anchor")
        if not all(math.isfinite(v) for v in w.values() if isinstance(v, float)):
            raise ValueError("non-finite distance or rate")
    usable = [w for w in windows if w["samples"] >= 2]
    if not usable:
        raise ValueError("no contact interval with two or more samples")
    return dict(
        measure="local XZ travel since plant, support-local Y up, millimetres",
        coordinates="world with matching poses"
        if table is not None
        else "support local",
        plane_y_m=plane_y_m,
        note="Validate fixed marker and plant intervals. Rotation over the toe can be intentional.",
        isolated_samples=len(windows) - len(usable),
        windows=usable,
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "csv",
        type=Path,
        help="Marker positions in local metres, or world metres with --poses",
    )
    p.add_argument(
        "--poses", type=Path, help="Same-time rigid support world poses, qx qy qz qw"
    )
    p.add_argument(
        "--plane-y-m",
        type=float,
        help="Signed distance to this local Y plane, negative below",
    )
    p.add_argument(
        "--max-gap-s", type=float, help="Reject longer gaps inside a contact interval"
    )
    args = p.parse_args()
    try:
        print(
            json.dumps(
                analyze(args.csv, args.poses, args.plane_y_m, args.max_gap_s),
                indent=2,
                allow_nan=False,
            )
        )
    except (ValueError, OSError, csv.Error) as e:
        p.exit(2, f"contacts: {e}\n")
