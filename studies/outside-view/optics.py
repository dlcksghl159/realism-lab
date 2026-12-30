"""Angles of dots on a flat panel. The target lies on the horizontal midline."""

from dataclasses import dataclass
from math import atan2, degrees, hypot, radians, tan

WIDTH, HEIGHT = 1280, 720
PANEL_MM = 640
SEATS_MM = (480, 720, 1440)
RADIUS, INSET = 20, 24
PITCH = 44
RIGHT = WIDTH / 2 - INSET - RADIUS
TOP = HEIGHT / 2 - INSET - RADIUS
EDGE = RIGHT - PITCH
LENSES = (90, 95)
STEPS = 60
EPS = 1e-12


def distance(seat_mm):
    """Physical distance to the panel, expressed in display pixels."""
    return seat_mm * WIDTH / PANEL_MM


def targets(fov):
    """Horizontal camera projection. A world unit and a screen millimeter are unrelated."""
    focal = WIDTH / (2 * tan(radians(fov / 2)))
    return tuple(focal * 6.9 / (24 - 16 * i / STEPS) for i in range(STEPS + 1))


def limits(x):
    """Room for centers to move left, right and vertically in two separate layouts."""
    return RIGHT + x, RIGHT - x, TOP


def angles(x, d, left, right, vertical):
    """Angular gaps in radians, as seen from a centered point at distance d."""
    length2 = d * d + x * x
    return (
        atan2(d * left, length2 - x * left),
        atan2(d * right, length2 + x * right),
        atan2(vertical, hypot(x, d)),
    )


def offsets(x, d, angle):
    """Pixels producing the specified gap in all three directions."""
    t = tan(angle)
    length2 = d * d + x * x
    return (
        t * length2 / (d + x * t),
        t * length2 / (d - x * t),
        t * hypot(x, d),
    )


def look_points(x, d):
    """Two hypotheses at the same angular distance from the beacon."""
    gap = atan2(160, d)
    left, _, up = offsets(x, d, gap)
    return (x - left, 0), (x, up)


@dataclass(frozen=True)
class Interval:
    low: float
    high: float

    @property
    def possible(self):
        return self.high + EPS >= self.low

    @property
    def middle(self):
        if not self.possible:
            raise ValueError("No common center separation")
        return (self.low + self.high) / 2


def allowed(x, d):
    """Intersection for one row and one stack, each with three circular footprints."""
    nearest = 2 * RADIUS
    lower = angles(x, d, nearest, nearest, nearest)
    upper = angles(x, d, *limits(x))
    return Interval(max(lower), min(upper))


def across(frames):
    return Interval(max(i.low for i in frames), min(i.high for i in frames))


def shift(d):
    for move in range(PITCH + 1):
        if allowed(EDGE - move, d).possible:
            return move
    return None


def snap_check():
    """Post hoc check at the middle seat. Inspect nearby integer pixel centers."""
    x, d = EDGE, distance(SEATS_MM[1])
    bounds = allowed(x, d)
    ideal = offsets(x, d, bounds.middle)
    candidates = []
    for i, limit in enumerate(limits(x)):
        values = [
            gap
            for gap in range(2 * RADIUS, int(limit) + 1)
            if bounds.low - EPS <= angles(x, d, gap, gap, gap)[i] <= bounds.high + EPS
        ]
        candidates.append(values)
    return ideal, candidates


def rows():
    for seat in SEATS_MM:
        d = distance(seat)
        for layout, xs in (
            ("Center", (0,)),
            ("Edge", (EDGE,)),
            *((f"Lens {lens}", targets(lens)) for lens in LENSES),
        ):
            bounds = [allowed(x, d) for x in xs]
            yield seat, layout, xs, bounds, across(bounds)


def degree(value):
    return f"{degrees(value):.3f}°"


def edge_table():
    lines = [
        "| Eye distance | Left | Right | Above or below | Required minimum | Available maximum | First shift inward |",
        "| ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for seat in SEATS_MM:
        d = distance(seat)
        a = angles(EDGE, d, PITCH, PITCH, PITCH)
        b = allowed(EDGE, d)
        step = shift(d)
        cells = [
            f"{seat} mm",
            *map(degree, (*a, b.low, b.high)),
            "None" if step is None else f"{step} px",
        ]
        lines.append("| " + " | ".join(cells) + " |")
    return "\n".join(lines)


def track_table():
    lines = [
        "| Eye distance | Camera | Frames allowing a match | Largest minimum | Smallest maximum | One angle throughout |",
        "| ---: | ---: | ---: | ---: | ---: | --- |",
    ]
    for seat, layout, xs, bounds, span in rows():
        if layout.startswith("Lens"):
            n = sum(f.possible for f in bounds)
            cells = [
                f"{seat} mm",
                layout.split()[1] + "°",
                f"{n}/{len(xs)}",
                degree(span.low),
                degree(span.high),
                "Yes" if span.possible else "No",
            ]
            lines.append("| " + " | ".join(cells) + " |")
    return "\n".join(lines)
