"""Original tea tray experiment. MIT. Use --save explicitly to replace the four model tables."""

from fractions import Fraction as F
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
CUPS = ("sun", "flower", "moon")
TIMINGS = ("stage", "all", "first", "last")
PROFILES = {
    "parallel": ((6, 11, 16), (6, 11, 16)),
    "catch": ((6, 11, 16), (6, 11, F(7, 2))),
    "bar": ((11, 11, 11), (11, 11, 11)),
}
AGES = range(0, 121, 20)
METHODS = ("room", "birth", "stock")
CUTS = (0, 17, 20, 30, 40, 44)


def millimetres(n):
    """All lengths and volumes in the contact rows terminate within eight places."""
    scaled = n * 10**8
    if int(scaled) != scaled:
        raise ValueError("unrepresentable decimal")
    return f"{int(scaled) // 10**8}.{int(scaled) % 10**8:08d}".rstrip("0").rstrip(".")


def fall(age):
    return F(49, 10000) * max(0, age)**2


def edges(tray, index):
    return [row[index] for row in PROFILES[tray]]


def moments(tray, index):
    times = [int(4 * (26 - edge)) for edge in edges(tray, index)]
    return min(times), max(times)


def cue(tray, rule, index):
    first, last = moments(tray, index)
    return {"stage": 40 + 20 * index, "all": 60, "first": first, "last": last}[rule]


def overlap(tray, index, t, drop):
    """Moving, square base against both banks. Widths and depths are in mm."""
    height = max(0, min(5, drop) - max(0, drop - 14))
    return 4 * 7 * height * sum(max(0, 26 - q - min(t, 100) * F(1, 4))
                                 for q in edges(tray, index))


def cases():
    for tray in PROFILES:
        for rule in TIMINGS:
            for i, name in enumerate(CUPS):
                yield (tray, rule, name), i, cue(tray, rule, i), moments(tray, i)


def support():
    yield "tray rule cup first_ms clear_ms cue_ms intersect_ms float_ms mid_mm3 later_error_mm end_error_mm".split()
    for names, i, at, (first, clear) in cases():
        middle = F(at + clear, 2)
        volume = overlap(names[0], i, middle, fall(middle - at))
        # Once the two trajectories diverge their vertical separation increases.
        error = abs(fall(210 - clear) - fall(210 - at))
        yield (*names, first, clear, at, max(0, clear - at), max(0, at - clear),
               millimetres(volume), millimetres(fall(abs(at - clear))), millimetres(error))


def phases():
    yield "tray rule cup hz duration_ms counts_by_phase missed_phases".split()
    for names, _, at, (_, clear) in cases():
        lo, hi = sorted((at, clear))
        if lo == hi:
            continue
        for hz in (24, 30, 60):
            counts = []
            for phase in range(8):
                # Frame time is 1000 * (frame + phase / 8) / hz. Endpoints excluded.
                counts.append(sum(8 * hz * lo < 1000 * (frame * 8 + phase) < 8 * hz * hi
                                  for frame in range(hz)))
            yield (*names, hz, hi - lo, ",".join(map(str, counts)), counts.count(0))


def points(group):
    """Yield the original coordinates and the child for corresponding cell centers."""
    if group in ("fixed", "skin"):
        xs = range(-143, 0, 2) if group == "fixed" else range(1, 144, 2)
        for z in (-8, 8):
            for y in range(-15, 16, 2):
                for x in xs:
                    yield ((x, y, z, -1 if x < 0 else int(x > 72)),)
    else:
        x, a, b = (0, -1, 0) if group == "cut1" else (72, 0, 1)
        for z in range(-7, 8, 2):
            for y in range(-15, 16, 2):
                yield ((x, y, z, a), (x, y, z, b))


def scaled_position(p, s):
    """Apply the rigid transforms in integers, keeping one common denominator."""
    x, y, z, child = p
    if child == -1 or not s:
        return x, y, z, 1
    a, b, k = 6400 - s*s, 160*s, 6400 + s*s
    d = 10000 * k
    extra = (2 * child - 1) * max(0, s - 80)
    return ((20*x + 3*s + 2*extra) * (d // 20),
            (a*y - b*z) * 10000 + 49*s*s*k,
            (b*y + a*z) * 10000, d)


def phase(x, y, z, d):
    """Return unwrapped quarter-mm phase and its color before lighting."""
    q = 3 * (4*y + 2*abs(x % (48*d) - 24*d) + z) + d
    scale = 3*d
    wrapped = q % (64*scale)
    color = sum(wrapped >= start*scale for start in CUTS[1:])
    return q, scale, color


def stats(group, age, method):
    when = age if method == "room" else 80 if method == "birth" and group == "cut2" else 0
    n = shifted = different = pairs = split = shared_wrong = 0
    max_num, max_den = 0, 1
    for mates in points(group):
        colors = []
        for p in mates:
            ref, unit, target = phase(*p[:3], 1)
            q, scale, actual = phase(*scaled_position(p, when))
            diff = abs(q - ref * (scale // unit))
            if diff * max_den > max_num * scale:
                max_num, max_den = diff, scale
            n += 1
            shifted += diff != 0
            different += target != actual
            colors.append(actual)
        if len(colors) == 2:
            pairs += 1
            split += colors[0] != colors[1]
            shared_wrong += colors[0] == colors[1] != target
    return n, shifted, different, str(F(max_num, max_den)), pairs, split, shared_wrong


def grain():
    yield "age_ms surface method samples shifted wrong max_phase pairs pair_disagree pair_agree_wrong".split()
    for age in AGES:
        for group in ("fixed", "skin", "cut1", "cut2"):
            if group == "cut2" and age < 80:
                continue
            for method in METHODS:
                yield (age, group, method, *stats(group, age, method))


def core():
    yield "stock filling surface samples wrong".split()
    for actual in ("through", "veneer"):
        for filling in ("pattern", "plain"):
            for group in ("skin", "cut1", "cut2"):
                samples = misses = 0
                for pair in points(group):
                    for p in pair:
                        material = phase(*p[:3], 1)[2]
                        truth = material if group == "skin" or actual == "through" else 6
                        seen = material if group == "skin" or filling == "pattern" else 6
                        samples += 1
                        misses += seen != truth
                yield actual, filling, group, samples, misses


TABLES = {"support.tsv": support, "phases.tsv": phases, "grain.tsv": grain, "core.tsv": core}


def body(generate):
    return "".join("\t".join(map(str, row)) + "\n" for row in generate())


if __name__ == "__main__":
    if sys.argv[1:] not in ([], ["--save"]):
        raise SystemExit("Use --save to update the model tables.")
    for name, generate in TABLES.items():
        table = body(generate)
        if "--save" in sys.argv:
            (ROOT / name).write_text(table, encoding="utf-8", newline="\n")
        print(name, table.count("\n") - 1, "observations")
