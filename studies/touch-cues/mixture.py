"""Exhaustive two-channel tests. Levels are API units, with no perceptual scaling."""

from math import gcd

LIMIT = 255
ZERO = (0, 0)
TAPS = {"low": (48, 16), "high": (16, 48)}
POLICIES = ("max", "clip", "ratio", "room48")
CATEGORIES = ("exact", "absent", "reversed", "tied", "changed")
EXAMPLES = ((8, 8), (144, 96), (251, 112), (208, 208), (255, 255))

HEADERS = {
    "mix": "layers tap rule pairs " + " ".join(CATEGORIES) + " negative tap_l1 texture_l1",
    "pairs": "layers rule bg_low bg_high control_low control_high with_low with_high "
    "delta_low delta_high class",
}


def reserve(bed, room):
    """Cap the texture peak without independently clipping its two channels."""
    peak = max(bed)
    allowed = LIMIT - room
    if peak <= allowed:
        return bed
    x, y = bed
    return (2 * x * allowed + peak) // (2 * peak), (2 * y * allowed + peak) // (2 * peak)


def mix(rule, bed, tap=ZERO, other=ZERO):
    """Treat both transients symmetrically. Preserve authored priority outside this test."""
    if rule == "max":
        return max(bed[0], tap[0], other[0]), max(bed[1], tap[1], other[1])
    x, y = tap[0] + other[0], tap[1] + other[1]
    if rule == "ratio":
        n = gcd(x, y)
        if n == 0:
            return bed
        dx, dy = x // n, y // n
        if dx:
            n = min(n, (LIMIT - bed[0]) // dx)
        if dy:
            n = min(n, (LIMIT - bed[1]) // dy)
        return bed[0] + n * dx, bed[1] + n * dy
    if rule in ("room48", "room64"):
        bed = reserve(bed, 48 if rule == "room48" else 64)
    elif rule != "clip":
        raise ValueError("unknown mixing rule")
    return min(LIMIT, bed[0] + x), min(LIMIT, bed[1] + y)


def subtract(a, b):
    return a[0] - b[0], a[1] - b[1]


def category(tap, delta):
    if delta == tap:
        return 0
    if delta == ZERO:
        return 1
    if (tap[0] - tap[1]) * (delta[0] - delta[1]) < 0:
        return 2
    return 3 if delta[0] == delta[1] else 4


def examples():
    for layers in ("one", "two"):
        other = TAPS["high"] if layers == "two" else ZERO
        tap = TAPS["low"]
        for rule in POLICIES + (("room64",) if layers == "two" else ()):
            for bed in EXAMPLES:
                control = mix(rule, bed, ZERO, other)
                test = mix(rule, bed, tap, other)
                d = subtract(test, control)
                yield layers, rule, *bed, *control, *test, *d, CATEGORIES[category(tap, d)]


def survey(layers, maps=None):
    if layers not in ("one", "two"):
        raise ValueError("unknown number of layers")
    rules = POLICIES + (("room64",) if layers == "two" else ())
    rows = []
    for name, tap in TAPS.items():
        other = tap[::-1] if layers == "two" else ZERO
        for rule in rules:
            labels = bytearray()
            negative = error = cost = 0
            for high in range(256):
                for low in range(256):
                    bed = (low, high)
                    control = mix(rule, bed, ZERO, other)
                    both = mix(rule, bed, tap, other)
                    delta = subtract(both, control)
                    labels.append(category(tap, delta))
                    negative += delta[0] < 0 or delta[1] < 0
                    error += abs(delta[0] - tap[0]) + abs(delta[1] - tap[1])
                    if rule in ("room48", "room64"):
                        alone = control if layers == "one" else mix(rule, bed)
                        cost += low - alone[0] + high - alone[1]
            if maps is not None:
                maps[layers, name, rule] = labels
            bins = [labels.count(i) for i in range(len(CATEGORIES))]
            rows.append((layers, name, rule, len(labels), *bins, negative, error, cost))
    return rows
