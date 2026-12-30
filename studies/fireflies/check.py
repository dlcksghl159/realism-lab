"""Offline, read-only checks for Firefly Crossing. Python 3.10 or later."""

import csv
import math
from collections import Counter

from probe import nearest_edge, pixels
from rays import (
    ANGLES, HEIGHT, LENGTH, ROOT, S, STOPS, WIDTH, View, dot, meter, replay, require,
    rows, samples, score, summary, tsv,
)


def close(a, b):
    return math.isclose(a, b, abs_tol=1e-9, rel_tol=1e-9)


def direction(view, col, row):
    u = (col + 0.5 - WIDTH / 2) / view.focal
    v = (HEIGHT / 2 - row - 0.5) / view.focal
    return tuple(f + r * u + up * v for f, r, up in zip(view.forward, view.right, view.up))


def face_depths(eye, ray, post):
    """Independently intersect the six box faces and one sheet in camera depth."""
    depth = -eye[1] / ray[1]
    glass = math.inf
    if (abs(eye[0] + depth * ray[0]) <= S["halfWidth"]
            and abs(eye[2] + depth * ray[2]) <= LENGTH):
        glass = depth
    stone = math.inf
    b = S["halfStone"]
    bounds = ((post - b, post + b), (0, S["top"]), (-b, b))
    for axis in range(3):
        if not ray[axis]:
            continue
        for plane in bounds[axis]:
            d = (plane - eye[axis]) / ray[axis]
            if d > 0 and all(
                lo <= eye[i] + d * ray[i] <= hi
                for i, (lo, hi) in enumerate(bounds) if i != axis
            ):
                stone = min(stone, d)
    return stone, glass


def composite(stack, background, omit):
    result = background
    for _, identifier, red, alpha in sorted(stack, reverse=True):
        if identifier != omit:
            result = red + result * (1 - alpha)
    return result


def explicit_ray(view, col, row, drop, post, projected):
    """Cast one full ray through every disc. Reblend with one light removed at a time."""
    eye = view.eye
    ray = direction(view, col, row)
    stone, glass = face_depths(eye, ray, post)
    layers = []
    if math.isfinite(stone):
        layers.append((stone, (-1, 0), 0.15, 1))
    if math.isfinite(glass):
        layers.append((glass, (-2, 0), 0.08 * S["opacity"], S["opacity"]))
    found = {}
    for i, group in enumerate(S["lights"]):
        for j, (x, y, z, r) in enumerate(group):
            anchor = x, y - drop, z
            d = dot([p - o for p, o in zip(anchor, eye)], view.forward) / dot(ray, view.forward)
            world = [o + d * v for o, v in zip(eye, ray)]
            r2 = (math.dist(anchor, world) / r) ** 2
            if r2 < 1:
                red = 2.3 * math.exp(-45 * r2) + 0.32 * (1 - r2) ** 3
                found[i, j] = d
                layers.append((d, (i, j), red, 0))
    require(set(projected) == found.keys(), "disc footprint")
    for key, h in projected.items():
        d = found[key]
        require(close(stone, h.stone(post) * d) and close(glass, h.deck * d), "finite occluder depth")
        factor = 0 if h.stone(post) <= 1 else 1 - S["opacity"] if h.deck < 1 else 1
        for background in (0.02, 0.84):
            received = composite(layers, background, None) - composite(layers, background, key)
            require(close(received, factor * h.red), "independent blend")


def controls():
    no_post = {0: 0, S["drop"]: 0}
    checked = 0
    for drop in no_post:
        for angle in ANGLES:
            view = View(angle)
            hits = list(samples(view, drop))
            require(all(math.isclose(dot(v, v), 1) for v in [view.forward, view.right, view.up]),
                    "camera frame")
            off = score(hits, None)
            require(off.blocked == off.errors["overlay"].leak == 0, "absent post")
            no_post[drop] += off.errors["range"].wrong
            if angle not in (30, 90, 150, 210):
                continue
            by_pixel = {}
            for hit in hits:
                by_pixel.setdefault((hit.col, hit.row), {})[hit.swarm, hit.disc] = hit
            for post in STOPS:
                clear = score(hits, post, 0)
                for name, e in clear.errors.items():
                    expected = {"write": clear.back, "overlay": clear.blocked}.get(name, 0)
                    require(e.wrong == expected, "clear sheet " + name)
                for (col, row), group in list(by_pixel.items())[::47]:
                    explicit_ray(view, col, row, drop, post, group)
                    checked += 1
    require(no_post == {0: 10054, S["drop"]: 13134}, "distance with no stone")
    return checked


def witnesses():
    for angle, post, far, total, blocked in [(30, 1.6, 1, 829, 551), (210, -1.6, 0, 770, 495)]:
        hits = list(samples(View(angle), 0))
        a = score([h for h in hits if h.swarm == far], 0)
        b = score([h for h in hits if h.swarm == far], post)
        c = score([h for h in hits if h.swarm != far], post)
        require(a.total == a.errors["range"].dim == total, "far swarm")
        require(b.blocked == b.errors["overlay"].leak == blocked, "partial cover")
        require(b.front == total - blocked and b.errors["late"].wrong == 0, "exposed fringe")
        require(c.blocked == c.errors["range"].wrong == 0, "near swarm")
    # A single disc centered on y = 0. Count both sides even when the center ties.
    seventh = [h for h in samples(View(30), S["drop"]) if h.swarm == 0 and h.disc == 6]
    cut = score(seventh, 0)
    require((cut.front, cut.back, cut.errors["best_disc"].wrong) == (26, 20, 20), "crossing disc")
    pair = {h.row: h.deck < 1 for h in seventh if h.col == 107 and h.row in (119, 120)}
    require(pair == {119: False, 120: True}, "adjacent samples")
    # At one pixel the limit of ever finer strips still puts glass in front.
    view = View(45)
    hit, = (h for h in samples(view, 0) if (h.swarm, h.disc, h.col, h.row) == (0, 7, 90, 106))
    ray = direction(view, 90, 106)
    z = view.eye[2] - ray[2] * view.eye[1] / ray[1]
    pivot = math.dist(view.eye, S["pivots"][0])

    def distance(u):
        return math.dist(view.eye, (0, 0, u))

    require(hit.deck > 1 and hit.late[2] and not hit.late[3], "panel order")
    require(distance(1.875) > pivot > distance(z) > distance(2.34375), "strip limit")
    require(close(z, 2.1100378574070167), "intersection moved")


def verify(sequence):
    for name, body in (("views.tsv", tsv(rows(sequence))), ("errors.tsv", tsv(summary(sequence))),
                       ("meter.js", meter(sequence))):
        require((ROOT / name).read_text(encoding="utf-8") == body, name + " differs from replay")
    for (drop, _, _, _), s in sequence.items():
        e = s.errors
        require(e["clip"].wrong == 0, "plane split")
        require(e["late"].hot == e["write"].dim == s.back, "behind the sheet")
        require(e["overlay"].leak == s.blocked, "solid leaks")
        require(e["early"].dim == s.front, "glass in front")
        require(e["best_disc"].wrong <= min(e["best_group"].wrong, e["center"].wrong),
                "per-disc bound")
        require(e["best_group"].wrong <= min(e[m].wrong for m in ("range", "axial", "early", "late")),
                "per-swarm bound")
        if drop:
            require(s.mixed_groups == 2 and e["best_disc"].wrong > 0, "transfer lacks conflict")
        else:
            require(s.back == 0 and e["range"].wrong > 0, "original case")
    for drop in (0, S["drop"]):
        group = [s for k, s in sequence.items() if k[:2] == (drop, 0)]
        fields = ("total", "blocked", "front", "back", "clear", "mixed_discs")
        expected = (135065, 5822, 73939, 55304, 0, 999) if drop else (139325, 5987, 127498, 0, 5840, 0)
        require(tuple(sum(getattr(s, f) for s in group) for f in fields) == expected, "totals")


def captures():
    """Verify the model values and geometry of saved browser discrepancies offline."""
    cache = {}
    for name, count, worst in (("d3d11", 15, 1), ("swiftshader", 33, 2)):
        frames = Counter()
        seen = set()
        with (ROOT / f"{name}.tsv").open(encoding="utf-8", newline="") as source:
            rows = csv.reader(source, delimiter="\t")
            next(rows)
            for a, p, d, mode, x, y, g, predicted, drawn, label, px in rows:
                angle, post, drop = int(a), float(p), float(d)
                col, row, swarm = int(x), int(y), int(g)
                pose = (angle, post, drop)
                if pose not in cache:
                    cache[pose] = pixels(samples(View(angle), drop), post)
                index = 2 * (col + (HEIGHT - 1 - row) * WIDTH) + swarm
                require(cache[pose][mode][index] == int(predicted) != int(drawn), "probe values")
                mark = (*pose, mode, col, row, swarm)
                require(mark not in seen, "duplicate discrepancy")
                seen.add(mark)
                frames[pose, mode] += 1
                edge, gap = nearest_edge((*mark, predicted, drawn))
                require(edge == label and gap == float(px) < 0.05, "projected edge")
        require(len(seen) == count and max(frames.values()) == worst, name + " capture")
    for name, expected in (("poster", (1280, 720)), ("pairs", (1152, 814))):
        data = (ROOT / f"{name}.webp").read_bytes()
        require(data[:4] == b"RIFF" and data[8:12] == b"WEBP", "figure header")
        require(int.from_bytes(data[4:8], "little") + 8 == len(data), "figure length")
        if data[12:16] == b"VP8X":
            actual = tuple(int.from_bytes(data[i:i+3], "little") + 1 for i in (24, 27))
        else:
            require(data[12:16] == b"VP8 ", "figure encoding")
            actual = tuple(int.from_bytes(data[i:i+2], "little") & 16383 for i in (26, 28))
        require(actual == expected, name + " dimensions")


if __name__ == "__main__":
    forward = replay()
    verify(forward)
    reverse = replay(reverse=True)
    require(list(rows(forward)) == list(rows(reverse)), "return trip")
    require(list(summary(forward)) == list(summary(reverse)), "light on return")
    witnesses()
    captures()
    tested = controls()
    print(f"Firefly Crossing verified {len(forward)} poses and phases in both directions, {tested} explicit rays.")
