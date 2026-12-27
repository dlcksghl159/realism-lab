"""Check support motion and reduce the measured tick streams to one row per attempt."""

from argparse import ArgumentParser
import csv
from itertools import product
from math import ceil, cos, hypot, sin
from statistics import median

from traces import CACHE, HERE, ENGINES, RATES, JUMP, RIDE, ROUTES, MARKS, SETTLE, read


def expected(case, t):
    if case["kind"] == "jump":
        return case["x"] * t, case["y"] * t, 0, 1, 0
    x = z = a = 0
    route = case["route"]
    if route == "ferry":
        x, z = 1.7 * t, -0.8 * t
    if route == "turntable":
        a = 1.125 * t
    if route == "reverse":
        a = 0.87 * sin(2.2 * t)
    if route == "bend":
        x, z = 1.63 * sin(1.17 * t), 1.14 * (cos(1.17 * t) - 1)
        a = -0.81 * t + 0.35 * sin(2.1 * t)
    return x, 0, z, cos(a), sin(a)


def target_error(case, rows, rate):
    # For each body the positions below are sampled in the same callback.
    worst = [0.0, 0.0]
    for row in rows:
        for frame, offset in enumerate((1, 6)):
            t = max(0, row[0] + (frame and not case["sync"])) / rate
            diff = max(
                abs(row[offset + i] - v) for i, v in enumerate(expected(case, t))
            )
            worst[frame] = max(worst[frame], diff)
    return worst


def local(row, offset, frame=1):
    x = row[offset] - row[frame]
    z = row[offset + 2] - row[frame + 2]
    c, s = row[frame + 3 : frame + 5]
    size = hypot(c, s)
    return (c * x - s * z) / size, (s * x + c * z) / size


def ride(key, rate, case, rows):
    for i, (m, method) in enumerate(product(range(len(MARKS)), RIDE)):
        k = 11 + 7 * i
        mx, mz = MARKS[m]
        peak = node = normal = 0.0
        missed = 0
        for row in rows[SETTLE:]:
            x, z = local(row, k)
            u, v = local(row, k, 6)
            peak = max(peak, hypot(x - mx, z - mz))
            node = max(node, hypot(u - mx, v - mz))
            normal = max(normal, abs(row[k + 1] - row[2]))
            missed += int(row[k + 6] == 0)
        yield dict(
            engine=key,
            hz=rate,
            sync=case["sync"],
            route=case["route"],
            mark=m,
            method=method,
            settled=bool(rows[SETTLE - 1][k + 6]),
            peak=peak,
            node=node,
            normal=normal,
            missed=missed,
            last_radius=hypot(x, z),
        )


def jump(key, rate, case, rows):
    start = SETTLE + rate // 2
    prev, first = rows[start - 1 : start + 1]
    for i, method in enumerate(JUMP):
        k = 11 + 7 * i
        # Keep failures and all requested steps in the denominator.
        off = next((j for j in range(start, len(rows)) if not rows[j][k + 6]), None)
        land = (
            next((j for j in range(off + 1, len(rows)) if rows[j][k + 6]), None)
            if off is not None
            else None
        )
        ok = bool(prev[k + 6]) and off == start and land is not None
        flight = rows[start:land]
        x, y, impulse = case["x"], case["y"], case["launch"]
        vx, vy = dict(
            full=(x, y), upward=(x, max(0, y)), none=(0, 0), double=(2 * x, 2 * y)
        )[method]
        rise = max(0, max(row[k + 1] - prev[k + 1] for row in flight))
        relative = max(
            0, max((row[k + 1] - row[2]) - (prev[k + 1] - prev[2]) for row in flight)
        )
        # Include the movement of the surface during the departure callback.
        # Also report the alternative reference at the end of that callback.
        end_ref = rise - (first[2] - prev[2])
        miss = hypot(*local(rows[land], k)) if land is not None else None
        yield dict(
            engine=key,
            hz=rate,
            x=x,
            y=y,
            speed=impulse,
            method=method,
            settled=bool(prev[k + 6]),
            takeoff=off - start if off is not None else None,
            steps=land - start + 1 if land is not None else None,
            valid=ok,
            vx=first[k + 3],
            vy=first[k + 4],
            vz=first[k + 5],
            dx=first[k] - prev[k],
            dy=first[k + 1] - prev[k + 1],
            dz=first[k + 2] - prev[k + 2],
            start_error=hypot(*local(prev, k)),
            world=rise,
            end_ref=end_ref,
            deck=relative,
            miss=miss,
            velocity_error=hypot(
                first[k + 3] - vx, first[k + 4] - impulse - vy, first[k + 5]
            ),
            continuous_world=max(0, impulse + vy) ** 2 / 19.6,
            continuous_deck=max(0, impulse + vy - y) ** 2 / 19.6,
        )


def values(jumps):
    def key(row):
        return tuple(row[c] for c in ("engine", "hz", "speed", "method"))

    ref = {key(r): r for r in jumps if r["x"] == r["y"] == 0}
    assert len(ref) == len(ENGINES) * len(RATES) * 3 * len(JUMP)
    for r in jumps:
        base = ref[key(r)]
        valid = r["valid"] and base["valid"] and r["miss"] <= 0.02
        for field in ("world", "end_ref", "deck"):
            gap = abs(r[field] - base[field])
            r[field + "_error"] = gap
            r[field + "_pass"] = valid and gap <= 0.02


def score(folder=HERE):
    rides, jumps = [], []
    peak = [0.0, 0.0]
    for key, rate, case, rows in read(folder):
        peak = list(map(max, peak, target_error(case, rows, rate)))
        if case["kind"] == "ride":
            rides.extend(ride(key, rate, case, rows))
        else:
            jumps.extend(jump(key, rate, case, rows))
    assert (len(rides), len(jumps)) == (1920, 1296)
    values(jumps)
    return rides, jumps, peak


def primary(rows):
    return [r for r in rows if r["sync"] and r["mark"] and r["route"] in ROUTES[2:]]


def stats(a):
    a = sorted(a)
    return median(a), a[ceil(len(a) * 0.95) - 1], a[-1]


def summary(rides, jumps, peak):
    print(
        "Largest component error vs target in physics and node (m or unitless)", *peak
    )
    for eng in ENGINES:
        print(eng, "median, p95 and max per rotating ride and max straight (mm)")
        for mode in RIDE:
            all_modes = [r for r in rides if r["engine"] == eng and r["method"] == mode]
            sample = primary(all_modes)
            assert len(sample) == 54
            fixed = [
                r["peak"] for r in all_modes if r["sync"] and r["route"] in ROUTES[:2]
            ]
            print(
                mode,
                *(
                    round(x * 1000, 5)
                    for x in (*stats(r["peak"] for r in sample), max(fixed))
                ),
                "unsynced node max",
                round(1000 * max(r["node"] for r in all_modes if not r["sync"]), 4),
                "lost ticks",
                sum(r["missed"] for r in all_modes),
            )
        print(eng, "pass / n, largest apex error and landing miss (mm)")
        for mode in JUMP:
            all_modes = [r for r in jumps if r["engine"] == eng and r["method"] == mode]
            for field in ("deck", "world", "end_ref"):
                sample = [r for r in all_modes if field == "deck" or r["y"] < 0]
                misses = [r["miss"] for r in sample if r["miss"] is not None]
                print(
                    mode,
                    field,
                    sum(r[field + "_pass"] for r in sample),
                    "/",
                    len(sample),
                    round(1000 * max(r[field + "_error"] for r in sample), 4),
                    round(1000 * max(misses), 4) if misses else "n/a",
                )
    print(
        "Unsettled rides",
        sum(not r["settled"] for r in rides),
        "invalid jumps",
        sum(not r["valid"] for r in jumps),
    )


def write(path, rows):
    with path.open("w", encoding="utf8", newline="") as stream:
        out = csv.DictWriter(stream, fieldnames=list(rows[0]), lineterminator="\n")
        out.writeheader()
        for r in rows:
            out.writerow(
                {k: f"{v:.9g}" if isinstance(v, float) else v for k, v in r.items()}
            )


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument(
        "--local", action="store_true", help="Use .local/landing acquisitions"
    )
    p.add_argument(
        "--csv", action="store_true", help="Save per-attempt CSVs in .local/landing"
    )
    args = p.parse_args()
    rides, jumps, peak = score(CACHE if args.local else HERE)
    summary(rides, jumps, peak)
    if args.csv:
        CACHE.mkdir(parents=True, exist_ok=True)
        write(CACHE / "rides.csv", rides)
        write(CACHE / "jumps.csv", jumps)
