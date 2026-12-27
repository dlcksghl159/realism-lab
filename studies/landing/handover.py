"""Reproduce deck handover and keep wall, air, landing and support failures visible."""

from argparse import ArgumentParser
from itertools import groupby
from math import cos, hypot, isfinite, sin

from acquire import HERE, CACHE
from runtime import EXAMPLE, capture, read_runs
from score import write

SCRIPT = HERE / "transfer.gd"
PLAN = HERE / "transfer-plan.md"
SCENES = ("walk", "wall", "east", "west", "edge", "tangent")


def inputs(baseline):
    return (
        SCRIPT,
        [(HERE / "baseline" if baseline else EXAMPLE) / "deck_motor.gd"],
        PLAN,
    )


def rows_by_attempt(folder, baseline):
    for k, n, rows in read_runs(folder, *inputs(baseline)):
        unit = n * 7 // 2 + 13
        assert len(rows) == 6 * unit
        for i, scene in enumerate(SCENES):
            h = rows[i * unit]
            methods = ["engine", "incremental"]
            if scene == "wall":
                methods.append("anchor")
            elif scene != "walk":
                methods.append("strip")
            assert h == {"scene": scene, "methods": methods}
            data = rows[i * unit + 1 : (i + 1) * unit]
            for tick, row in enumerate(data, -12):
                assert len(row) == 6 + 8 * len(methods) and all(map(isfinite, row))
                assert row[0] == tick
                assert all(v in (0, 1) for v in row[12::8])
                assert all(v in range(5) for v in row[13::8])
                t = max(0, tick / n)
                x = 1.6 * max(0, min(t, 3 - t)) if scene == "wall" else 0
                z = 1.25 * t if scene in ("east", "west", "edge") else 0
                bz = -0.85 * t if scene in ("east", "west") else 0
                yaw = 1.125 * t if scene in ("walk", "tangent") else 0
                assert (
                    max(
                        abs(a - b)
                        for a, b in zip(
                            row[1:6], (x, z, cos(yaw), sin(yaw), bz), strict=True
                        )
                    )
                    < 2e-5
                )
            for m, mode in enumerate(methods):
                yield (
                    k,
                    n,
                    scene,
                    mode,
                    [r[:6] + r[6 + 8 * m : 14 + 8 * m] for r in data[12:]],
                )


def drift(rows, tag):
    start = rows[0]
    col = 5 if tag == 2 else 2
    return max(
        hypot(r[6] - start[6], (r[8] - r[col]) - (start[8] - start[col])) for r in rows
    )


def measure(k, n, scene, mode, rows):
    first = 2 if scene == "west" else 1
    target = dict(east=2, west=1, edge=3).get(scene, 1)
    ok = rows[0][13] == first
    lost = sum(1 for r in rows if r[12] and r[13] == 0)
    motion = dict(
        error=None,
        speed=None,
        peak_x=None,
        reverse_x=None,
        end_x=None,
        anchor_error=None,
        off=None,
        land=None,
        landing=None,
        landing_shift=None,
        arrival_z=None,
    )
    on_floor = [
        abs(r[7] + (1.5 if scene == "edge" and r[7] < -1 else 0)) for r in rows if r[12]
    ]
    state = " ".join(
        f"{tag}x{len(list(xs))}"
        for tag, xs in groupby(r[13] if r[12] else -1 for r in rows)
    )
    if scene in ("walk", "wall"):
        ok &= all(r[12] for r in rows)
        if scene == "walk":
            errors = []
            for r in rows:
                c, s = r[3:5]
                z = 0.8 * sin(2.2 * r[0] / n)
                errors.append(hypot(r[6] - (1.6 * c + z * s), r[8] - (z * c - 1.6 * s)))
            motion["error"] = max(errors)
            ok &= motion["error"] <= 0.005
        else:
            peak = max(row[6] for row in rows)
            reverse = rows[n * 3 // 2][6]
            end = rows[-1][6]
            motion.update(
                peak_x=peak,
                reverse_x=reverse,
                end_x=end,
                anchor_error=abs(end - (reverse - 2.4)),
            )
            ok &= peak <= 1.152 and motion["anchor_error"] <= 0.01
    else:
        off = next((i for i, r in enumerate(rows) if not r[12]), None)
        land = next(
            (i for i, r in enumerate(rows) if off is not None and i > off and r[12]),
            None,
        )
        motion.update(off=off, land=land)
        ok &= off is not None and land is not None
        if off is not None and land is not None:
            motion.update(landing=rows[land][13], arrival_z=rows[land][8])
            ok &= rows[land][13] == target and all(
                r[12] and r[13] == target for r in rows[land:]
            )
            if scene != "edge":
                ok &= off == n // 2
            if scene == "tangent":
                # The command is at t=0.5. Compare to the tangent at that
                # target and integrate from the intended last grounded point.
                a = 1.125 * 0.5
                vx, vz = -2.7 * sin(a), -2.7 * cos(a)
                motion["speed"] = hypot(rows[off][9] - vx, rows[off][11] - vz)
                angle = 1.125 * (0.5 - 1 / n)
                x = 2.4 * cos(angle) + vx * 0.5
                z = -2.4 * sin(angle) + vz * 0.5
                r = rows[n - 1]
                motion["error"] = hypot(r[6] - x, r[8] - z)
            elif scene == "edge":
                motion["speed"] = max(
                    (abs(r[11] - 1.25) for r in rows[off + 1 : land]), default=None
                )
                motion["landing_shift"] = max(
                    hypot(r[6] - rows[land][6], r[8] - rows[land][8])
                    for r in rows[land:]
                )
                ok &= (
                    motion["speed"] is not None
                    and motion["speed"] <= 0.01
                    and motion["landing_shift"] <= 0.005
                )
            else:
                vx, vz = (4.8, 1.25) if scene == "east" else (-4.8, -0.85)
                motion["speed"] = max(
                    hypot(r[9] - vx, r[11] - vz) for r in rows[off:land]
                )
                motion["landing_shift"] = drift(rows[land:], target)
                ok &= motion["speed"] <= 0.01 and motion["landing_shift"] <= 0.005
    return dict(
        engine=k,
        hz=n,
        scene=scene,
        method=mode,
        passed=bool(ok) if scene != "tangent" else None,
        normal=max(on_floor, default=None),
        missing=lost,
        sequence=state,
        **motion,
    )


def score(folder, baseline):
    results = [measure(*case) for case in rows_by_attempt(folder, baseline)]
    assert len(results) == 204
    return results


def report(results):
    for scene in SCENES:
        for method in ("engine", "incremental", "anchor", "strip"):
            attempts = [
                r for r in results if r["scene"] == scene and r["method"] == method
            ]
            if not attempts:
                continue
            a = sum(bool(r["passed"]) for r in attempts) if scene != "tangent" else "–"
            s = [f"{scene:7} {method:11} {a}/{len(attempts)}"]
            for field in (
                "normal",
                "error",
                "speed",
                "peak_x",
                "anchor_error",
                "landing_shift",
            ):
                values = [r[field] for r in attempts if r[field] is not None]
                if values:
                    s.append(f"{field} {1000 * max(values):.3f}")
            s.append(f"unknown {sum(r['missing'] for r in attempts)}")
            print(" ".join(s))


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--godot", help="Capture and score fresh traces in .local/landing")
    p.add_argument(
        "--baseline", action="store_true", help="Run the original centre-ray controller"
    )
    p.add_argument(
        "--local",
        action="store_true",
        help="Read scratch output instead of committed traces",
    )
    p.add_argument("--csv", action="store_true")
    args = p.parse_args()
    if args.godot:
        capture(args.godot, *inputs(args.baseline), lambda n: 6 * (16 + 7 * n // 2))
    folder = (
        CACHE
        if args.godot or args.local
        else HERE / "baseline"
        if args.baseline
        else HERE
    )
    results = score(folder, args.baseline)
    report(results)
    if args.csv:
        CACHE.mkdir(parents=True, exist_ok=True)
        write(CACHE / ("baseline.csv" if args.baseline else "transfer.csv"), results)
