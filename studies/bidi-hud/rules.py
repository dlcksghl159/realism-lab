"""Post-capture explanation for this alphabet only. Never process game text here.

See UAX #9, especially W2-W7, N1-N2, I1-I2 and L2. These fixtures have no
directional controls in text, combining marks, brackets, trailing whitespace,
line breaks or mixed-script subfields. We represent each opaque isolated
child as one neutral object when examining its parent. Real applications
need the engine's full text implementation.
"""

from unicodedata import bidirectional

from archive import require

OBJECT = "\ufffc"


def runs(items, test):
    i = 0
    while i < len(items):
        if not test(items[i]):
            i += 1
            continue
        j = i + 1
        while j < len(items) and test(items[j]):
            j += 1
        yield i, j
        i = j


def order(text, base):
    """Return logical positions in physical order for one restricted run."""
    cls = [bidirectional(c) for c in text]
    require(set(cls) <= set("L R AL AN EN ES CS ON WS".split()), "Unsupported class")

    # W2 and W3. Remember the last strong type before merging AL into R.
    strong = base
    for i, t in enumerate(cls):
        if t in ("L", "R", "AL"):
            strong = t
        if t == "AL":
            cls[i] = "R"
        if t == "EN" and strong == "AL":
            cls[i] = "AN"

    # W4. No terminators occur in the fixtures.
    for i in range(1, len(cls) - 1):
        a, sep, b = cls[i - 1 : i + 2]
        if a == b == "EN" and sep in ("ES", "CS"):
            cls[i] = a
        elif a == b == "AN" and sep == "CS":
            cls[i] = a

    # W6 and W7. Remaining punctuation joins the neutral runs.
    strong = base
    for i, t in enumerate(cls):
        if t in ("L", "R"):
            strong = t
        if t == "EN" and strong == "L":
            cls[i] = "L"
        if t in ("WS", "ES", "CS"):
            cls[i] = "ON"

    # N1 and N2. Both remaining number types influence neighbors like R.
    for i, j in runs(cls, lambda v: v == "ON"):
        left = ("L" if cls[i - 1] == "L" else "R") if i else base
        right = ("L" if cls[j] == "L" else "R") if j < len(cls) else base
        cls[i:j] = [left if left == right else base] * (j - i)

    # I1, I2 and L2, relative to a local base of zero or one.
    level = {"L": 0 if base == "L" else 2, "R": 1, "EN": 2, "AN": 2}
    levels = [level[t] for t in cls]
    indices = list(range(len(text)))
    for depth in (2, 1):
        for i, j in runs(levels, lambda v: v >= depth):
            indices[i:j] = reversed(indices[i:j])
    return indices


def gate(s, method, dock):
    """Predict which part is on the left, and whether outer fields stay ordered."""
    base = "L" if s.base == "ltr" else "R"
    code = s.code(dock)
    if method in ("raw", "sender"):
        caller = s.who if method == "raw" else OBJECT
        start = caller + " · "
        rank = order(start + code + " · " + OBJECT, base)
        first = rank.index(len(start))
        last = rank.index(len(start) + len(code) - 1)
        who = rank.index(0)
        clock = rank.index(len(rank) - 1)
        outer = (
            who < min(first, last) < max(first, last) < clock
            if base == "L"
            else clock < min(first, last) < max(first, last) < who
        )
    else:
        outer = True
        if method in ("auto", "ltr"):
            direction = "L" if method == "ltr" or s.mark.isascii() else "R"
            rank = order(code, direction)
        else:
            direction = "L" if method == "sign" else base
            rank = order(OBJECT + "-" + OBJECT, direction)
        first = rank.index(0)
        last = rank.index(len(rank) - 1)
    return (dock if first < last else ("M" if dock == "N" else "N")), outer


def first_field(text, style):
    label = OBJECT + " : " + OBJECT if style == "parts" else text
    return "minute" if order(label, "L")[0] == 0 else "second"
