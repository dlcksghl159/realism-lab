"""Original binary lighting fixture and four one-byte encodings.

The bit at index j of a Python integer holds a texel's state at direction j.
These integers speed up the experiment. Only the selected code is per texel.
"""

from functools import cache
from itertools import combinations

WIDTH, HEIGHT = 48, 32
# One unit sweep. All keys and held-out directions lie on this integer grid.
END = 4 * 255 * 11
KEYS = (256, 12, 16)
TEST = tuple(range(11, END, 22))  # (4j+1)/1020 and (4j+3)/1020
CASES = ("broad", "pass", "combined", "thin", "double")
METHODS = ("Threshold", "Eight", "Eleven", "Split")


def angles(n):
    """Equally spaced keys, including both endpoints."""
    if n < 2 or END % (n - 1):
        raise ValueError("Key spacing must divide the integer grid")
    return tuple(range(0, END + 1, END // (n - 1)))


def drawings(x, y, ticks):
    """Return five angle histories at the centre of texel (x, y).

    X and Y use half-pixel units, with Y measured from the centre line.
    Multiplying the inequalities through by END keeps comparisons exact.
    """
    X, Y = 2 * x + 1, 2 * y + 1 - HEIGHT
    onset = END * (60 * 256 - 128 * X + Y * Y)
    broad = sum((t * 67 * 256 >= onset) << i for i, t in enumerate(ticks))

    def moving(radius, delay):
        if abs(Y) > 12:
            return 0
        limit = (144 - Y * Y) * (radius * END) ** 2
        start = (X + 10 + 2 * delay) * END
        return sum(
            (36 * (start - 116 * t) ** 2 <= limit) << i for i, t in enumerate(ticks)
        )

    mark = moving(4, 0)
    return broad, mark, broad | mark, broad | moving(1, 0), broad | mark | moving(4, 15)


def schedules(bins, counts):
    """Front light starts clear. Each member of changes flips the state."""
    for count in counts:
        for changes in combinations(range(1, bins + 1), count):
            yield sum((sum(j <= i for j in changes) % 2) << i for i in range(bins + 1))


# Shared tables of angle histories. Each row fits in an unsigned 16-bit value.
ELEVEN = tuple(schedules(11, range(4)))
SPLIT = tuple(schedules(9, (2, 3)))
EIGHT_ORDER = tuple(row >> 1 for row in schedules(8, range(9)))


def read(method, code, tick):
    """Decode one byte at an angle in [0, END]. One means shadow."""
    if method == "Threshold" or (method == "Split" and code < 128):
        bins = 255 if method == "Threshold" else 127
        return int(2 * bins * tick >= (2 * code + 1) * END)
    if method == "Eight":
        bins, row = 8, code << 1
    elif method == "Eleven":
        bins, row = 11, ELEVEN[code]
    elif method == "Split":
        bins, row = 9, SPLIT[code - 128]
    else:
        raise ValueError(method)
    slot = (2 * bins * tick + END) // (2 * END)
    return (row >> slot) & 1


@cache
def predictions(method, key_count):
    """Compile the decoder for the training grid or the held-out grid."""
    ticks = angles(key_count) if key_count else TEST
    size = {"Eleven": len(ELEVEN), "Split": 128 + len(SPLIT)}.get(method, 256)
    return tuple(
        sum(read(method, code, t) << i for i, t in enumerate(ticks))
        for code in range(size)
    )


def candidates(method, key_count):
    """Ties prefer fewer transitions, then earlier ordered switch positions.

    For sparse scalar fits, place a switch midway between bracketing keys.
    Every distinct classification on the key grid remains available.
    """
    if method == "Eight":
        return EIGHT_ORDER
    if method == "Eleven":
        return range(len(ELEVEN))
    bins = 255 if method == "Threshold" else 127
    gaps = min(key_count - 1, bins)
    scalar = [(2 * i + 1) * bins // (2 * gaps) for i in range(gaps)]
    extra = range(128, 128 + len(SPLIT)) if method == "Split" else ()
    return (bins, *scalar, *extra)


@cache
def fit(method, key_count, labels):
    """Minimise the number of incorrect keys. Only the training bits enter."""
    words = predictions(method, key_count)
    return min(
        candidates(method, key_count),
        key=lambda code: (labels ^ words[code]).bit_count(),
    )


def crossings(key_count, labels):
    """A larger control. Store the first three changes as three full bytes.

    Reject a fourth change. Missing transitions use the never code.
    """
    if labels & 1:
        raise ValueError("The first key must be lit")
    changes = (labels ^ (labels << 1)) & ((1 << key_count) - 1)
    if changes.bit_count() > 3:
        raise ValueError("Need more than three switches")
    codes = []
    while changes:
        i = (changes & -changes).bit_length() - 1
        codes.append((2 * i - 1) * 255 // (2 * (key_count - 1)))
        changes &= changes - 1
    return bytes(codes + [255] * (3 - len(codes)))


def combine(codes, key_count=0):
    """Enter, leave, enter. The last transition can be absent."""
    lookup = predictions("Threshold", key_count)
    i, j, k = codes
    return (lookup[i] & ~lookup[j]) | lookup[k]


def best_one_way(labels, length):
    """Fewest errors for a 0*1* history, even with all answers known.

    Start with every sample dark. Moving the cut past a lit sample fixes
    one error. Moving past a dark one adds an error.
    """
    current = best = length - labels.bit_count()
    for _ in range(length):
        current += 1 if labels & 1 else -1
        best = min(best, current)
        labels >>= 1
    return best


def returns_to_light(word):
    """True if there is a 1 followed by 0 inside the held-out grid."""
    return bool((word << 1) & ~word & ((1 << len(TEST)) - 1))


def coverage(words):
    """Unary representation of the shadow count in each 2-by-2 block."""
    a, b, c, d = words
    left, right = a | b, c | d
    both_left, both_right = a & b, c & d
    return (
        left | right,
        both_left | both_right | (left & right),
        (both_left & right) | (both_right & left),
        both_left & both_right,
    )


def area_distance(a, b):
    """Sum absolute differences in shadowed subpixel counts over angles."""
    return sum((x ^ y).bit_count() for x, y in zip(a, b))
