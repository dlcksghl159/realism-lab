"""Verify all 2,160 recorded queries, including every order, before computing time ratios."""

import argparse
from collections import Counter
import csv
import hashlib
import json
import math
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
SNAP = HERE / "snapshot"
WORK = HERE.parents[1] / ".local" / "bar-play"
NAMES = ("single", "room", "refresh", "directional", "settled", "room16")
POSES = ("counter", "dial", "pour", "cup", "table")


def report(values):
    data = sorted(values)
    n = len(data)
    assert n and data[0] > 0 and math.isfinite(data[-1])
    return dict(
        n=n, median=median(data), p95=data[math.ceil(0.95 * n) - 1], high=data[-1]
    )


def analyze(folder):
    config = json.loads((folder / "frames.json").read_bytes())
    before = json.loads((HERE / "renderer-lock.json").read_bytes())
    assert config["warm"] == 12 and config["keep"] == 24
    assert (
        config["digest"]
        == hashlib.sha256(
            (HERE / "frames.mjs").read_bytes().replace(b"\r\n", b"\n")
        ).hexdigest()
    )
    assert len(config["sessions"]) == 3
    for s in config["sessions"]:
        assert s == config["sessions"][0]
        assert s["initial"]["smoothing"] == 0 and s["files"] == before["assets"]
        assert all(
            tag not in s["gpu"].lower()
            for tag in ("swiftshader", "basic render", "llvmpipe", "software")
        )
    room = before["lights"]["room"]
    assert config["steps"] == [
        [k, n, flags]
        for k, n, flags in zip(
            NAMES, [1, 1, 1, 1, 16, 16], [{}, room, {}, dict(smoothing=3), {}, room]
        )
    ]
    with (folder / "frames.csv").open(encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 2160
    stream = iter(rows)
    counts = {}
    draws = {}
    groups = {}
    for session in range(3):
        for i in range(5):
            view = POSES[(i + session) % 5]
            adjacent = Counter()
            places = Counter()
            for j in range(24):
                group = {}
                previous = None
                for position, offset in enumerate([0, 1, 5, 2, 4, 3]):
                    name = NAMES[(offset + j) % 6]
                    places[position, name] += 1
                    if previous is not None:
                        adjacent[previous, name] += 1
                    previous = name
                    r = next(stream)
                    assert (
                        int(r["session"]),
                        r["view"],
                        int(r["round"]),
                        r["treatment"],
                    ) == (session, view, j, name)
                    value = int(r["ns"])
                    assert 0 < value < 2**53
                    group[name] = value / 1e6
                    numbers = [int(r["calls"]), int(r["triangles"])]
                    assert min(numbers) > 0
                    sig = counts.setdefault(view + "-" + name, numbers)
                    assert sig == numbers
                    draws[name] = numbers
                assert draws["refresh"][0] > draws["single"][0]
                assert draws["refresh"][1] > draws["single"][1]
                assert draws["room"] == draws["single"] == draws["directional"]
                assert draws["settled"] == draws["room16"]
                groups[session, view, j] = group
            assert len(places) == 36 and set(places.values()) == {4}
            assert len(adjacent) == 30 and set(adjacent.values()) == {4}

    def summary(s=None, v=None):
        subset = [
            x
            for (k, p, j), x in groups.items()
            if (s is None or k == s) and (v is None or p == v)
        ]
        return dict(
            ms={key: report(r[key] for r in subset) for key in NAMES},
            paired={
                a + "_vs_" + b: report(r[a] / r[b] for r in subset)
                for a, b in [
                    ("single", "room"),
                    ("refresh", "single"),
                    ("directional", "single"),
                    ("settled", "single"),
                    ("settled", "room16"),
                ]
            },
        )

    return dict(
        samples=len(rows),
        draws=counts,
        overall=summary(),
        cameras={v: summary(v=v) for v in POSES},
        sessions=[summary(k) for k in range(3)],
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--live-cache", action="store_true")
    live = p.parse_args().live_cache
    root = WORK if live else SNAP
    result = analyze(root)
    dest = root / "frame-stats.json"
    if live:
        dest.write_bytes(
            (json.dumps(result, indent=2, allow_nan=False) + "\n").encode()
        )
    assert result == json.loads(dest.read_bytes())
    for name, row in result["overall"]["ms"].items():
        print(name, "median / p95 ms", round(row["median"], 4), round(row["p95"], 4))
    for name, row in result["overall"]["paired"].items():
        print(name, round(row["median"], 4))
