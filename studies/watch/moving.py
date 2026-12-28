"""Independent checks on the moving observer. Raw rows are in moving/*.jsonl.gz."""

import argparse
from collections import Counter, defaultdict
from itertools import groupby
import json
from math import hypot
import statistics
import sys

from acquire_moving import HERE, ROOT, records

sys.path.insert(0, str(ROOT / "skills/realism-lab/scripts"))
import witness

EMPTY = 99999
SCENES = ("quiet", "step", "reset", "clear")
METHODS = ("ticket", "unguarded", "live")


def trace(engine, rate, params, rows):
    x, event, delayed, policy = params
    yield dict(
        first=0,
        last=5 * rate - 1,
        hz=rate,
        seed=0,
        setup=dict(engine=engine, start=x, event=event, late=delayed, policy=policy),
    )
    for r in rows:
        yield dict(
            tick=r[1],
            truth={"x": r[2]},
            cues=dict(
                sight=r[2] if r[3] else None, sound=r[2] if r[4] else None, round=r[5]
            ),
            out=dict(
                mode=r[6],
                marker=r[7],
                goal=r[8],
                requested=r[9],
                serial=r[10],
                arrivals=r[11:14],
                active=r[14],
                endpoint=r[15],
                body=r[16:18],
                collision=r[18],
                progress=r[19:],
            ),
        )


def validate_ray(x, z, target):
    """Treat a few millimetres near the silhouette separately from definite intersections."""
    if z > 3100:
        return True, False
    start = max(z, 2900)
    left = x + (target - x) * (start - z) / (6000 - z)
    right = x + (target - x) * (3100 - z) / (6000 - z)
    gap = max(min(left, right) - 1800, -max(left, right) - 1800)
    return gap > 0, abs(gap) <= 3


def score(rate, params, side, rows):
    start, scene, delayed, method = params
    edge = (3 * rate + 3) // 4
    stats = Counter(paths=1, ticks=len(rows))
    before = [start, 0]
    memory = None
    old = EMPTY
    old_round = serial = 0
    requests = {}
    recovery = None
    stalled = []
    nearest = float("inf")
    after_reset = 0
    final = 0
    for row in rows:
        (
            _,
            t,
            x,
            sight,
            noise,
            enc,
            mode,
            marker,
            goal,
            sent,
            tag,
            accepted,
            bad,
            drop,
            active,
            endpoint,
            bx,
            bz,
            collision,
            index,
            length,
        ) = row
        assert abs(x - side * min(1800, max(0, 2400 * t / rate - 1200))) <= 0.51
        assert noise == int(scene == "step" and t == edge)
        assert enc == int(scene == "reset" and t >= edge)
        transparent = 2 * t < rate or scene == "clear" and 2 * t >= 3 * rate
        clear, close = validate_ray(*before, x)
        if enc or transparent:
            assert sight == int(not enc)
        elif close:
            stats["near_edge_rays"] += 1
            stats["edge_mismatches"] += int(bool(sight) != clear)
        else:
            stats["ray_mismatches"] += int(bool(sight) != clear)
        if t * 2 >= rate and sight and recovery is None:
            recovery = t
        if enc:
            memory = None
        if sight or noise:
            memory = (t, x, 1 if sight else 3)
        if memory and t - memory[0] >= (3 if memory[2] == 1 else 2) * rate:
            memory = None
        location = memory[1] if memory else EMPTY
        wanted = 1 if sight else (2 if memory[2] == 1 else 3) if memory else 0
        assert (mode, marker) == (wanted, location)
        assert goal == (x if method == "live" and wanted == 2 else location)
        if sight or noise:
            stats["report_ticks"] += 1
            stats["late_response"] += int(goal != x)
        changed = old != goal or enc != old_round
        serial += int(changed)
        assert tag == serial and (sent != 0) == (changed and goal != EMPTY)
        if sent:
            due = t + (rate if serial == 1 and delayed else 1)
            requests[tag] = (goal, due)
        assert 0 <= index <= length
        if active:
            assert endpoint == requests[active][0] and requests[active][1] <= t
        else:
            assert endpoint == EMPTY
        moved = before != [bx, bz]
        stats.update(
            requests=int(bool(sent)),
            accepted=accepted,
            stale_activated=bad,
            stale_discarded=drop,
            obsolete_motion=int(moved and active not in (tag, 0)),
            invalid_paths=int(sent < 0),
            collisions=collision,
        )
        if enc:
            if moved:
                after_reset += hypot(bx - before[0], bz - before[1])
            stats["reset_motion_ticks"] += int(moved)
        else:
            # Added after seeing the 60 Hz warm-up run. Distance and reach are in mm.
            stalled.append(bool(sight and not moved and hypot(x - bx, 6000 - bz) > 350))
        final = hypot(x - bx, 6000 - bz)
        if 4 * t >= 5 * rate:
            nearest = min(nearest, final)
        before = [bx, bz]
        old, old_round = goal, enc
    assert (
        stats["requests"]
        == stats["accepted"] + stats["stale_discarded"] + stats["stale_activated"]
    )
    span = max(
        (sum(1 for _ in group) for key, group in groupby(stalled) if key), default=0
    )
    stats.update(
        stale_paths=int(stats["stale_activated"] > 0),
        resets_moving=int(after_reset > 0),
        seen_stop_ticks=sum(stalled),
    )
    timing = {}
    if scene != "reset":
        stats.update(
            within_350=int(nearest <= 350), reacquired=int(recovery is not None)
        )
        if recovery is not None:
            timing["reacquire_s"] = recovery / rate
        timing.update(final_m=final / 1000, longest_stop_s=span / rate)
    else:
        timing["after_reset_m"] = after_reset / 1000
    return stats, timing


def measure(folder):
    counts = defaultdict(Counter)
    samples = defaultdict(lambda: defaultdict(list))
    differences = Counter()
    for engine, hz, runs in records(folder):
        assert len(runs) == 192
        for (*case, side), left in runs.items():
            if side > 0:
                continue
            right = runs[tuple([*case, 1])]
            _, scene, delay, method = case
            assert scene in SCENES and method in METHODS
            prefix = witness.compare(
                trace(engine, hz, case, left), trace(engine, hz, case, right)
            )
            fault = prefix["first_difference"]
            if fault:
                differences[(method, fault["field"][0])] += 1
            keys = [method, method + "/" + scene + ("/delayed" if delay else "/fast")]
            for key in keys:
                counts[key].update(
                    pairs=1,
                    differences=int(fault is not None),
                    tested=prefix["tested_after_fork"],
                    exposure=prefix["different_truth_ticks"],
                    unequal=prefix["unequal_output_ticks"],
                )
            for direction, rows in [(-1, left), (1, right)]:
                metrics, values = score(hz, case, direction, rows)
                for key in keys:
                    counts[key].update(metrics)
                    for field, val in values.items():
                        samples[key][field].append(val)
    return dict(
        first_fields={"/".join(k): v for k, v in differences.items()},
        groups={
            key: dict(
                **value,
                **{
                    name: [
                        round(x, 6)
                        for x in (min(arr), statistics.median(arr), max(arr))
                    ]
                    for name, arr in samples[key].items()
                },
            )
            for key, value in counts.items()
        },
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    report = measure(HERE / "moving")
    file = HERE / "moving.json"
    if args.write:
        file.write_bytes((json.dumps(report, indent=2, sort_keys=True) + "\n").encode())
    assert json.loads(file.read_bytes()) == report
    print(report["first_fields"])
    for m in METHODS:
        print(m, report["groups"][m])
