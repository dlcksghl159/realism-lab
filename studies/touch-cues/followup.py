"""Follow-up. Allocate levels by role and inspect the last rounding operation."""

from mixture import CATEGORIES, TAPS, category, mix, subtract
from timing import require


def allocate(bed, ceiling=255, major=48, minor=16):
    """Return two fixed increments, one per type, for this background.

    The first tap leads on low, the second on high. At most one of each is
    active. The application supplies levels after any desired unit conversion.
    """
    x = ceiling - bed[0]
    y = ceiling - bed[1]
    a, b = min(x, major), min(y, major)
    low = a, min(y - b, minor, max(0, a - 1))
    high = min(x - a, minor, max(0, b - 1)), b
    return low, high


def scale(pair, divisor):
    """Reciprocal gain. Zero is reserved for the off setting."""
    if not divisor:
        return (0, 0)
    return ((pair[0] + divisor // 2) // divisor, (pair[1] + divisor // 2) // divisor)


def subset(bed, left, right):
    """No contacts, low alone, high alone, both."""
    x, y = bed
    a, b = left
    c, d = right
    return bed, (x + a, y + b), (x + c, y + d), (x + a + c, y + b + d)


def scaled(bed, divisor, first):
    """Set intensity either before allocation (first) or after composition."""
    if first:
        base = scale(bed, divisor)
        cap = scale((255, 255), divisor)[0]
        return subset(base, *allocate(base, cap, *scale(TAPS["low"], divisor)))
    return tuple(scale(pair, divisor) for pair in subset(bed, *allocate(bed)))


def dynamic(bed):
    """Change the texture only while a contact is active."""
    low, high = TAPS.values()
    return (
        bed,
        mix("room48", bed, low),
        mix("room48", bed, high),
        mix("room48", bed, low, high),
    )


def gain_rows():
    for x, y in ((251, 112), (244, 2), (239, 0), (255, 255)):
        for divisor in (1, 2, 8):
            for when in ("after", "before"):
                background, low, high, joint = scaled((x, y), divisor, when == "before")
                yield (
                    x,
                    y,
                    divisor,
                    when,
                    *background,
                    *low,
                    *high,
                    *joint,
                    *subtract(low, background),
                )


def comparisons(maps=None):
    """Score increments for both labels in isolation and in overlap."""
    for rule, divisor in (
        ("during", 1),
        ("allocate", 1),
        ("after", 2),
        ("before", 2),
        ("after", 8),
        ("before", 8),
    ):
        labels = [bytearray() for _ in range(4)]
        losses = [0] * 4
        neg = [0] * 4
        low = scale(TAPS["low"], divisor)
        high = low[::-1]
        for y in range(256):
            for x in range(256):
                bed = x, y
                if rule == "during":
                    off, low_only, high_only, both = dynamic(bed)
                elif divisor == 1:
                    off, low_only, high_only, both = subset(bed, *allocate(bed))
                else:
                    off, low_only, high_only, both = scaled(bed, divisor, rule == "before")
                for i, (target, a, b) in enumerate(
                    (
                        (low, low_only, off),
                        (high, high_only, off),
                        (low, both, high_only),
                        (high, both, low_only),
                    )
                ):
                    delta = subtract(a, b)
                    labels[i].append(category(target, delta))
                    neg[i] += delta[0] < 0 or delta[1] < 0
                    losses[i] += abs(delta[0] - target[0]) + abs(delta[1] - target[1])
        for i, tags in enumerate(labels):
            layers = "one" if i < 2 else "two"
            tap = "low" if i % 2 == 0 else "high"
            if maps is not None:
                maps[layers, tap, rule, divisor] = tags
            counts = [tags.count(j) for j in range(len(CATEGORIES))]
            yield layers, tap, rule, divisor, len(tags), *counts, neg[i], losses[i]


def phase_rows():
    """Histogram signed release error in microseconds over 2,000,000 cases.

    The 40 ms origin cancels. A zero timed value means there is no software
    deadline, so the corresponding error is excluded from all finite bins.
    """
    names = ("floor", "ceil", "absolute")
    # A negative remainder is at worst -1998 us, a late stop at most +7999.
    dense = [[0] * 10000 for _ in names]
    sparse = [[0] * 10000 for _ in names]
    for phase in range(1000):
        for remaining in range(1, 2001):
            end = phase + remaining
            stops = (remaining // 1000, (remaining + 999) // 1000, (end + 999) // 1000)
            for i, stop in enumerate(stops):
                if stop:
                    dense[i][2000 + 1000 * stop - end] += 1
                    # All finite deadlines fall before the next 8 ms slot.
                    sparse[i][2000 + 8000 - end] += 1
    for pump, bins in (("dense", dense), ("gap", sparse)):
        for name, hist in zip(names, bins, strict=True):
            errors = [k - 2000 for k, v in enumerate(hist) if v]
            no_end = 2000000 - sum(hist)
            require(no_end >= 0 and errors, "invalid clock histogram")
            yield (
                pump,
                name,
                2000000,
                no_end,
                sum(hist[:2000]),
                hist[2000],
                sum(hist[2001:]),
                min(errors),
                max(errors),
            )


HEADERS = {
    "gain": "input_low input_high divisor allocation bg_low bg_high tap_low tap_high "
    "other_low other_high joint_low joint_high delta_low delta_high",
    "roles": "layers tap rule divisor pairs " + " ".join(CATEGORIES) + " negative tap_l1",
    "clock": "service rule cases no_expiry early exact late min_us max_us",
}
