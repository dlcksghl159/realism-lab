"""Replay the original fixture, check analytic controls and verify the published figures."""

import argparse
from math import asin, degrees, dist, isclose, radians, sin, sqrt
from pathlib import Path
from xml.etree import ElementTree

from rig import (
    RADIUS,
    SIDE,
    SPEED,
    STOP,
    SWIVEL,
    TAKES,
    aim,
    between,
    cross,
    direction,
    foot,
    light,
    separation,
    shot,
)

HERE = Path(__file__).resolve().parent
HZ = 3840


def verify(ok, detail):
    if not ok:
        raise ValueError(detail)


def close(x, y):
    verify(isclose(x, y, abs_tol=1e-9, rel_tol=1e-10), (x, y))


def tsv(header, rows):
    def cell(x):
        return f"{x:.6f}" if isinstance(x, float) else str(x)

    return (
        "\n".join("\t".join(map(cell, row)) for row in (header.split(), *rows)) + "\n"
    )


def controls():
    track = shot()
    turn, copy, stop, swivel = (aim(track, take) for take in TAKES)
    close(turn.turn, copy.turn)
    close(copy.turn, 135)
    close(stop.turn, swivel.turn)
    close(stop.turn, 75)
    close(turn.miss(track), 0)
    close(copy.miss(track), 0.18)
    close(stop.miss(track), sqrt(3) / 2)
    close(swivel.miss(track), 0)
    close(separation(copy.axis, direction(track.hub, track.mark)), 0)
    close(round(separation(turn.axis, copy.axis), 3), 5.933)
    close(round(swivel.swivel(track), 3), 29.364)

    # Aligned socket, forward shot, both sides of an inclusive target rim.
    close(aim(track, "copy", side=0).miss(track, side=0), 0)
    forward = shot(azimuth=0)
    close(aim(forward, "stop").miss(forward), 0)
    for millimetres in (49, 50, 51):
        rim = shot(radius=millimetres / 1000)
        miss = aim(rim, "stop").miss(rim)
        close(miss * 1000, millimetres)
        verify((miss <= RADIUS + 1e-10) == (millimetres <= 50), miss)

    # The rear branch remains discontinuous even when both endpoints hit.
    seam = [shot(azimuth=angle, radius=0.50) for angle in (179, -179)]
    a, b = [aim(s, "swivel") for s in seam]
    close(a.miss(seam[0]) + b.miss(seam[1]), 0)
    close(abs(b.turn - a.turn), 150)
    for side in (-1, 1):
        start = -0.32 if side < 0 else 0
        for j in range(221):
            p = foot(start + j / 1000, side)
            close(dist(p, (SPEED * (start + 0.11), 0.09 * side, 0)), 0)


def coverage():
    """Check every world direction, then emit one row per unique relative shot."""
    rows = []
    base = {}
    for legs in range(0, 360, 45):
        hits = dict.fromkeys(TAKES, 0)
        unreachable = 0
        for dip in (30, 60, 80, 89, 90):
            for compass in range(0, 1 if dip == 90 else 360, 15):
                track = shot(legs, compass, dip)
                bearing = 0 if dip == 90 else 180 - (180 - compass + legs) % 360
                close(track.bearing, bearing)
                poses = [aim(track, k) for k in TAKES]
                misses = [p.miss(track) for p in poses]
                for k, miss in zip(TAKES, misses):
                    hits[k] += miss <= RADIUS + 1e-10

                # The stopped spot lies on a circle of known radius.
                excess = max(0, abs(bearing) - STOP)
                close(misses[0], 0)
                close(misses[1], SIDE)
                close(misses[2], 2 * track.reach * sin(radians(excess / 2)))
                swivel = poses[3]
                exact = light(track, swivel.turn)
                required = exact.swivel(track)
                close(swivel.swivel(track), min(required, SWIVEL))
                verify(abs(swivel.turn) <= STOP + 1e-10, swivel)
                if required <= SWIVEL:
                    close(misses[3], 0)
                # A sphere around the mark contains its entire disk. If even
                # the sphere misses the cone, the fixed pose cannot reach it.
                distance = dist(track.socket(swivel.turn), track.mark)
                lower = max(0.0, required - degrees(asin(RADIUS / distance)))
                if misses[3] > RADIUS:
                    verify(lower > SWIVEL, (bearing, dip, lower))
                    unreachable += 1

                values = (
                    *[x * 1000 for x in misses],
                    swivel.turn,
                    required,
                    swivel.swivel(track),
                    lower,
                )
                if legs:
                    for x, ref in zip(values, base[bearing, dip]):
                        close(x, ref)
                else:
                    base[bearing, dip] = values
                    rows.append((bearing, dip, *values))
        verify(list(hits.values()) == [97, 0, 58, 85], hits)
        verify(unreachable == 12, unreachable)
    close(round(base[150, 60][3], 3), 31.847)
    return tsv(
        "bearing_deg dip_deg turn_mm copy_mm stop_mm swivel_mm chest_deg "
        "needed_deg used_deg sphere_lower_deg",
        rows,
    )


def playback():
    """Keys bracket the same half second at both phases. Read at a separate clock."""
    rows = []
    ticks = range(-HZ // 4, HZ // 4 + 1)
    path = {tick: cross(tick / HZ) for tick in ticks}
    for rate in (30, 60, 120):
        step = HZ // rate
        for shift in (0, step // 2):

            def key(i):
                return (i - shift) // step * step + shift

            for take in ("turn", "swivel"):
                times = range(key(ticks[0]), key(ticks[-1] - 1) + step + 1, step)
                keys = {i: aim(cross(i / HZ), take) for i in times}
                key_miss = max(p.miss(cross(i / HZ)) for i, p in keys.items())
                close(key_miss, 0)
                jumps = [abs(keys[i].turn - keys[i - step].turn) for i in times[1:]]
                misses = []
                swivels = []
                for tick, track in path.items():
                    i = min(key(tick), times[-2])
                    p = between(keys[i], keys[i + step], (tick - i) / step)
                    misses.append(p.miss(track))
                    swivels.append(p.swivel(track))
                    # Control. Re-aim after interpolating the chest and socket.
                    close(light(track, p.turn).miss(track), 0)
                peak = 1000 * max(misses)
                bad = sum(m > RADIUS for m in misses)
                verify(max(swivels) < SWIVEL, max(swivels))
                if take == "turn":
                    close(max(jumps), 180)
                    verify(179.9 < peak <= 180.000001 and bad > 0, peak)
                else:
                    verify(0.08 < peak < 1.6 and bad == 0, peak)
                    verify(max(jumps) <= 450 / rate + 1e-8, max(jumps))
                rows.append(
                    (
                        rate,
                        shift / step,
                        take,
                        max(jumps),
                        max(swivels),
                        key_miss * 1000,
                        peak,
                        bad,
                        len(ticks),
                    )
                )
    close(round(rows[4][6], 3), 179.998)
    close(round(rows[5][6], 3), 0.384)
    return tsv(
        "key_hz shift_keys take max_step_deg max_swivel_deg key_mm "
        "display_mm outside_count display_samples",
        rows,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--write", action="store_true", help="regenerate the tables and diagrams"
    )
    options = parser.parse_args()
    controls()
    results = {"coverage.tsv": coverage(), "playback.tsv": playback()}
    from plate import draw, interval

    results["lamp.svg"] = draw()
    results["interval.svg"] = interval()
    for filename, text in results.items():
        if filename.endswith(".svg"):
            ElementTree.fromstring(text)
        path = HERE / filename
        if options.write:
            path.write_text(text, encoding="utf-8", newline="\n")
        else:
            verify(
                text == path.read_text(encoding="utf-8"), f"Stale results in {filename}"
            )
    print(
        "8 headings x 97 marks. Per heading the turn hit 97, copy 0, stop 58, swivel 85."
    )
    print(
        "60 Hz aligned. Peak display error reached 179.998 mm on turn, 0.384 mm on swivel."
    )
    print("Controls, 12 playback runs, both tables and both diagrams passed.")


if __name__ == "__main__":
    main()
