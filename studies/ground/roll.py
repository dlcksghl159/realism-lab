"""A rigid rolling control. X is travel. Z in the scene and Y in glTF point upward."""

from math import atan2, ceil, cos, floor, hypot, pi, sin


def hull(points):
    """Monotonic chain in the plane of the wheel."""
    xy = sorted(set(points))

    def half(values):
        out = []
        for p in values:
            while len(out) > 1:
                x, y = out[-2]
                u, v = out[-1]
                if (u - x) * (p[1] - y) > (v - y) * (p[0] - x):
                    break
                out.pop()
            out.append(p)
        return out[:-1]

    boundary = half(xy) + half(xy[::-1])
    if len(boundary) < 3:
        raise ValueError("Need a nondegenerate wheel")
    return boundary


class Track:
    def __init__(self, points):
        self.vertices = hull(points)
        xs, ys = zip(*self.vertices)
        self.box = [(x, y) for x in (min(xs), max(xs)) for y in (min(ys), max(ys))]
        self.radius = max(hypot(*x) for x in self.vertices)
        self.events = [
            atan2(y1 - y0, x1 - x0)
            for (x0, y0), (x1, y1) in zip(self.vertices, self.vertices[1:] + self.vertices[:1])
        ]

    def contact(self, a, box=False):
        s, c = sin(a), cos(a)
        vertices = self.box if box else self.vertices
        x, y = max(vertices, key=lambda p: p[0] * s - p[1] * c)
        # horizontal lever arm, center height above the ground
        return x * c + y * s, x * s - y * c

    def travel(self, angle):
        """Integrate the support height analytically between changes of vertex."""
        a, b = sorted((0.0, angle))
        breaks = {a, b}
        for alpha in self.events:
            for k in range(ceil((a - alpha) / pi), 1 + floor((b - alpha) / pi)):
                x = alpha + k * pi
                if a < x < b:
                    breaks.add(x)
        cuts = sorted(breaks)
        length = 0.0
        for x, y in zip(cuts, cuts[1:]):
            mid = (x + y) / 2
            _, h = self.contact(mid)
            length += 2 * h * sin((y - x) / 2)
        return length if angle >= 0 else -length
