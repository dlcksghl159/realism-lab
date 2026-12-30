"""Perspective card samples, glass intersections and draw-order comparisons."""

import json
import math
from pathlib import Path
from typing import NamedTuple

ROOT = Path(__file__).resolve().parent
S = json.loads((ROOT / "scene.js").read_text(encoding="utf-8").removeprefix("const pond = "))
ANGLES = range(30, 211, 15)
STOPS = (-1.6, -0.8, 0.0, 0.8, 1.6)
WIDTH, HEIGHT = 320, 180
HALF = S["halfStone"]
LENGTH = S["halfLength"]
KEYS = ("range", "axial", "four", "sixteen", "center", "clip")
MODES = KEYS + ("early", "late", "overlay", "write", "best_group", "best_disc")


def require(value, message):
    if not value:
        raise ValueError(message)


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


class View:
    def __init__(self, azimuth):
        a = math.radians(azimuth)
        s, c = math.sin(a), math.cos(a)
        self.eye = (S["orbit"] * s, S["eye"], S["orbit"] * c)
        b = math.atan2(S["eye"] - S["aim"], S["orbit"])
        h, v = math.cos(b), math.sin(b)
        self.right = (c, 0, -s)
        self.up = (-v * s, h, -v * c)
        self.forward = (-h * s, -v, -h * c)
        self.focal = HEIGHT / (2 * math.tan(math.radians(S["fov"]) / 2))

    def project(self, p):
        delta = tuple(a - b for a, b in zip(p, self.eye))
        z = dot(self.forward, delta)
        k = self.focal / z
        return WIDTH / 2 + dot(self.right, delta) * k, HEIGHT / 2 - dot(self.up, delta) * k, z


def crossing(origin, delta, lo, hi):
    """The interval of t for which lo <= origin + t*delta <= hi."""
    if delta == 0:
        return (-math.inf, math.inf) if lo <= origin <= hi else (math.inf, -math.inf)
    a, b = (lo - origin) / delta, (hi - origin) / delta
    return (a, b) if a <= b else (b, a)


class Hit(NamedTuple):
    col: int
    row: int
    swarm: int
    disc: int
    red: float
    deck: float
    start: float
    stop: float
    ox: float
    dx: float
    # In KEYS order. True puts the light after the glass.
    late: tuple

    def stone(self, offset):
        if offset is None or self.stop < self.start:
            return math.inf
        a, b = crossing(self.ox, self.dx, offset - HALF, offset + HALF)
        enter = max(a, self.start)
        return enter if enter <= min(b, self.stop) else math.inf


def partitions(view, distance, count):
    return [
        distance < math.dist(view.eye, (0, 0, LENGTH * ((2 * i + 1) / count - 1)))
        for i in range(count)
    ]


def samples(view, drop, phase=0):
    """Project a tight rectangle. Cast only rays inside each disc in that rectangle."""
    ox, oy, oz = view.eye
    rx, _, rz = view.right
    ux, uy, uz = view.up
    offset = 0.5 + phase
    for group, lights in enumerate(S["lights"]):
        px, py, pz = S["pivots"][group]
        pivot = (px, py - drop, pz)
        distance = math.dist(view.eye, pivot)
        radial = distance < math.hypot(*view.eye)
        axial = dot(view.forward, pivot) < 0
        four, sixteen = partitions(view, distance, 4), partitions(view, distance, 16)
        for disc, (x, height, z, radius) in enumerate(lights):
            y = height - drop
            cx, cy, depth = view.project((x, y, z))
            scale = depth / view.focal
            r = radius / scale
            left = max(0, math.ceil(cx - r - offset))
            right = min(WIDTH, math.floor(cx + r - offset) + 1)
            for row in range(max(0, math.ceil(cy - r - offset)),
                             min(HEIGHT, math.floor(cy + r - offset) + 1)):
                v = (cy - row - offset) * scale
                fy = y + v * uy
                dy = fy - oy
                d = -oy / dy  # t = 1 at the card, t = d at the horizontal plane
                ya, yb = crossing(oy, dy, 0, S["top"])
                for col in range(left, right):
                    u = (col + offset - cx) * scale
                    r2 = (u * u + v * v) / (radius * radius)
                    if r2 >= 1:
                        continue
                    red = 2.3 * math.exp(-45 * r2) + 0.32 * (1 - r2) ** 3
                    dx = x + u * rx + v * ux - ox
                    dz = z + u * rz + v * uz - oz
                    gx, gz = ox + d * dx, oz + d * dz
                    glass = d if abs(gx) <= S["halfWidth"] and abs(gz) <= LENGTH else math.inf
                    za, zb = crossing(oz, dz, -HALF, HALF)
                    part = max(0, min(15, int(8 * (1 + gz / LENGTH))))
                    late = radial, axial, four[part // 4], sixteen[part], y >= 0, fy >= 0
                    yield Hit(col, row, group, disc, red, glass, max(0, ya, za), min(yb, zb), ox, dx, late)


class Error:
    def __init__(self):
        self.dim = self.hot = self.leak = 0
        self.loss = self.excess = 0.0

    @property
    def wrong(self):
        return self.dim + self.hot + self.leak

    def add(self, other):
        for key, n in vars(other).items():
            setattr(self, key, getattr(self, key) + n)


class Score:
    def __init__(self):
        self.blocked = self.clear = self.front = self.back = 0
        self.mixed_groups = self.mixed_discs = 0
        self.red = 0.0
        self.errors = {mode: Error() for mode in MODES}

    @property
    def total(self):
        return self.front + self.back + self.clear + self.blocked


def score(hits, post, alpha=S["opacity"]):
    """Keep opaque cover separate. Only a surviving pair constrains the order."""
    out = Score()
    masks = {}
    by_group, by_disc = {}, {}
    for h in hits:
        stone = h.stone(post)
        if stone <= 1:
            out.blocked += 1
            leak = out.errors["overlay"]
            leak.leak += 1
            leak.excess += h.red
            continue
        if h.deck >= stone:
            out.clear += 1
            out.red += h.red
            continue

        behind = h.deck < 1
        if behind:
            out.back += 1
            out.red += h.red * (1 - alpha)
            write = out.errors["write"]
            write.dim += 1
            write.loss += h.red * (1 - alpha)
        else:
            out.front += 1
            out.red += h.red
        if alpha == 0:
            continue

        for bucket, key in ((masks, h.late), (by_group, h.swarm), (by_disc, (h.swarm, h.disc))):
            # Count and energy for lights on the camera side, then the far side.
            sums = bucket.get(key)
            if sums is None:
                sums = bucket[key] = [0, 0, 0.0, 0.0]
            sums[behind] += 1
            sums[2 + behind] += h.red

    def record(mode, late, sums):
        error = out.errors[mode]
        if late:
            error.hot += sums[1]
            error.excess += sums[3] * alpha
        else:
            error.dim += sums[0]
            error.loss += sums[2] * alpha

    for orders, sums in masks.items():
        for mode, late in zip(KEYS, orders):
            record(mode, late, sums)
        record("early", False, sums)
        record("late", True, sums)
        record("overlay", True, sums)
    for bucket, mode in ((by_group, "best_group"), (by_disc, "best_disc")):
        for sums in bucket.values():
            record(mode, sums[0] >= sums[1], sums)
            if sums[0] and sums[1]:
                if mode == "best_group":
                    out.mixed_groups += 1
                else:
                    out.mixed_discs += 1
    return out


def replay(reverse=False):
    sequence = {}
    for drop in (0, S["drop"]):
        for phase in (0, 0.25):
            for angle in reversed(ANGLES) if reverse else ANGLES:
                hits = list(samples(View(angle), drop, phase))
                for post in STOPS:
                    sequence[drop, phase, angle, post] = score(hits, post)
    return sequence


def rows(sequence):
    yield ("drop_m", "phase_px", "angle_deg", "post_m", "blocked", "clear", "front", "back",
           "mixed_groups", "mixed_discs", *(mode + "_wrong" for mode in MODES))
    for (drop, phase, angle, post), s in sorted(sequence.items()):
        yield (drop, phase, angle, post, s.blocked, s.clear, s.front, s.back, s.mixed_groups,
               s.mixed_discs, *(s.errors[m].wrong for m in MODES))


def summary(sequence):
    yield ("drop_m", "phase_px", "mode", "poses_wrong", "dim", "bright", "leak",
           "red_lost_pct", "red_added_pct")
    for drop, phase in sorted({key[:2] for key in sequence}):
        scores = [s for key, s in sorted(sequence.items()) if key[:2] == (drop, phase)]
        red = sum(s.red for s in scores)
        for mode in MODES:
            errors = Error()
            bad = 0
            for s in scores:
                errors.add(s.errors[mode])
                bad += s.errors[mode].wrong > 0
            yield (drop, phase, mode, bad, errors.dim, errors.hot, errors.leak,
                   f"{100 * errors.loss / red:.4f}", f"{100 * errors.excess / red:.4f}")


def tsv(data):
    return "".join("\t".join(map(str, r)) + "\n" for r in data)


def meter(sequence):
    """The viewer opens from disk without fetch or a local server."""
    labels = ("drop_m", "angle", "post", "total", "blocked", "range", "late", "write", "center", "clip")
    lines = ["// Generated by rays.py --save. " + ", ".join(labels), "const readings = ["]
    for (drop, phase, angle, post), s in sorted(sequence.items()):
        if phase == 0:
            values = [drop, angle, post, s.total, s.blocked, *(s.errors[m].wrong for m in labels[5:])]
            lines.append(f"  {values},")
    return "\n".join(lines + ["]", ""])


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--save", action="store_true", help="replace both measurement tables and meter.js")
    save = parser.parse_args().save
    result = replay()
    if save:
        (ROOT / "meter.js").write_text(meter(result), encoding="utf-8", newline="\n")
        (ROOT / "views.tsv").write_text(tsv(rows(result)), encoding="utf-8", newline="\n")
        (ROOT / "errors.tsv").write_text(tsv(summary(result)), encoding="utf-8", newline="\n")
    print(tsv(summary(result)), end="")
