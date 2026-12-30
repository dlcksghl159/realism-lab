# SPDX-License-Identifier: MIT
"""Independent, standard-library replay of flight.md. Run directly for checks."""

from math import atan2, cos, degrees, hypot, radians, remainder, sin, tan, tau, ulp


HALF_WIDTH = tan(radians(30))
HALF_HEIGHT = HALF_WIDTH * 9 / 16
GAIN = 1 - 2 ** (-1 / 6)
ROUNDING = 4 * ulp(1.0)  # Include exact edges such as 1/3 after normalization.


def _project(point, yaw, pitch):
    """Rotate an eye-relative vector into the camera, then divide by depth."""
    x, y, z = point
    right = x * cos(yaw) - z * sin(yaw)
    ahead = x * sin(yaw) + z * cos(yaw)
    up = y * cos(pitch) - ahead * sin(pitch)
    depth = y * sin(pitch) + ahead * cos(pitch)
    if depth <= 0:
        return None, None
    # Coordinates are fractions of the full frame. Keep off-screen values.
    return 0.5 + right / (2 * HALF_WIDTH * depth), 0.5 - up / (2 * HALF_HEIGHT * depth)


def _in_frame(uv, size=1):
    x, y = uv
    lo, hi = (1 - size) / 2 - ROUNDING, (1 + size) / 2 + ROUNDING
    return x is not None and lo <= x <= hi and lo <= y <= hi


def _aim(point):
    x, y, z = point
    return atan2(x, z), atan2(y, hypot(x, z))


def replay(scene, word, edit, shutter=21, gate=1/3, inside=False, reflect=False, mark=True, audit=None):
    """Ticks are relative to the press. Internal angles are radians, output degrees."""
    if len(word) != 4 or set(word) - {"0", "1"} or edit not in ("blend", "reserve"):
        raise ValueError("Expected four binary digits and a blend or reserve edit")
    follow, unrestricted, high, late = map(int, word)
    height = 10 if high else 2
    release = 6 if late else -6
    sign = -1 if reflect else 1

    # Change only the fourth intercept for the inside condition. Mirror its
    # entire trajectory along with the others, leaving tram motion unchanged.
    paths = []
    for i, (x, y, z, vx, vy, vz) in enumerate(scene["kites"]):
        if inside and i == 3:
            x = z * tan(radians(15))
        paths.append((sign * x, y - height, z, sign * vx, vy, vz - scene["v"]))

    if audit is not None:
        audit["inViewAtPress"] = "-"
    target = -1
    first = lost = 0
    reversed_turn = False
    sx = sy = None
    for tick in range(-30, 127):
        t = tick / 60
        points = [(x + u*t, y + v*t, z + w*t) for x, y, z, u, v, w in paths]

        # Finish the manual turn before the release tick's first automatic step.
        if tick <= release:
            f = min(1, (tick + 30) / 24)
            yaw = -sign * radians(60) * (1 - f*f*(3 - 2*f))
            pitch = 0.0
        if tick == release:
            start_yaw, start_pitch = degrees(yaw), degrees(pitch)
        if tick == 0 and mark:
            if audit is not None:
                audit["inViewAtPress"] = "".join(
                    "1" if _in_frame(_project(p, yaw, pitch)) else "0" for p in points
                )
            candidates = ((sum(c*c for c in p), i) for i, p in enumerate(points)
                          if unrestricted or _in_frame(_project(p, yaw, pitch)))
            target = min(candidates, default=(None, -1))[1]

        if tick >= release:
            goal = None
            if follow:
                goal = _aim(tuple(sum(axis) / 3 for axis in zip(*points[:3])))
            if target >= 0 and tick <= shutter:
                a, b = _aim(points[target])
                if goal is not None and edit == "blend":
                    a = goal[0] + remainder(a - goal[0], tau) / 2
                    b = (b + goal[1]) / 2
                goal = a, b
            if goal is not None:
                step = GAIN * remainder(goal[0] - yaw, tau)
                yaw += step
                pitch += GAIN * (goal[1] - pitch)
                if tick <= shutter and abs(step) > radians(0.000001):
                    direction = 1 if step > 0 else -1
                    first = first or direction
                    reversed_turn |= direction != first

        # A no-mark run retains the same observation window.
        if 0 <= tick <= shutter:
            if not any(_in_frame(_project(p, yaw, pitch)) for p in points[:3]):
                lost += 1
            if tick == shutter and audit is not None:
                audit["shownAtPhoto"] = str(sum(_in_frame(_project(p, yaw, pitch)) for p in points[:3]))
            if tick == shutter and target >= 0:
                sx, sy = _project(points[target], yaw, pitch)
        if tick == release + 120:
            end_yaw, end_pitch = degrees(yaw), degrees(pitch)

    return dict(target=target, hit=_in_frame((sx, sy), gate), sx=sx, sy=sy,
                yaw=start_yaw, pitch=start_pitch, endYaw=end_yaw, endPitch=end_pitch,
                first=first, reversed=reversed_turn, lost=lost)


def _check():
    import json
    from pathlib import Path

    # Build rays in world space using a camera basis, including an off-frame ray.
    for a, b in [(0, 0), (-0.37, 0.21), (0.99, -0.55)]:
        forward = sin(a)*cos(b), sin(b), cos(a)*cos(b)
        right = cos(a), 0, -sin(a)
        up = -sin(a)*sin(b), cos(b), -cos(a)*sin(b)
        for x, y in [(0.5, 0.5), (1, 0), (-0.2, 0.9)]:
            dx = (2*x - 1) / 3**0.5
            dy = (1 - 2*y) * 9 / (16 * 3**0.5)
            ray = tuple(f + dx*r + dy*u for f, r, u in zip(forward, right, up))
            px, py = _project(ray, a, b)
            assert abs(px - x) < 1e-12 and abs(py - y) < 1e-12
        assert _project(tuple(-v for v in forward), a, b) == (None, None)
    assert _in_frame((1/3, 2/3), 1/3) and not _in_frame((1/3 - 1e-9, 0.5), 1/3)

    # A tie, an off-frame nearest center, and six steps toward a fixed bearing.
    fixture = dict(v=2, kites=[(x, 2, z, 0, 0, 2)
                               for x, z in [(1, 4), (-1, 4), (0, 5), (2, 1)]])
    for word, tick in [("0000", 5), ("0001", 11)]:
        row = replay(fixture, word, "blend", tick)
        assert row["target"] == 0 and row["first"] == 1
        assert abs(row["endYaw"] - degrees(atan2(1, 4))/2) < 1e-12
    assert replay(fixture, "0100", "blend")["target"] == 3
    empty = replay(dict(v=2, kites=[fixture["kites"][3]] * 4), "0000", "blend")
    assert empty["target"] == -1 and not empty["hit"] and empty["lost"] == 22

    scenes = json.loads(Path(__file__).with_name("sky.json").read_text(encoding="utf-8"))
    checks = 0
    for scene in scenes:
        for n in range(16):
            word = format(n, "04b")
            for opts in [{}, dict(shutter=12), dict(shutter=30), dict(gate=0.5),
                         dict(inside=True), dict(mark=False)]:
                blend = replay(scene, word, "blend", **opts)
                reserve = replay(scene, word, "reserve", **opts)
                assert blend["target"] == reserve["target"]
                if word[0] == "0" or blend["target"] == -1:
                    assert blend == reserve
                for edit, row in [("blend", blend), ("reserve", reserve)]:
                    mirror = replay(scene, word, edit, reflect=True, **opts)
                    assert row["yaw"] == row["pitch"] == 0
                    for key in ("target", "hit", "pitch", "endPitch", "sy", "lost", "reversed"):
                        assert row[key] == mirror[key]
                    for key in ("yaw", "endYaw", "first"):
                        assert row[key] == -mirror[key]
                    if row["sx"] is None:
                        assert mirror["sx"] is None
                    else:
                        assert abs(row["sx"] + mirror["sx"] - 1) < 1e-12
                    checks += 1
    print(f"Projection, timing, selection and {checks} mirrored replay pairs passed.")


if __name__ == "__main__":
    _check()
