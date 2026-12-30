"""Sight lines from a level tracking camera through a thin opening.

Run with --write to rebuild the main table. Positive times follow the crossing.
"""

from argparse import ArgumentParser
from dataclasses import dataclass
from math import acos, atan, degrees, inf, pi, radians, sqrt, tan
from pathlib import Path

X = (0.0, 0.35, -0.35, 0.55, -0.55)
HORIZONTAL = (48, 72)
NEAR = (0.1, 0.25, 0.45)
Z, EYE, ARM = 3.2, 1.4, 2.6
START, END = -2.5, 3.0
HALF, TOP = 0.62, 2.2
SIGNS = (-1.52, 1.52, 0)
R = sqrt(0.6**2 + 0.2**2)
W = pi / 3
LIMIT = -(atan(1 / 3) + acos(HALF / R)) / W - sqrt(R**2 - HALF**2)
WIDE = 16 / 9
NARROW = 4 / 3
HERE = Path(__file__).resolve().parent


@dataclass(frozen=True)
class Sight:
    post: float
    frame: float
    first: float
    last: float
    open_left: bool

    @property
    def any(self):
        return self.last > self.first or self.last == self.first and not self.open_left

    def seen(self, t):
        return self.first <= t <= self.last and (not self.open_left or t > self.first)


@dataclass(frozen=True)
class Shot:
    x: float
    degrees16: float
    near: float
    aspect: float = WIDE

    @property
    def sy(self):
        return tan(radians(self.degrees16 / 2)) / WIDE

    @property
    def sx(self):
        return self.sy * self.aspect

    @property
    def lens(self):
        return 2 * degrees(atan(self.sx))

    def margins(self):
        """Signed free distance from the near rectangle to left, right, floor and lintel."""
        rx, ry = self.near * self.sx, self.near * self.sy
        return HALF + self.x - rx, HALF - self.x - rx, EYE - ry, TOP - EYE - ry

    def sight(self, sign, radius=0.09):
        """Intersection of all half-space constraints under this translation."""
        # For a point beyond a jamb, constrain how far back we can be.
        # Every point is above the floor and below the lintel.
        post = -inf
        for side in (-1, 1):
            outside = side * sign + radius - HALF
            if outside > 0:
                post = max(post, ARM - Z * (HALF - side * self.x) / outside)
        # Even if we are clear of the post, the view may become too small.
        needed = max(
            self.near,
            (abs(sign - self.x) + radius) / self.sx,
            (abs(1.7 - EYE) + radius) / self.sy,
        )
        frame = Z + ARM - needed
        return Sight(post, frame, max(START, post), min(END, frame), post >= START)


def shots(aspect):
    for x in X:
        for lens in HORIZONTAL:
            for near in NEAR:
                yield Shot(x, lens, near, aspect)


def times(window):
    if not window.any:
        return ["none"] * 2
    return [f"{window.first:.9f}", f"{window.last:.9f}"]


def table(aspect):
    cols = (
        "offset horizontal_deg near left right floor lintel sign_x "
        "center_in center_out full_in full_out blocked_s framed_out_s both_s "
        "by_finish_s by_start_s"
    )
    rows = [cols.replace(" ", "\t")]
    for shot in shots(aspect):
        for sign in SIGNS:
            mid, full = shot.sight(sign, 0), shot.sight(sign)
            cut = min(END, max(START, full.post))
            tail = min(END, max(START, full.frame))
            row = [
                f"{shot.x:.2f}", f"{shot.lens:.7f}", f"{shot.near:.2f}",
                *(f"{v:.9f}" for v in shot.margins()), f"{sign:.2f}",
                *times(mid), *times(full), f"{cut - START:.9f}",
                f"{END - tail:.9f}", f"{max(0, cut - tail):.9f}",
                *(f"{t - full.first:.9f}" if full.any else "none" for t in (-1, LIMIT)),
            ]
            rows.append("\t".join(row))
    return "\n".join(rows) + "\n"


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    cli.add_argument("--narrow", action="store_true")
    args = cli.parse_args()
    content = table(NARROW if args.narrow else WIDE)
    if args.write:
        target = HERE / ("narrow.tsv" if args.narrow else "wide.tsv")
        target.write_bytes(content.encode("ascii"))
    else:
        print(content, end="")
