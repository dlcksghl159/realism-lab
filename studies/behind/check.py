"""Replay a change of shoulder with the frozen lamp fixture. No network or writes."""

import sys
from math import asin, atan, atan2, cos, degrees, dist, hypot, radians, sin, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "low-aim"))
from rig import (  # noqa: E402
    HEIGHT,
    RADIUS,
    SIDE,
    STOP,
    SWIVEL,
    Pose,
    Track,
    advance,
    cross,
    ease,
    horizontal,
    light,
    shot,
)

NEAR, FAR = 0.45, 0.58
RATE, SUB, LAST = 60, 64, 87


def check(ok, details):
    if not ok:
        raise ValueError(details)


def progress(t, start, end):
    return min(1.0, max(0.0, (t - start) / (end - start)))


def chest(t, start=0.2):
    return STOP * (1 - 2 * ease(progress(t, start, start + 0.5)))


def scene(t, heading=0):
    """The moving mark is held behind the runner until the second shoulder cue."""
    reach = FAR - (FAR - NEAR) * (progress(t, 0.1, 0.2) - progress(t, 0.7, 0.8))
    angle = 180 + 30 * progress(t, 1.2, LAST / RATE)
    runner = cross(t)
    forward, left = horizontal(heading), horizontal(heading + 90)

    def rotate(p):
        x, y, z = p
        return advance(advance((0, 0, z), forward, x), left, y)

    hub = rotate(runner.hub)
    target = advance((*hub[:2], 0), horizontal(heading + angle), reach)
    return Track(hub, heading, target, tuple(map(rotate, runner.feet)))


def lower(track, turn):
    """No direction to the disk can use less swivel than this sphere bound."""
    d = dist(track.socket(turn), track.mark)
    return light(track, turn).swivel(track) - degrees(asin(RADIUS / d))


def bounds():
    # Any chord of length c in the floor subtends at most 2 atan(c / (2h)).
    holds = 2 * degrees(atan(FAR * sin(radians(52.5)) / HEIGHT))
    change = 2 * degrees(atan(NEAR / HEIGHT))
    check(holds < SWIVEL and change < SWIVEL, (holds, change))
    check(2 * STOP * 1.5 / 0.5 == 450, "Peak angular speed")
    check(STOP / 450 > 0.8 - 0.7, "Late turn could reach zero while close")

    fixed = scene(0)
    exact = 2 * degrees(atan(FAR / hypot(HEIGHT, SIDE)))
    impossible = exact - degrees(asin(RADIUS / sqrt(HEIGHT**2 + SIDE**2 + FAR**2)))
    check(abs(lower(fixed, 0) - impossible) < 1e-10 and impossible > SWIVEL, impossible)
    for q in (-STOP, STOP):
        check(light(fixed, q).swivel(fixed) < SWIVEL, q)
    for bearing in (179, 180, 181):
        s = shot(azimuth=bearing, radius=FAR)
        check(light(s, STOP).swivel(s) < SWIVEL, bearing)

    last = scene(LAST / RATE)
    held = light(last, STOP, limit=SWIVEL).miss(last)
    check(lower(last, STOP) > SWIVEL and held > RADIUS, held)
    check(round(held * 1000, 3) == 118.865, held)
    print(f"Center bounds during holds {holds:.3f} deg and change {change:.3f} deg.")
    print(
        f"Straight chest at 580 mm needs {exact:.3f} deg to center, "
        f"at least {impossible:.3f} deg to disk. Held finish misses by {held * 1000:.3f} mm."
    )


def encode(track, q):
    beam = light(track, q)
    check(beam.swivel(track) <= SWIVEL and beam.miss(track) < 1e-10, track)
    x, y, z = beam.axis
    return q, degrees(atan2(y, x)), degrees(atan2(z, hypot(x, y)))


def blend(a, b, u, unwrap):
    (qa, ya, pa), (qb, yb, pb) = a, b
    delta = (yb - ya + 180) % 360 - 180 if unwrap else yb - ya
    f = horizontal(ya + delta * u)
    pitch = radians(pa + (pb - pa) * u)
    return Pose(qa + (qb - qa) * u, (f[0] * cos(pitch), f[1] * cos(pitch), sin(pitch)))


def replay(heading, unwrap):
    keys = [encode(scene(i / RATE, heading), chest(i / RATE)) for i in range(LAST + 1)]
    errors, angles, broken = [], [], set()
    for n in range((len(keys) - 1) * SUB + 1):
        i = min(n // SUB, len(keys) - 2)
        s = scene(n / (RATE * SUB), heading)
        pose = blend(keys[i], keys[i + 1], n / SUB - i, unwrap)
        errors.append(pose.miss(s) * 1000)
        angles.append(pose.swivel(s))
        if heading == -15 and not unwrap:
            # Read the live mark and socket again after interpolating the chest.
            fresh = light(s, pose.turn, limit=SWIVEL)
            check(fresh.miss(s) < 1e-10, ("Re-aim", n))
        if n % SUB == 0:
            check(errors[-1] < 1e-7, (n, errors[-1]))
        if errors[-1] > 1000 * RADIUS or angles[-1] > SWIVEL:
            broken.add(i)
    print(
        f"Heading {heading:+d} deg, {'short' if unwrap else 'raw'} yaw, "
        f"peak {max(errors):.3f} mm, {max(angles):.3f} deg, bad spans {sorted(broken)}"
    )
    return errors, angles, broken


def experiment():
    from figure import draw

    bounds()
    baseline = replay(0, False)
    raw = replay(-15, False)
    short = replay(-15, True)
    check(not baseline[2] and not short[2], "Control exceeded a limit")
    for base, rotated in zip(baseline[:2], short[:2]):
        check(max(abs(a - b) for a, b in zip(base, rotated)) < 1e-8, "Rotation")
    check(raw[2] == {16, 31, 79}, raw[2])
    check(round(max(short[0]), 3) == 0.365, max(short[0]))
    for i, peak in ((16, 590.492), (31, 1135.446), (79, 1519.979)):
        span = slice(i * SUB, (i + 1) * SUB + 1)
        check(round(max(raw[0][span]), 3) == peak, i)
        print(
            f"From key {i} raw yaw misses by up to {peak:.3f} mm with swivel up to {max(raw[1][span]):.3f} deg."
        )
        if i == 16:
            check(max(raw[1][span]) < SWIVEL, "First miss stays inside the swivel stop")

    curves = []
    for start in (0.2, 0.7):
        curve = []
        for n in range(145):
            t = n / 120
            track = scene(t)
            curve.append(light(track, chest(t, start)).swivel(track))
        curves.append(curve)
    check(max(curves[0]) < SWIVEL < max(curves[1]), "Change timing")
    focus = slice(79 * SUB, 80 * SUB + 1)
    return draw(*curves, raw[0][focus], short[0][focus])


if __name__ == "__main__":
    result = experiment()
    check(result == (HERE / "behind.svg").read_text(encoding="utf-8"), "Stale diagram")
    print("Timing, reach, playback and diagram passed.")
