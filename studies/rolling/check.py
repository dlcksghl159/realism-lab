"""Check the Glasshouse section and poses with an independent angle integral."""

from bisect import bisect_left
from itertools import combinations
from math import acos, atan2, cos, degrees, fsum, hypot, isfinite, sin, tau
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
N = 4096
RADIUS = 0.174


def require(test, label):
    if not test:
        raise ValueError(label)


def rows(file, heading, count):
    header, *body = (HERE / file).read_text(encoding="ascii").splitlines()
    require(header.split() == heading.split() and len(body) == count, file)
    result = [tuple(map(float, line.split())) for line in body]
    for row in result:
        require(len(row) == len(heading.split()) and all(map(isfinite, row)), row)
    return result


def support(p, angle):
    y, z = p
    return -y * cos(angle) - z * sin(angle)


def integral(p, a, b):
    """Exact integral of one sinusoid between its two supplied angles."""
    y, z = p
    return y * (sin(a) - sin(b)) + z * (cos(b) - cos(a))


def envelope(points):
    # Consider every pair, even distant vertices that cannot actually touch
    # together. Between consecutive ties the maximum cannot change identity.
    cuts = {0, tau}
    for (y, z), (v, w) in combinations(points, 2):
        a = atan2(y - v, w - z)
        cuts.update([a % tau, (a + tau / 2) % tau])
    cuts = sorted(cuts)
    pieces = []
    for a, b in zip(cuts, cuts[1:]):
        p = max(points, key=lambda point: support(point, (a + b) / 2))
        if pieces and pieces[-1][2] == p:
            a = pieces.pop()[0]
        pieces.append((a, b, p))
    return pieces


class Motion:
    def __init__(self, points):
        self.pieces = envelope(points)
        self.ends = []
        for a, b, p in self.pieces:
            self.ends.append((self.ends[-1] if self.ends else 0) + integral(p, a, b))
        self.period = self.ends[-1]

    def at(self, s):
        n, distance = divmod(s, self.period)
        i = bisect_left(self.ends, distance)
        a, b, p = self.pieces[i]
        target = distance - (self.ends[i - 1] if i else 0)
        lo, hi = a, b
        for _ in range(55):
            mid = (lo + hi) / 2
            if integral(p, a, mid) < target:
                lo = mid
            else:
                hi = mid
        angle = (lo + hi) / 2
        return support(p, angle), -(n * tau + angle)

    def sliding(self, radius):
        """Integrated absolute tangent displacement with constant angular rate."""
        result = []
        for a, b, p in self.pieces:
            cuts = [a, b]
            if radius < hypot(*p):
                center = atan2(-p[1], -p[0])
                width = acos(radius / hypot(*p))
                for angle in (center - width, center + width):
                    x = angle % tau
                    if a < x < b:
                        cuts.append(x)
            cuts.sort()
            for start, end in zip(cuts, cuts[1:]):
                result.append(abs(integral(p, start, end) - radius * (end - start)))
        return fsum(result)


def drawing(points, motion):
    scene = ElementTree.parse(HERE / "ride.svg")

    def check_points(name, coords):
        plotted = scene.find(f".//*[@id='{name}']").attrib["points"].split()
        for i, (pair, (x, y)) in enumerate(zip(plotted, coords, strict=True)):
            px, py = map(float, pair.split(","))
            require(max(abs(px - x), abs(py - y)) < 0.006, (name, i))

    a = motion.pieces[0][1]
    height = support(points[0], a)
    check_points("hull", (
        (180 + 670 * (z * cos(a) - y * sin(a)), 392 - 670 * (height - support((y, z), a)))
        for y, z in points
    ))
    check_points("height", (
        (440 + 4.52 * i, 216 - 258 * (1000 * motion.at(motion.period * i / 2300)[0] - 174))
        for i in range(101)
    ))


def main():
    points = rows("section.tsv", "y z", 46)
    motion = Motion(points)
    perimeter = fsum(hypot(v - y, w - z) for (y, z), (v, w)
                     in zip(points, points[1:] + points[:1]))
    require(abs(motion.period - perimeter) < 1e-12, "integral vs perimeter")
    require([p for a, b, p in motion.pieces] == points, "contact order")
    drawing(points, motion)
    poses = rows("poses.tsv", "s height rotation", 20)
    for s, y, rotation in poses:
        h, a = motion.at(s)
        require(abs(h - y) < 1e-9 and abs(a - rotation) < 1e-9, (s, y, rotation))
    heights = [support(p, a) for a, b, p in motion.pieces]
    bottom, top = min(heights), max(hypot(*p) for p in points)
    jumps = [hypot(points[i-1][0] - y, points[i-1][1] - z) / heights[i]
             for i, (y, z) in enumerate(points)]
    print(f"Perimeter {perimeter:.12f}   range {bottom:.12f} to {top:.12f}")
    print(f"Rise {(top-bottom)*1000:.9f} mm   largest vertical speed change {max(jumps):.9f}")
    require(abs((top - bottom) - 0.000736744313) < 1e-12, "rise")
    require(abs(max(jumps) - 0.18457449) < 1e-8, "vertical speed")
    sample = [max(support(p, i * tau / N) for p in points) for i in range(N)]
    for radius, expected, mm in ((RADIUS, 1978, 0.94616235), (perimeter / tau, 1379, 1.03951138)):
        air = sum(radius > h for h in sample)
        require(air == expected and abs(1000 * motion.sliding(radius) - mm) < 1e-7, radius)
        print(f"Radius {radius:.12f}   air {air}/{N}   gap {radius-top:+.9f} to {radius-bottom:+.9f}")
        print(f"  speed error {max(abs(1-h/radius) for h in sample):.9f}"
              f"   absolute {motion.sliding(radius)*1000:.9f} mm   net {(radius*tau-perimeter)*1000:.9f} mm")
    for s in (4.5, 5.5):
        print(f"At {s}   extra turn {degrees(-motion.at(s)[1]-s/RADIUS):.9f} deg")
    pitch = perimeter / 23
    print(f"Pitch {pitch:.12f}   travel per second at 60 Hz {60*pitch:.9f}")
    for phase in (0, 0.5):
        samples = [motion.at((i + phase) * pitch)[0] for i in range(23)]
        require(max(samples) - min(samples) < 2e-8, phase)
        print(f"  phase {phase:.1f}   heights {min(samples):.12f} to {max(samples):.12f}")
    for sides in (8, 32):
        print(f"{sides} sides   rise {1000*RADIUS*(1-cos(tau/(2*sides))):.9f} mm")


if __name__ == "__main__":
    main()
