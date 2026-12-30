"""Small original two-sided block print. Geometry is fixed before mask sampling.

Each painted cell is part of the same binary support. Colour is only for the
figure. Cubics are flattened at 24 equal parameter intervals. Scan conversion
uses integer arithmetic at pixel centres and half-open edges.
"""

from math import comb

WIDTH, HEIGHT = 168, 96
PAINT = {
    ".": "#112936",
    "t": "#be482d",
    "o": "#f47d32",
    "a": "#ffb641",
    "y": "#ffdc76",
    "w": "#fff0b2",
}
N = 24
UNIT = N**3


def curve(start, *pieces):
    """A line, quadratic or cubic ends at the last pair in each piece."""
    p = start
    yield tuple(UNIT * x for x in p)
    for piece in pieces:
        controls = [p, *zip(piece[::2], piece[1::2])]
        n = len(controls) - 1
        scale = N ** (3 - n)
        for i in [N] if n == 1 else range(1, N + 1):
            weights = [scale * comb(n, j) * i**j * (N - i) ** (n - j) for j in range(n + 1)]
            yield tuple(sum(w * v[d] for w, v in zip(weights, controls)) for d in (0, 1))
        p = controls[-1]


def wing():
    rows = [["."] * (WIDTH // 2) for _ in range(HEIGHT)]

    def shape(ink, start, *pieces):
        pts = list(curve(start, *pieces))
        breaks = [[] for _ in rows]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
            if y1 == y2:
                continue
            if y1 > y2:
                x1, y1, x2, y2 = x2, y2, x1, y1
            for row in range(max(0, y1 // UNIT), min(HEIGHT, y2 // UNIT + 1)):
                y = row * UNIT + UNIT // 2
                if y1 <= y < y2:
                    # First column with centre on or to the right of the crossing.
                    value = (x1 - UNIT // 2) * (y2 - y1) + (x2 - x1) * (y - y1)
                    first = -((-value) // (UNIT * (y2 - y1)))
                    breaks[row].append(max(0, min(WIDTH // 2, first)))
        for row, xs in zip(rows, breaks):
            xs.sort()
            if len(xs) % 2:
                raise ArithmeticError("odd path crossings")
            for lo, hi in zip(xs[::2], xs[1::2]):
                row[lo:hi] = [ink] * (hi - lo)

    def spot(ink, cx, cy, rx, ry):
        for y in range(max(0, cy - ry), min(HEIGHT, cy + ry)):
            for x in range(max(0, cx - rx), min(WIDTH // 2, cx + rx)):
                if ((2 * x + 1 - 2 * cx) * ry) ** 2 + ((2 * y + 1 - 2 * cy) * rx) ** 2 <= (
                    2 * rx * ry
                ) ** 2:
                    rows[y][x] = ink

    # Hindwing, scallops and trailing point.
    shape(
        "t",
        (3, 43),
        (35, 27, 65, 31, 65, 49),
        (67, 56, 57, 62),
        (59, 70, 47, 71),
        (46, 82, 55, 88, 57, 93),
        (42, 91, 41, 76, 35, 74),
        (24, 80, 21, 70),
        (13, 72, 11, 61),
        (4, 58, 3, 49),
    )
    shape(
        "o",
        (4, 41),
        (32, 32, 61, 34, 63, 49),
        (64, 56, 54, 60),
        (56, 68, 45, 68),
        (43, 80, 51, 87),
        (43, 84, 40, 69, 35, 70),
        (25, 76, 22, 65),
        (15, 69, 13, 59),
        (7, 56, 4, 49),
    )
    shape(
        "y",
        (7, 44),
        (21, 51, 46, 44, 60, 45),
        (57, 52, 54, 54),
        (40, 63, 33, 64, 17, 58),
        (8, 53, 7, 46),
    )
    shape("a", (9, 46), (22, 52, 44, 45, 56, 45), (52, 49, 52, 51), (44, 55, 34, 59, 20, 56))
    shape("t", (9, 48), (23, 52, 36, 53, 51, 49), (33, 57, 18, 53, 9, 48))
    spot("t", 36, 59, 10, 9)
    spot(".", 36, 59, 7, 6)
    spot("a", 38, 60, 4, 3)
    spot("w", 33, 57, 2, 2)
    for x, y in [(53, 54), (48, 64), (29, 69), (19, 63)]:
        spot("w", x, y, 2, 2)

    # Forewing with a pale band and a ring.
    shape(
        "t",
        (2, 42),
        (12, 21, 31, 10, 50, 8),
        (62, 6, 69, 6, 79, 2),
        (85, 4, 81, 16),
        (76, 35, 63, 44, 46, 48),
        (30, 51, 16, 48, 3, 46),
    )
    shape(
        "a",
        (3, 41),
        (18, 18, 33, 14, 53, 10),
        (69, 8, 79, 5),
        (82, 8, 78, 17),
        (72, 35, 59, 42, 45, 45),
        (31, 48, 16, 46, 3, 44),
    )
    shape(
        "o",
        (18, 44),
        (28, 32, 48, 17, 67, 8),
        (80, 5),
        (79, 26, 65, 40, 46, 44),
        (27, 48, 18, 44),
    )
    shape("t", (48, 42), (61, 33, 70, 22, 75, 8), (80, 6), (76, 26, 67, 39, 48, 42))
    shape(
        "y", (11, 44), (27, 25, 46, 12, 65, 9), (55, 13, 44, 22, 37, 31), (31, 38, 26, 43, 24, 46)
    )
    shape("w", (8, 39), (18, 21, 33, 14, 52, 10), (33, 16, 21, 29, 15, 41))
    shape("t", (5, 42), (15, 38, 27, 26, 34, 22), (19, 40, 16, 44, 7, 45))
    shape("t", (22, 45), (33, 40, 45, 35, 51, 36), (46, 40, 37, 44, 22, 45))
    shape("y", (34, 45), (49, 39, 56, 37, 67, 30), (63, 36, 49, 44, 34, 45))
    spot("t", 54, 24, 12, 11)
    spot("w", 54, 24, 9, 8)
    spot(".", 54, 24, 7, 6)
    spot("a", 56, 25, 4, 3)
    spot("w", 52, 22, 2, 2)
    for x, y in [(71, 13), (69, 19), (66, 25), (33, 36)]:
        spot("w", x, y, 2, 2)

    # Antennae, thorax and abdomen all meet the axis.
    shape("y", (1, 28), (4, 19, 10, 10, 20, 6), (23, 4, 23, 8), (14, 9, 7, 19, 3, 29))
    shape("a", (4, 22), (4, 13, 12, 6, 20, 4), (14, 11, 10, 15, 4, 22))
    shape("t", (0, 22), (6, 21, 6, 29), (12, 37, 8, 49), (6, 60, 5, 72, 0, 78))
    shape("a", (0, 24), (5, 22, 4, 30), (8, 37, 6, 46), (5, 60, 3, 73, 0, 76))
    shape("w", (0, 27), (4, 31, 4, 44, 0, 51))
    for x, y in [(6, 52), (5, 58), (4, 64), (3, 70)]:
        shape("t", (0, y + 1), (x, y - 1), (x, y + 1), (0, y + 3))
    return tuple("".join(row) for row in rows)


def moth():
    return tuple(row[::-1] + row for row in wing())
