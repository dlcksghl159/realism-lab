"""Small 8-bit comparison images for the optional WebGL test."""

import base64
import itertools
import json
import math
import sys
import zlib

from rays import ANGLES, HEIGHT, S, STOPS, WIDTH, View, require, samples

POLICIES = ("range", "late", "overlay", "write", "center", "clip")


def pixels(hits, post):
    channels = WIDTH * HEIGHT * 2
    layers = {mode: bytearray(channels) for mode in POLICIES}
    coverage = bytearray(channels)
    for hit in hits:
        index = 2 * (hit.col + (HEIGHT - 1 - hit.row) * WIDTH) + hit.swarm
        coverage[index] += 1
        layers["overlay"][index] += 8
        stone = hit.stone(post)
        if stone <= 1:
            continue
        layers["late"][index] += 8
        glass = hit.deck < stone
        layers["range"][index] += 1 if glass and not hit.late[0] else 8
        layers["center"][index] += 1 if glass and not hit.late[4] else 8
        # Compare the clipped pass with independent ray depth, never the shader's side test.
        layers["clip"][index] += 1 if hit.deck < 1 else 8
        if hit.deck > 1:
            layers["write"][index] += 8
    require(max(coverage) < 8, "ambiguous packed counts")
    return layers


def frames():
    for drop in (0, S["drop"]):
        for angle in ANGLES:
            hits = list(samples(View(angle), drop))
            for post in STOPS:
                for mode, data in pixels(hits, post).items():
                    opts = dict(mode=mode, angle=angle, post=post, drop=drop)
                    yield opts, base64.b64encode(zlib.compress(data)).decode("ascii")


def silhouette(points):
    """Convex hull of the eight projected box corners or four glass corners."""
    def turn(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    points = sorted(points)
    out = []
    for part in (points, reversed(points)):
        edge = []
        for p in part:
            while len(edge) >= 2 and turn(edge[-2], edge[-1], p) <= 0:
                edge.pop()
            edge.append(p)
        out.extend(edge[:-1])
    return out


def distance(x, y, points):
    hull = silhouette(points)
    nearest = math.inf
    for (ax, ay), (bx, by) in zip(hull, hull[1:] + hull[:1]):
        dx, dy = bx - ax, by - ay
        t = min(1, max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        nearest = min(nearest, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return nearest


def nearest_edge(diff):
    """Only accept an edge that could affect the corresponding draw."""
    angle, post, drop, mode, col, row, group, expected, actual = diff
    view = View(angle)
    x, y = col + 0.5, row + 0.5
    edges = {}
    if mode != "overlay":
        b = S["halfStone"]
        box = itertools.product((post - b, post + b), (0, S["top"]), (-b, b))
        edges["stone"] = distance(x, y, (view.project(p)[:2] for p in box))
        w, length = S["halfWidth"], S["halfLength"]
        glass = itertools.product((-w, w), [0], (-length, length))
        if mode != "late":
            edges["glass"] = distance(x, y, (view.project(p)[:2] for p in glass))
    for i, (u, v, z, r) in enumerate(S["lights"][group]):
        cx, cy, d = view.project((u, v - drop, z))
        radius = r * view.focal / d
        local = math.hypot(cx - x, cy - y)
        edges[f"disc {i + 1}"] = abs(local - radius)
        if mode in ("clip", "write") and local <= radius:
            cut = cy + (v - drop) * view.focal / (d * view.up[1])
            edges[f"cut {i + 1}"] = abs(y - cut)
    nearest = min(edges, key=edges.get)
    return [nearest, round(edges[nearest], 6)]


if __name__ == "__main__":
    if sys.argv[1:] == ["--edges"]:
        print(json.dumps([nearest_edge(item) for item in json.load(sys.stdin)]))
    else:
        print(json.dumps(list(frames())))
