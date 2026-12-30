"""A moving gate over a bright stripe. Python 3.10+, offline and read-only."""

from argparse import ArgumentParser
from bisect import bisect_left
from functools import lru_cache
from math import ceil, floor, fsum, isclose, sqrt
from pathlib import Path
from statistics import fmean
from typing import NamedTuple

HERE = Path(__file__).resolve().parent
F, H = 120.0, 3.0  # focal length in pixels, camera height in meters
WIDTH, GAP, ROVER = 0.060, 0.125, 0.080
FLOOR, SHINE, INK = 0.16, 0.96, 0.02
STYLES = ("Original", "All sides", "Across", "Map gap")
VIEWS = ("Map", "Camera")
DEPTHS = (4, 8, 12, 16)
MIN_WIDTH = 1.25
MIN_GAP = 2.0
X_PHASES = tuple(i / 8 for i in range(8))
SLOW, MAIN, FAST = 3, 27, 51  # sixteenths of a pixel per frame


def near(a, b, tolerance=1e-10):
    if not isclose(a, b, abs_tol=tolerance, rel_tol=0):
        raise ValueError(f"{a} differs from {b} by more than {tolerance}")


def encode(y):
    if not 0 <= y <= 1:
        raise ValueError(f"Intensity out of range: {y}")
    v = 12.92 * y if y <= 0.0031308 else 1.055 * y ** (1 / 2.4) - 0.055
    return floor(255 * v + 0.5)


class Strip(NamedTuple):
    """Vertical limits relative to center depth. Gap half-width is a + b*s."""

    low: float
    high: float
    a: float
    b: float
    shine_low: float
    shine_high: float


def project(view, depth, style, light="None"):
    scale = F / depth
    if view == "Map":
        low, high = -scale * WIDTH / 2, scale * WIDTH / 2
        b = 0.0
    elif view == "Camera":
        low = F * H / (depth + WIDTH / 2) - scale * H
        high = F * H / (depth - WIDTH / 2) - scale * H
        b = GAP / (2 * H)
    else:
        raise ValueError(view)
    glint = {
        "None": (0.0, 0.0),
        "Under": (low, high),
        "Beside": (high, 2 * high - low),
    }[light]
    a = scale * GAP / 2
    extra = max(0, (MIN_WIDTH - (high - low)) / 2)
    if style == "Original":
        extra = 0
    elif style == "All sides":
        a -= extra
    elif style == "Map gap":
        a = max(a, MIN_GAP / 2)
    elif style != "Across":
        raise ValueError(style)
    return Strip(low - extra, high + extra, a, b, *glint)


def gray(c, h, overlap):
    """Front coverage, bright stripe coverage and the part they share."""
    return FLOOR * (1 - c) + INK * c + (SHINE - FLOOR) * (h - overlap)


def pixel(strip, x, row, travel, point=False):
    """One unit pixel. x locates the gate center, row the top relative to the strip."""
    lo, hi, a, b, hot_lo, hot_hi = strip
    if point:
        s = row + 0.5
        hot = hot_lo <= s < hot_hi
        closed = lo <= s < hi
        opened = closed and abs(x - 0.5) >= max(0, a + b * s)
        bare = SHINE if hot else FLOOR
        return (bare, INK if closed else bare, INK if opened else bare)

    radius = travel / 2
    left, right = row - radius, row + 1 + radius
    cuts = [row + radius, row + 1 - radius, lo, hi, hot_lo, hot_hi]
    if b:
        # The opening reaches a new pixel edge or closes altogether.
        cuts.extend((distance - a) / b for distance in (0.0, abs(x), abs(1 - x)))
    cuts = [left] + sorted(u for u in cuts if left < u < right) + [right]

    def weight(s):
        if not travel:
            return 1.0
        return (min(radius, row + 1 - s) - max(-radius, row - s)) / travel

    def gap(s):
        half = max(0, a + b * s)
        return max(0, min(1, x + half) - max(0, x - half))

    c = g = h = ch = gh = 0.0
    for start, end in zip(cuts, cuts[1:]):
        mid = (start + end) / 2
        half = (end - start) / 2
        ink, hot = lo <= mid < hi, hot_lo <= mid < hot_hi
        if half == 0 or not (ink or hot):
            continue
        # Both weight and gap are linear here. Two Gauss nodes integrate
        # their product exactly, without sampling either side of a jump.
        s0, s1 = mid - half / sqrt(3), mid + half / sqrt(3)
        w0, w1 = weight(s0) * half, weight(s1) * half
        if hot:
            h += w0 + w1
        if ink:
            missing = gap(s0) * w0 + gap(s1) * w1
            c += w0 + w1
            g += missing
            if hot:
                ch += w0 + w1
                gh += missing

    return (
        gray(0, h, 0),  # background only
        gray(c, h, ch),  # continuous barrier
        gray(c - g, h, ch - gh),  # real opening
        gray(c, h, c * h),  # independent layer averages, continuous
        gray(c - g, h, (c - g) * h),  # independent layer averages, open
    )


class Signals(NamedTuple):
    body: int
    gap: int


def signals(pixels, separate=False):
    body = gap = 0
    for p in pixels:
        i = 3 if separate else 1
        bare, closed, opened = encode(p[0]), encode(p[i]), encode(p[i + 1])
        if not closed <= opened <= bare:
            raise ValueError("The front layer must darken these backgrounds")
        body = max(body, bare - closed)
        gap = max(gap, opened - closed)
    return Signals(body, gap)


def rows(strip, y, travel):
    start = floor(y + min(strip.low, strip.shine_low) - travel / 2)
    end = ceil(y + max(strip.high, strip.shine_high) + travel / 2)
    return range(start, end)


def sample(strip, x, y, travel, point=False):
    pixels = [pixel(strip, x, i - y, travel, point) for i in rows(strip, y, travel)]
    if not point:
        # Total lost light in a whole column of the closed gate is invariant
        # under translation and blur, even though the peak code can change.
        overlap = max(
            0, min(strip.high, strip.shine_high) - max(strip.low, strip.shine_low)
        )
        loss = (FLOOR - INK) * (strip.high - strip.low) + (SHINE - FLOOR) * overlap
        near(fsum(p[0] - p[1] for p in pixels), loss)
    return pixels


@lru_cache(maxsize=128)
def pan(
    view, depth, style="Original", speed=MAIN, shutter=0.5, light="None", point=False
):
    strip = project(view, depth, style, light)
    # An integer part of the vertical translation only relabels rows.
    return tuple(
        tuple(
            signals(
                sample(
                    strip, x, ((speed * i) % 16 + 0.5) / 16, shutter * speed / 16, point
                )
            )
            for i in range(16)
        )
        for x in X_PHASES
    )


def weak(clips, threshold=16):
    values = [v for clip in clips for v in clip]
    return sum(v.body < threshold for v in values), sum(
        v.gap < threshold for v in values
    )


def longest(values, wrap=False):
    streak = peak = 0
    for v in values * (2 if wrap else 1):
        streak = streak + 1 if v < 16 else 0
        peak = max(peak, streak)
    return min(len(values), peak)


def row(*items):
    return "| " + " | ".join(map(str, items)) + " |"


def original_rows():
    for depth in DEPTHS:
        for view in VIEWS:
            strip = project(view, depth, "Original")
            point = pan(view, depth, speed=SLOW, shutter=0, point=True)
            area = pan(view, depth, speed=SLOW, shutter=0)
            yield row(
                depth,
                view,
                f"{strip.high - strip.low:.3f}",
                f"{2 * strip.a:.3f}",
                weak(point, 1)[0],
                weak(area, 1)[0],
                weak(area)[1],
            )


def style_rows():
    for view in VIEWS:
        for style in STYLES:
            series = [pan(view, depth, style) for depth in DEPTHS]
            yield row(view, style, *(f"{a} / {b}" for a, b in map(weak, series)))


def cutoff_rows():
    for style in STYLES:
        clip = pan("Camera", 16, style)
        yield row(style, *(weak(clip, t)[1] for t in (1, 8, 16, 32)))


def time_rows():
    for style, depth in (("Original", 8), ("Across", 16)):
        for speed in (SLOW, FAST):
            for shutter in (0, 0.5, 1):
                clips = pan("Camera", depth, style, speed, shutter)
                gaps = [[v.gap for v in clip] for clip in clips]
                change = fmean(abs(v - g[i - 1]) for g in gaps for i, v in enumerate(g))
                yield row(
                    style,
                    speed,
                    shutter,
                    f"{change:.2f}",
                    weak(clips)[1],
                    max(longest(g, wrap=True) for g in gaps),
                )


def overlap_rows():
    for view in VIEWS:
        for light in ("None", "Under", "Beside"):
            strip = project(view, 12, "Original", light)
            scores, differences = [], []
            for x in X_PHASES:
                for i in range(16):
                    pixels = sample(strip, x, (i + 0.5) / 16, MAIN / 32)
                    for p in pixels:
                        differences.append(encode(p[3]) - encode(p[1]))
                    scores.append((signals(pixels).gap, signals(pixels, True).gap))
            yield row(
                view,
                light,
                max(differences, key=abs),
                sum(a < 16 for a, b in scores),
                sum(b < 16 for a, b in scores),
                sum((a < 16) != (b < 16) for a, b in scores),
            )


def approach_frame(style, frame, x, times):
    """Integrate a 5 m/s forward camera at 30 Hz and half-frame exposure."""
    losses = {}
    for n in range(times):
        offset = ((n + 0.5) / times - 0.5) * 0.5
        depth = 16 - (frame + offset) / 6
        strip = project("Camera", depth, style)
        y = F * H / depth
        for i in rows(strip, y, 0):
            _, solid, opened = pixel(strip, x, i - y, 0)[:3]
            totals = losses.setdefault(i, [0.0, 0.0])
            totals[0] += FLOOR - solid
            totals[1] += FLOOR - opened
    return {
        i: (FLOOR, FLOOR - c / times, FLOOR - o / times) for i, (c, o) in losses.items()
    }


def approach_rows():
    empty = (FLOOR,) * 3
    for x in (0.0, 0.5):
        for style in STYLES:
            values = []
            for frame in range(73):
                low = approach_frame(style, frame, x, 32)
                high = approach_frame(style, frame, x, 64)
                for key in low.keys() | high.keys():
                    for a, b in zip(low.get(key, empty), high.get(key, empty)):
                        if abs(encode(a) - encode(b)) > 1:
                            raise ValueError("Increase time resolution")
                first, second = signals(low.values()), signals(high.values())
                if (first.gap < 16, first.body < 16) != (
                    second.gap < 16,
                    second.body < 16,
                ):
                    raise ValueError("Time resolution changes a decision")
                values.append(second)
            yield row(
                "Boundary" if x == 0 else "Center",
                style,
                *weak((values,)),
                sum(v.gap == 0 for v in values),
                longest([v.gap for v in values]),
            )


def lane(view, depth, style):
    """Parallel strips with their free space along the depth axis."""
    offsets = (-GAP / 2 - WIDTH, -GAP / 2, GAP / 2, GAP / 2 + WIDTH)
    if view == "Map":
        lo, a, b, hi = (s * F / depth for s in offsets)
    elif view == "Camera":
        lo, a, b, hi = sorted(F * H / (depth + s) - F * H / depth for s in offsets)
    else:
        raise ValueError(view)
    top = max(0, MIN_WIDTH - (a - lo))
    bottom = max(0, MIN_WIDTH - (hi - b))
    if style == "Across":
        lo -= top / 2
        a += top / 2
        b -= bottom / 2
        hi += bottom / 2
    elif style == "Outward":
        lo -= top
        hi += bottom
    elif style != "Original":
        raise ValueError(style)
    outer = Strip(lo, hi, 0, 0, 0, 0)
    upper = Strip(lo, a, 0, 0, 0, 0)
    lower = Strip(b, hi, 0, 0, 0, 0)
    travel = MAIN / 32
    weak_count = 0
    for i in range(16):
        y = (i + 0.5) / 16
        pixels = []
        for j in rows(outer, y, travel):
            closed = pixel(outer, 0.5, j - y, travel)[1]
            if b > a:
                first = pixel(upper, 0.5, j - y, travel)[1]
                second = pixel(lower, 0.5, j - y, travel)[1]
                opened = first + second - FLOOR
            else:
                opened = closed  # The strips now touch or overlap.
            pixels.append((FLOOR, closed, opened))
        near(fsum(p[2] - p[1] for p in pixels), max(0, b - a) * (FLOOR - INK))
        weak_count += signals(pixels).gap < 16
    return max(0, b - a), weak_count


def lane_rows():
    for depth in DEPTHS:
        for view in VIEWS:
            original, plain = lane(view, depth, "Original")
            across, symmetric = lane(view, depth, "Across")
            outward, outside = lane(view, depth, "Outward")
            near(original, outward)
            yield row(
                depth,
                view,
                f"{original:.3f}",
                f"{across:.3f}",
                plain,
                symmetric,
                outside,
            )


def independent_pixel(view, depth, light, x, row, travel):
    """Trace a deterministic lattice back to the floor, without clipping edges.

    Count the horizontal samples inside the opening by binary search. Each
    horizontal sample shares its depth with the others in its row.
    """
    nx, ny, nt = 521, 251, 257
    distances = sorted(abs((i + 0.5) / nx - x) for i in range(nx))

    def z_at(s):
        if view == "Map":
            return depth + s * depth / F
        return F * H / (F * H / depth + s)

    if view == "Map":
        width = WIDTH * F / depth
    else:
        width = F * H * WIDTH / (depth**2 - (WIDTH / 2) ** 2)
    bare = closed = opened = 0.0
    for i in range(ny):
        for j in range(nt):
            s = row + (i + 0.5) / ny - travel * ((j + 0.5) / nt - 0.5)
            z = z_at(s)
            hot_z = z_at(s - width) if light == "Beside" else z
            back = SHINE if abs(hot_z - depth) <= WIDTH / 2 else FLOOR
            bare += back
            if abs(z - depth) <= WIDTH / 2:
                scale = F / (depth if view == "Map" else z)
                fraction = bisect_left(distances, scale * GAP / 2) / nx
                closed += INK
                opened += INK + fraction * (back - INK)
            else:
                closed += back
                opened += back
    return (bare / (ny * nt), closed / (ny * nt), opened / (ny * nt))


def controls():
    # Half a pixel of coverage in each layer. Same alphas, opposite error.
    for offset, expected in ((0.0, 0.09), (0.5, 0.49)):
        trial = Strip(0.0, 0.5, 0.0, 0.0, offset, offset + 0.5)
        _, exact, _, separate, _ = pixel(trial, 0.5, 0, 0)
        near(exact, expected)
        near(separate, 0.29)

    for view in VIEWS:
        for light in ("Under", "Beside"):
            for depth in (8, 12):
                strip = project(view, depth, "Original", light)
                for row_top in (-31 / 32, 1 / 32):
                    args = (0.125, row_top, MAIN / 32)
                    test = pixel(strip, *args)
                    check = independent_pixel(view, depth, light, *args)
                    for a, b in zip(test[:3], check):
                        near(a, b, 0.001)
    scale = F / 16
    near((GAP - ROVER) / 2, 0.0225)
    near((MIN_GAP / scale - ROVER) / 2, 0.0933333333333)


def tables():
    for test in (
        original_rows,
        style_rows,
        cutoff_rows,
        time_rows,
        overlap_rows,
        approach_rows,
        lane_rows,
    ):
        yield test.__name__, "\n".join(test())


def figure():
    """Enlarged 11 by 5 pixel crops plus one complete phase cycle."""
    parts = [
        """<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="702" viewBox="0 0 1120 702" role="img" aria-labelledby="title desc">
<title id="title">Which gate is open?</title>
<desc id="desc">Four styles at sixteen meters. Extending the caps makes open and closed images identical. In a faster pan the full shutter keeps the gap signal at ten display codes.</desc>
<rect width="1120" height="702" fill="#f6f7f0"/>
<g font-family="Arial, sans-serif" font-size="19" fill="#193744">
<text x="32" y="45" font-size="29" font-weight="bold">Which gate is open?</text>
<text x="32" y="76">Camera at 16 m. Each tile enlarges the same 11 by 5 pixels. Half-frame exposure.</text>
<text x="32" y="181" font-weight="bold">Closed</text>
<text x="32" y="294" font-weight="bold">Open</text>
<text x="32" y="366">Gap signal</text>"""
    ]
    for n, style in enumerate(STYLES):
        strip = project("Camera", 16, style)
        x = 141 + n * 242
        center = x + 110
        parts.append(
            f'<text x="{center}" y="111" text-anchor="middle" font-weight="bold">{style}</text>'
        )
        pixels = [
            [pixel(strip, 0.5 - i, j - 8.5 / 16, MAIN / 32) for i in range(-5, 6)]
            for j in range(-2, 3)
        ]
        score = signals([p for line in pixels for p in line])
        for state, y in ((1, 124), (2, 237)):
            parts.append(
                f'<g shape-rendering="crispEdges" transform="translate({x} {y})">'
            )
            parts.append('<rect width="220" height="100" fill="#6f6f6f"/>')
            near(encode(FLOOR), 111)
            for j, line in enumerate(pixels):
                for i, p in enumerate(line):
                    value = encode(p[state])
                    if value != encode(FLOOR):
                        color = f"{value:02x}" * 3
                        parts.append(
                            f'<rect x="{20 * i}" y="{20 * j}" width="20" height="20" fill="#{color}"/>'
                        )
            parts.append("</g>")
        parts.append(
            f'<text x="{center}" y="366" text-anchor="middle" font-weight="bold">{score.gap} codes</text>'
        )

    parts.append("""<path d="M32 389 H1088" stroke="#b3c4c0"/>
<text x="32" y="427" font-size="26" font-weight="bold">A faster pan with the ends held fixed</text>
<text x="32" y="455">Gap signal in display codes, with the opening centered on a pixel boundary.</text>
<path d="M141 481 H786 M141 641 H786" stroke="#adbfbe" fill="none"/>
<path d="M141 577 H786" stroke="#7e8688" stroke-dasharray="4 6"/>
<text x="118" y="487" text-anchor="end">40</text>
<text x="118" y="583" text-anchor="end">16</text>
<text x="118" y="647" text-anchor="end">0</text>
<text x="32" y="680">Frame</text>""")
    for n in range(16):
        parts.append(
            f'<text x="{141 + 43 * n}" y="680" text-anchor="middle">{n + 1}</text>'
        )
    for shutter, color, label, dash in (
        (0, "#056758", "Instant", ""),
        (0.5, "#304e93", "Half frame", ' stroke-dasharray="10 4"'),
        (1, "#a83e1f", "Full frame", ' stroke-dasharray="3 4"'),
    ):
        clip = pan("Camera", 16, "Across", FAST, shutter)[0]
        y = [641 - 4 * p.gap for p in clip]
        path = " ".join(f"{141 + 43 * i},{v}" for i, v in enumerate(y))
        parts.append(
            f'<polyline fill="none" stroke="{color}" stroke-width="4" points="{path}"{dash}/>'
        )
        parts.append(
            f'<text x="806" y="{y[-1] + 6}" fill="{color}" font-weight="bold">{label}</text>'
        )
    return "\n".join(parts) + "\n</g></svg>\n"


def main():
    parser = ArgumentParser(description=__doc__)
    views = parser.add_mutually_exclusive_group()
    views.add_argument("--tables", action="store_true", help="print recomputed rows")
    views.add_argument("--plot", action="store_true", help="print the SVG")
    args = parser.parse_args()
    if args.plot:
        print(figure(), end="")
        return
    controls()
    published = "" if args.tables else (HERE / "README.md").read_text(encoding="utf-8")
    for name, body in tables():
        if args.tables:
            print(name, body, sep="\n")
        elif published.count(body) != 1:
            raise SystemExit(f"Changed rows in {name}\n{body}")
    if not args.tables and figure() != (HERE / "gates.svg").read_text(encoding="utf-8"):
        raise SystemExit("The gate diagram has changed")
    print("Moving edges checked")


if __name__ == "__main__":
    main()
