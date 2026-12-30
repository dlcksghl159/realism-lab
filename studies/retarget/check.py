"""Rebuild the geometry and check the GLB. Pass --reader to repeat the Three.js import."""

import argparse
from csv import DictReader
from itertools import groupby, product
import json
from math import cos, dist, floor, isclose, radians, sin, sqrt
from pathlib import Path
import subprocess

from chain_probe import probe
from handle import (
    CATCH,
    DROPS,
    GAP,
    HANDS,
    LINKS,
    RELEASE,
    Take,
    active,
    band,
    classify,
    closest,
    fits,
    grid,
    slack,
    snapshots,
    tolerant,
    windows,
)
from rig import RATES, build, clips

HERE = Path(__file__).resolve().parent
METRICS = ("key_peak", "play_peak", "min_gap", "receiver_low", "receiver_high")


def verify(ok, detail):
    if not ok:
        raise ValueError(detail)


def data(header, rows, digits=4):
    def field(x):
        if x is None:
            return "-"
        if isinstance(x, float):
            return f"{x:.{digits}f}"
        return str(x)

    return "\n".join("\t".join(map(field, row)) for row in (header.split(), *rows)) + "\n"


def flat_cases():
    for task, rig in product(("carry", "switch"), LINKS):
        for edit in DROPS if rig == "short" else ("none",):
            yield Take(rig, task, edit)


def cases():
    yield from flat_cases()
    for task, cuff, edit in product(("carry", "switch"), (42, 49), DROPS):
        yield Take("short", task, edit, 78, cuff)
    for i in range(17):
        drops = i / 2, 8 - i / 2
        if drops not in DROPS.values():
            yield Take("short", "switch", drops, 78)


def direct(take, bounds):
    """Enumerate integer seats against world distances on a separate 73-part grid."""
    a, b = LINKS[take.rig]
    for h in HANDS:
        # Interpolate the authored marks here, without the interval projection.
        poses = []
        for segment in (h, h + 1):
            x0, x1 = (-330, -45, 45, 330)[segment : segment + 2]
            q0, q1 = (0, 1, 1, 0)[segment : segment + 2]
            for i in range(74):
                f = i / 73
                angle = radians(take.yaw * (q0 + (q1 - q0) * f))
                poses.append((x0 + (x1 - x0) * f, cos(angle), -sin(angle)))
        shoulder = take.shoulder(h)
        lo, hi = take.rail(h)
        seen = set()
        for s in range(lo, hi + 1):
            if all(
                abs(a - b) + 5 <= dist(shoulder, (x + c * s, 55, z * s)) <= a + b - 5
                for x, c, z in poses
            ):
                seen.add(s)
        for pair in bounds:
            span = pair[h]
            predicted = {s for s in range(lo, hi + 1) if span and span[0] <= s <= span[1]}
            verify(predicted == seen, (take, h, predicted ^ seen))


def geometry():
    for take in cases():
        bounds = windows(take)
        direct(take, bounds)
        exact = classify(take, bounds)
        pair = closest(take, bounds[1])
        room = tolerant(take, bounds[1])
        excess, missed, drift = snapshots(take)
        if room:
            margin, (a, b) = room
            for u, v in product((-1, 1), repeat=2):
                # Stay a nanometre inside to avoid comparing rounded boundary values.
                r = max(0, margin - 1e-6)
                verify(fits(take, bounds[1], (a + u * r, b + v * r)), (take, room))
        yield (
            take.rig,
            take.task,
            take.yaw,
            take.cuff,
            *take.drops,
            excess,
            missed,
            drift,
            exact,
            slack(take, bounds[1]),
            slack(take, bounds[0]),
            *(pair or (None, None)),
            room[0] if room else None,
        )


def minimum_slide():
    take = Take()
    pair = windows(take)[0]
    start, end = pair[0][0], pair[1][1]
    paths = [[], []]
    for i in range(769):
        t = i / 768
        x = start + (-45 - start) * min(1, t / CATCH)
        y = end + (45 - end) * min(1, (1 - t) / (1 - RELEASE))
        if CATCH <= t <= RELEASE:
            verify(y - x >= 90 - 1e-9, t)
        for h, seat in enumerate((x, y)):
            if active(h, t):
                paths[h].append(seat)
                verify(dist(take.shoulder(h), take.wrist(t, seat)) <= 535 + 1e-9, (t, h))
    observed = sum(max(p) - min(p) for p in paths)
    verify(isclose(observed, -slack(take, pair)), "Slide bound")
    return observed


def limits():
    """Endpoint checks independent of the full-window search."""
    take = Take(edit="giver", yaw=75)
    catch = band(take, 1, CATCH)[0]
    finish = band(take, 1, 1)[1]
    verify(catch > finish and snapshots(take)[1] == 0, "Moving grip at 75 degrees")
    verify((round(catch, 3), round(finish, 3)) == (46.994, 37.978), "Receiver limits")
    a = 495 - sqrt(535**2 - 217**2)
    b = 495 - sqrt(535**2 - 210**2 - 38**2 + 2 * 210 * 38 * cos(radians(78)))
    verify((round(a, 3), round(b, 3)) == (5.985, 1.037), "Switch limits")
    widest = 2 * sqrt(535**2 - 491**2) - 330
    verify(round(widest, 3) == 94.942 and widest < 97, "Wider cuff")
    return a, b, widest


def turns():
    for task, edit, projected in product(("carry", "switch"), DROPS, (False, True)):
        states = []
        for angle in range(86):
            take = Take("short", task, edit, angle)
            states.append(classify(take, windows(take, projected)))
        for status, group in groupby(enumerate(states), key=lambda x: x[1]):
            angles = [x for x, _ in group]
            yield task, edit, "flat" if projected else "depth", angles[0], angles[-1], status


def sprites():
    for take in flat_cases():
        safe = windows(take)[1]
        pair = closest(take, safe)
        if pair is None:
            continue
        for q in (1, 0.5, 0.25):
            rounded = tuple(q * floor(s / q + 0.5) for s in pair)
            best = grid(take, safe, q)
            verify(fits(take, safe, best), (take, q))
            # A separate exhaustive 2D search verifies the column shortcut and ties.
            choices = [[i * q for i in range(-352, 353) if lo <= i * q <= hi] for lo, hi in safe]
            a, b = take.preferred
            brute = min(
                ((x - a) ** 2 + (y - b) ** 2, x, y)
                for x, y in product(*choices)
                if y - x >= take.spacing
            )
            verify(best == brute[1:], (take, q, brute))
            yield take.rig, take.task, take.edit, q, *rounded, int(fits(take, safe, rounded)), *best


def tables():
    yield (
        "holds.tsv",
        data(
            "rig task yaw_deg giver_half giver_drop receiver_drop preferred_excess missed "
            "slide_sum result slack_low slack_high nearest_g nearest_r axial_tolerance",
            geometry(),
        ),
    )
    yield "turns.tsv", data("task edit reach from_deg to_deg result", turns())
    yield (
        "sprites.tsv",
        data("rig task edit pitch snap_g snap_r snap_fits grid_g grid_r", sprites()),
    )


def reader():
    run = subprocess.run(
        ["node", str(HERE / "reader.mjs")], input=build(), stdout=subprocess.PIPE, check=True
    )
    result = json.loads(run.stdout)
    print("Reader", {k: v for k, v in result.items() if k != "rows"})
    verify(result["revision"] == "180" and result["validator"] == "2.0.0-dev.3.10", "Versions")
    verify(result["notes"] == ["NODE_EMPTY"] and result["numInfos"] == 42, "Marker notes")
    return data(
        " ".join(("clip", "rate", *METRICS)),
        (
            (r["name"], r["density"], r["saved"], r["played"], r["gap"], r["low"], r["high"])
            for r in result["rows"]
        ),
        digits=6,
    )


def playback(fresh):
    with (HERE / "playback.tsv").open(encoding="utf8") as f:
        rows = list(DictReader(f, delimiter="\t"))
    verify(tuple(rows[0]) == ("clip", "rate", *METRICS), "Playback columns")
    errors = []
    for row, measured in zip(rows, probe(build()), strict=True):
        verify((row["clip"], int(row["rate"])) == measured[:2], row)
        for key, value in zip(METRICS, measured[2:], strict=True):
            delta = abs(float(row[key]) - value)
            verify(delta <= 0.00025, (row, key, value))
            errors.append(delta)
    print(f"Maximum difference from direct GLB playback {max(errors):.6f} mm")
    if fresh:
        actual = list(DictReader(reader().splitlines(), delimiter="\t"))
        for saved, new in zip(rows, actual, strict=True):
            for key, v in saved.items():
                if key in ("clip", "rate"):
                    verify(v == new[key], (saved, new))
                else:
                    verify(abs(float(v) - float(new[key])) <= 1e-5, (key, saved, new))
        rows = actual
    expected = [(name, rate) for name, _, _ in clips() for rate in RATES]
    verify([(r["clip"], int(r["rate"])) for r in rows] == expected, "Playback order")
    for r in rows:
        verify(float(r["key_peak"]) < 0.01, r)
        centered = float(r["play_peak"]) <= 0.5
        spaced = float(r["min_gap"]) >= GAP - 0.001
        on_switch = r["clip"] not in ("switch", "near", "room", "flatroom") or (
            float(r["receiver_low"]) >= 27.999 and float(r["receiver_high"]) <= 38.001
        )
        verify(centered == (r["rate"] == "48"), r)
        verify(spaced == (r["clip"] != "switch" or r["rate"] == "8"), r)
        verify(on_switch, r)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--reader", action="store_true", help="Use Node and repository dependencies")
    args = cli.parse_args()
    for name, text in tables():
        verify(text == (HERE / name).read_text(encoding="utf8"), name)
        print(name, len(text.splitlines()) - 1, "rows match")
    print("Minimum combined slide", f"{minimum_slide():.6f}", "mm")
    a, b, widest = limits()
    print(f"Minimum drops {a:.3f} and {b:.3f} mm. Maximum endpoint spacing {widest:.3f} mm.")
    playback(args.reader)
    if args.reader:
        print("21 imported clips match")
    else:
        print("21 clips checked. Use --reader to repeat the Three.js import.")


if __name__ == "__main__":
    main()
