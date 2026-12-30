"""Isometric visibility and whole-sprite order. One world tile is 128 integer units."""
from collections import namedtuple
from itertools import product
from courier import INK, SHOE

# s uphill, v across, z up. Each row stores the minimum and maximum on each axis.
DECK = (384, 704, -128, 128, 0, 192)
RAIL = [(384, 704, 112, 128, 352, 368),
        (384, 400, 112, 128, 192, 352),
        (688, 704, 112, 128, 192, 352)]
CURB = (384, 704, -128, -112, 192, 224)
POSES = [(s, v) for v in (-64, 0, 64) for s in range(416, 673, 16)]
PICTURE = (576, 0)
Pose = namedtuple('Pose', 's v cut shoes behind lost front props split')


def project(s, v, z):
    """Pixel displacement from the map origin. Screen Y increases down."""
    return (s + v) / 4, (v - s - 2 * z) / 8


def ray(s, v, z, box):
    """Farthest parameter along the line toward the viewer, or None for no overlap."""
    a, b, c, d, low, high = box
    enter = max(s - b, c - v, low - z)
    leave = min(s - a, d - v, high - z)
    return leave if enter <= leave else None


def sight(s, v, x, y, boxes):
    # Lift the sprite sample center to a vertical billboard through the foot.
    p = (s + 2 * x - 23, v + 2 * x - 23, 192 + 2 * (79 - 2 * y))
    return not any((ray(*p, box) or 0) > 0 for box in boxes)


def area(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def hull(box):
    # A second construction. Project the eight corners, then fill their 2D convex hull.
    corners = sorted(project(*p) for p in product(box[:2], box[2:4], box[4:]))

    def half(points):
        chain = []
        for point in points:
            while len(chain) > 1 and area(chain[-2], chain[-1], point) <= 0:
                chain.pop()
            chain.append(point)
        return chain[:-1]

    poly = half(corners) + half(reversed(corners))
    return list(zip(poly, poly[1:] + poly[:1]))


def covers(edges, point):
    return all(area(a, b, point) >= 0 for a, b in edges)


def mismatch(counter, paint, show, shoe):
    counter[0] += show and not paint
    counter[1] += paint and not show
    counter[2] += show and not paint and shoe


def frame(s, v, rear):
    boxes = [DECK, *RAIL] + ([CURB] if rear else [])
    deck, *rail = [hull(box) for box in [DECK, *RAIL]]
    curb = hull(CURB) if rear else []
    first, last, props, split = ([0, 0, 0] for _ in range(4))
    shoes = 0
    px, py = project(s, v, 192)
    for x, y, _ in INK:
        show = sight(s, v, x, y, boxes)
        shoe = y >= SHOE
        shoes += show and shoe
        point = (px + x - 11.5, py + y - 39.5)
        bars = any(covers(region, point) for region in rail)
        prop = bars or (rear and covers(curb, point))
        mismatch(first, not (prop or covers(deck, point)), show, shoe)
        mismatch(last, True, show, shoe)
        mismatch(props, not prop, show, shoe)
        mismatch(split, not bars, show, shoe)
    assert first[1] == last[0] == 0
    # Foot Y + offset must reach center Y to paint after the whole landing.
    return Pose(s, v, (s - v - 544) // 8, shoes, first[0], first[2], last[1], props, split)


def measure(rear):
    return [frame(s, v, rear) for s, v in POSES]


def errors(p, rule):
    """Wrongly hidden pixels, wrongly shown pixels, and the shoe subset of hidden."""
    behind = (p.behind, 0, p.lost)
    front = (0, p.front, 0)
    if isinstance(rule, int):
        return front if rule >= p.cut else behind
    if rule == 'last':
        return front
    if rule == 'free':
        return front if p.front <= p.behind else behind
    if rule == 'props':
        return p.props
    if rule == 'split':
        return p.split
    raise ValueError(rule)


def score(frames, rule):
    results = [errors(p, rule) for p in frames]
    hidden, shown, lost = map(sum, zip(*results))
    bad = sum(h + r > 0 for h, r, _ in results)
    return bad, hidden, shown, lost, hidden + shown


def fit(frames):
    """Enumerate each distinct decision of an offset, including all actor-first."""
    cuts = {p.cut for p in frames}
    return min(cuts | {min(cuts) - 1, 0},
               key=lambda b: (score(frames, b)[-1], abs(b), b))
