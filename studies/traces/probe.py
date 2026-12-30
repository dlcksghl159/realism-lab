"""A two-state picking experiment. Original geometry. Python 3.10+, offline."""

from typing import NamedTuple


WIDTH, HEIGHT = 160, 100
VIEWS = ("map", "board")
METHODS = ("display", "rectangle", "start", "current")
CENTERS = tuple((x, y) for y in range(1 - HEIGHT, HEIGHT, 2)
                for x in range(1 - WIDTH, WIDTH, 2))


class Scene(NamedTuple):
    idle: str
    hot: str
    at_load: str
    physical: str


BASE = {
    "tint": Scene("full", "full", "full", "full"),
    "paint": Scene("full", "bars", "full", "full"),
}
CHALLENGE = {
    "slats": Scene("bars", "bars", "bars", "bars"),
    "glow": Scene("bars", "full", "bars", "bars"),
    "open": Scene("bars", "bars", "full", "bars"),
}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


# Forward reference. Coordinates (x, y) in half pixels from the viewport center.
# Project vertices without rounding. u2 is twice the local horizontal coordinate.
def vertex(view, u2, v):
    if view == "map":
        return 12 * u2, 24 * v, 1
    require(view == "board", view)
    return 540 * u2, 648 * v, 45 + 4 * v


def footprint(view, left, bottom, right, top):
    """All center samples inside a projected quadrilateral."""
    corners = [vertex(view, u2, v) for u2, v in
               [(left, bottom), (right, bottom), (right, top), (left, top)]]
    planes = []
    for (x, y, w), (X, Y, W) in zip(corners, corners[1:] + corners[:1]):
        planes.append((y * W - w * Y, w * X - x * W, x * Y - y * X))
    hits = set()
    for p in CENTERS:
        x, y = p
        edges = [a * x + b * y + c for a, b, c in planes]
        require(0 not in edges, "sample lies exactly on an edge line")
        if min(edges) > 0:
            hits.add(p)
    return hits


def forward(view, swap):
    full = footprint(view, -8, -3, 8, 3)
    bars = footprint(view, -8, -3, -7, 3) | footprint(view, 7, -3, 8, 3)
    for v in range(-3 + int(swap), 3, 2):
        bars |= footprint(view, -7, v, 7, v + 1)
    require(bars < full, "all planks and rails must be on deck")
    return {"full": full, "bars": bars}


def inverse(view, swap):
    """Independently intersect every screen address with the deck plane."""
    full, bars = set(), set()
    for x, y in CENTERS:
        # Local (u, v) = (a, b) / d. Positive d throughout the viewport.
        a, b, d = (x, y, 24) if view == "map" else (27 * x, 45 * y, 648 - 4 * y)
        if abs(a) < 4 * d and abs(b) < 3 * d:
            full.add((x, y))
            if abs(2 * a) > 7 * d or (b // d + 3) % 2 == int(swap):
                bars.add((x, y))
    return {"full": full, "bars": bars}


def pick_masks(scene, masks):
    """Pair of sets accepting the bridge from idle and highlighted states."""
    return {
        "display": (masks[scene.idle], masks[scene.hot]),
        "rectangle": (masks["full"],) * 2,
        "start": (masks[scene.at_load],) * 2,
        "current": (masks[scene.physical],) * 2,
    }


def trace(pair, pixel, initial, ticks=4):
    state = initial
    sequence = []
    for _ in range(ticks):
        state = pixel in pair[int(state)]
        sequence.append(int(state))
    return tuple(sequence)


def classify(pair, expected, deck):
    idle, hot = pair
    require((idle | hot) <= deck, "false bridge pick off deck")
    first = idle ^ expected
    cycle = idle - hot
    split = hot - idle
    wrong = ((idle & hot) - expected) | (expected - (idle | hot))
    # Check the transition algebra by actually following both arrivals.
    for p in deck:
        cold, warm = trace(pair, p, False), trace(pair, p, True)
        if p in cycle:
            ok = cold == (1, 0, 1, 0) and warm == (0, 1, 0, 1)
        elif p in split:
            ok = cold == (0,) * 4 and warm == (1,) * 4
        else:
            ok = cold == warm == (int((p in expected) != (p in wrong)),) * 4
        require(ok, "trajectory does not match classification")
    return len(first), len(cycle), len(split), len(wrong)


def picture(scene, masks, hot):
    """Opaque deck ink and channel. All pixels including those off deck."""
    ink = masks[scene.hot if hot else scene.idle]
    color = b"\xff\xbb\x62" if hot else b"\x78\xd0\xc7"
    return b"".join(color if p in ink else b"\x17\x31\x43" for p in CENTERS)


def experiment(scenes, swap=False):
    for view in VIEWS:
        reference = forward(view, swap)
        masks = inverse(view, swap)
        require(masks == reference, "two projection methods disagree")
        deck = reference["full"]
        if "paint" in scenes and "slats" in scenes:
            a, b = scenes["paint"], scenes["slats"]
            require(picture(a, masks, True) == picture(b, masks, True),
                    "highlighted images differ")
            require(picture(a, masks, False) != picture(b, masks, False),
                    "idle pictures unexpectedly identical")
            require(reference[a.physical] != reference[b.physical],
                    "ownership must change")
        for name, scene in scenes.items():
            expected = reference[scene.physical]
            for method, pair in pick_masks(scene, masks).items():
                scores = classify(pair, expected, deck)
                yield ("reverse" if swap else "base", view, name, method,
                       len(deck), len(deck - reference["bars"]), *scores)


def table(scenes, orders):
    out = ["order\tview\tscene\tpick\tdeck\tgaps\tfirst_wrong\tcycle\tsplit\tstable_wrong"]
    for swap in orders:
        out.extend("\t".join(map(str, row)) for row in experiment(scenes, swap))
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    print(table(BASE | CHALLENGE, (False, True)), end="")
