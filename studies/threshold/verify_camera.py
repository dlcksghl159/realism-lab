"""Independent checks for the translated, level cameras in camera-plan.md."""

import sys
from hashlib import sha256
from itertools import product
from math import atan2, isclose, pi, sqrt, tan
from pathlib import Path

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import framing as f
from camera_plot import chart

HERE = Path(__file__).resolve().parent


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def compare(a, b):
    require(isclose(a, b, rel_tol=0, abs_tol=2e-10), (a, b))


def corners(sign, extent):
    if not extent:
        return [(sign, 1.7, 3.2)]
    return [(sign + i, 1.7 + j, 3.2) for i, j in product((-extent, extent), repeat=2)]


def inspect(shot, points, time):
    # Evaluate all four rays directly, using half-angles for clipping.
    x, y, z = shot.x, 1.4, time - 2.6
    block = False
    cut = False
    v = tan(shot.degrees16 * pi / 360) * 9 / 16
    for px, py, pz in points:
        dx, dy, dz = px - x, py - y, pz - z
        cut |= dz < shot.near
        cut |= abs(atan2(dy, dz)) > atan2(v, 1)
        cut |= abs(atan2(dx, dz)) > atan2(shot.aspect * v, 1)
        t = -z / dz
        if 0 <= t <= 1:
            wall_x = x + dx * t
            wall_y = y + dy * t
            block |= abs(wall_x) >= 0.62 or not 0 < wall_y < 2.2
    return block, cut


def change(shot, points, i):
    # i = 0 starts behind a post or inside the opening.
    # i = 1 starts in frame. Clip later as the image grows.
    a, b = -2.5, 3.0

    def before(t):
        return inspect(shot, points, t)[i] != bool(i)

    if not before(a):
        return a
    if before(b):
        return b
    for _ in range(52):
        mid = (a + b) / 2
        if before(mid):
            a = mid
        else:
            b = mid
    return (a + b) / 2


def boundaries(shot, sign, extent, samples):
    points = corners(sign, extent)
    interval = shot.sight(sign, extent)
    compare(change(shot, points, 0), interval.first)
    compare(change(shot, points, 1), interval.last)
    critical = (interval.first, interval.last)
    probes = [v + sign * 1e-7 for v in critical for sign in (-1, 1)]
    count = 0
    for at in samples + probes:
        if -2.5 <= at <= 3 and min(abs(t - at) for t in critical) > 1e-11:
            seen = not any(inspect(shot, points, at))
            require(seen == interval.seen(at), (shot, sign, extent, at))
            count += 1
    require(interval.open_left == (sign != 0), (shot, sign, interval))
    require(interval.seen(interval.first) == (sign == 0), (shot, sign, "left edge"))
    require(interval.seen(interval.last), (shot, sign, "right edge"))
    return count


def limit():
    # Time from the farthest lateral corner at support to the last contact.
    # At z = 0 that corner is q off the center. Project the desired corner
    # onto the original two axes. Solve the change in direction by atan2.
    q = sqrt(0.2**2 + 0.6**2 - 0.62**2)
    angle = atan2(0.2 * 0.62 + 0.6 * q, 0.6 * 0.62 - 0.2 * q)
    return -(q + 3 * angle / pi)


def near_test(shot):
    # Project the opening into pixels in an image 720 high when its depth
    # is exactly equal to the near distance. Invert the frame at the edges.
    half = 360 * shot.aspect
    scale = 640 / tan(shot.degrees16 * pi / 360) / shot.near
    left = half + (-0.62 - shot.x) * scale
    right = half + (0.62 - shot.x) * scale
    top = 360 - 0.8 * scale
    bottom = 360 + 1.4 * scale
    for value, gap in zip(
        (-left, right - half * 2, bottom - 720, -top), shot.margins(), strict=True
    ):
        compare(value / scale, gap)


def check():
    locks = {
        "camera-plan.md": "498364f8b5a15a3396d615d44acfcd1fb713e0c546ed74bdec677583bb5c1930",
        "camera-choice.md": "7ed50b87fc198bbf4d6b3f62ea20685879a9e21f4be528c445ba59459c60f9cb",
        "wide.tsv": "93e2044df98a7be5303c385e9cea4b806e53e76d6179390c97c1fa1f3df01532",
    }
    for name, digest in locks.items():
        data = (HERE / name).read_bytes().replace(b"\r\n", b"\n")
        require(sha256(data).hexdigest() == digest, name)
    require((HERE / "sight.svg").read_text(encoding="utf8") == chart(), "sight.svg")
    compare(f.LIMIT, limit())
    count = 0
    for aspect, name, clears, ready, exits in (
        (16 / 9, "wide.tsv", 18, 2, 30),
        (4 / 3, "narrow.tsv", 22, 4, 12),
    ):
        require((HERE / name).read_text(encoding="ascii") == f.table(aspect), name)
        all_shots = list(f.shots(aspect))
        allow = [s for s in all_shots if min(s.margins()) > 0]
        require(len(allow) == clears, (name, len(allow)))
        trials = [(s, sign) for s in all_shots for sign in (-1.52, 1.52)]
        whole = sum(s.sight(p).seen(-1) and s in allow for s, p in trials)
        require(whole == ready, (name, whole))
        at_end = sum(s.sight(p).seen(3) for s, p in trials)
        require(at_end == exits, (name, at_end))
        for shot in all_shots:
            near_test(shot)
            center = shot.sight(0)
            require((center.first, center.last) == (-2.5, 3), shot)
            for x in (-1.52, 1.52, 0):
                for extent in (0, 0.09):
                    probes = [n / 120 for n in range(-300, 361)] + [limit()]
                    count += boundaries(shot, x, extent, probes)
    print(f"Camera verified. 60 paths, 360 intervals and {count:,} visibility checks.")


if __name__ == "__main__":
    check()
