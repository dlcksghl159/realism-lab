"""Read-only numerical replay. Run with Python 3.10+ and the standard library."""

import sys
from collections import Counter
from fractions import Fraction
from hashlib import sha256
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

sys.dont_write_bytecode = True

from address import DISTANCES, followup  # noqa: E402
from figures import plates  # noqa: E402
from geometry import FRAME, TILTS, Card, cards, sprite  # noqa: E402
from masks import Patch  # noqa: E402
from motif import HEIGHT, WIDTH, moth  # noqa: E402
from study import experiment, tsv  # noqa: E402

HERE = Path(__file__).resolve().parent
SIZES = dict(
    pairs=3, phases=432, crops=18, observations=1044, results=51, address=35, poses=87, origins=24
)
TEXTURE = "2ae2170cb9c6854bae8e82bf0e7e2b49947c4396f005349f7a623d7b838703b2"


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def compare_file(file, text):
    saved = (HERE / file).read_text(encoding="utf-8")
    if text != saved:
        first = next(
            (i for i, (a, b) in enumerate(zip(text, saved)) if a != b), min(len(text), len(saved))
        )
        raise RuntimeError(f"{file} differs at line {text.count(chr(10), 0, first) + 1}")


def bins(row):
    return tuple(row[f"n{i:03b}"] for i in range(8))


def vote_checks(data):
    # Independently form the three centred products, including all signs.
    for row in data["observations"]:
        p = Patch(bins(row))
        require(sum(p.owners) == p.total == row["n"] > 0, row)
        sums = [0, 0, 0]
        for state, n in enumerate(p.counts):
            f, m, r = (1 if state & k else -1 for k in (4, 2, 1))
            terms = (-f - m + r, f * m - f * r - m * r, f * m * r)
            for j, t in enumerate(terms):
                sums[j] += n * t
        require(tuple(sums) == p.moments and sum(sums) == 8 * p.counts[1] - p.total, row)
    x = [0, 0, 1, 1] * 4
    y = [0] * 8 + [1] * 8
    r = [int(a != b) for a, b in zip(x, y)]
    p = Patch.from_layers(x, y, r)
    require(p.solos == (8, 8, 8) and p.pairs == (4, 4, 4) and p.owners == (8, 4, 0, 4), p)
    for invalid in (([], [], []), ([1], [0], []), ([255], [1], [0])):
        try:
            Patch.from_layers(*invalid)
        except ValueError:
            continue
        raise RuntimeError("accepted invalid votes")
    require(
        [(r["second"], r["backing"]) for r in data["pairs"]] == [(0, 72), (36, 36), (72, 0)],
        "two layers",
    )


def regular_checks(data):
    # The 2-texel checker has a closed form on the complete patch.
    # Even parity gains exactly what odd parity loses, or vice versa.
    axis = (1, 0, -1, 0)
    for row in data["phases"]:
        corr = axis[row["u"] % 4] * axis[row["v"] % 4] if row["p"] == 2 else 0
        required = tuple(18 * (1 + (-1) ** i.bit_count() * corr) for i in range(8))
        require(bins(row) == required, row)
    for row in data["crops"]:
        # Independent separable calculation. Visit only front/middle openings.
        n = row["side"]
        origins = range(1 if row["origins"] == "aligned" else 12)
        axis_sums = Counter(
            sum((-1) ** ((x + u) // row["p"]) for x in range(o, o + n) if (x % 4) < 2)
            for o in origins
            for u in range(12)
        )
        distribution = Counter()
        for (a, ca), (b, cb) in product(axis_sums.items(), repeat=2):
            visible = (n * n // 4 - a * b) // 2
            distribution[visible] += ca * cb
        total = distribution.total()
        expected = n * n // 8
        missed = sum(abs(count - expected) * freq for count, freq in distribution.items())
        require(row["mae_pp"] == Fraction(100 * missed, total * n * n), row)
        require(
            row["peak_pp"] == Fraction(100 * max(abs(k - expected) for k in distribution), n * n),
            row,
        )
        require(row["rear_pct"] == Fraction(25, 2) and row["crops"] == total, row)
        require(
            row["rear_missing"] == distribution[0]
            and row["back_missing"] == distribution[n * n // 4],
            row,
        )
    lookup = {(r["p"], r["side"], r["origins"]): r["mae_pp"] for r in data["crops"]}
    require(lookup[2, 4, "all"] == lookup[3, 4, "all"] == Fraction(25, 8), "arbitrary origins")
    require(
        lookup[2, 4, "aligned"] < lookup[3, 4, "aligned"] == Fraction(50, 9), "aligned reversal"
    )
    require(lookup[2, 12, "aligned"] > lookup[3, 12, "aligned"] == 0, "global reversal")


def geometry_checks(art):
    require(len(art) == HEIGHT and all(len(row) == WIDTH for row in art), "art extent")
    require(sha256("".join(art).encode("ascii")).hexdigest() == TEXTURE, "art fingerprint")
    # Compare all addresses, including holes in the wings, in the paired views.
    for i in range(12):
        require(set(sprite(art, i, 0)) == set(Card(240, 0, 2 * i).samples(art)), i)
    bundle = [camera for _, poses in cards() for camera in poses]
    bundle.extend(Card(z, s, 7) for s, z in product(TILTS, DISTANCES))
    require(len(set(bundle)) == 351, "challenge reused a pose")
    for camera in bundle:
        for u, v in camera.corners():
            require(0 < u < FRAME[0] and 0 < v < FRAME[1], camera)
        # The production sampler is integer arithmetic. Compare 63 addresses
        # per pose against an independent exact rational ray intersection.
        support = {(x, y): (i, j) for x, y, i, j in camera.samples(art)}
        for x, y in product(range(48, 193, 18), range(38, 123, 14)):
            i, j = camera.address(x, y)
            valid = 0 <= i < WIDTH and 0 <= j < HEIGHT and art[j][i] != "."
            require(support.get((x, y)) == ((i, j) if valid else None), (camera, x, y))


def motion_checks(data):
    traces = {}
    for r in data["observations"]:
        traces.setdefault((r["case"], r["p"]), []).append(bins(r))
    require([x[1] for x in traces["walk", 2]] == [0, 18, 36, 18] * 3, "walk")
    require([x[1] for x in traces["even", 2]] == [0, 36] * 6, "even")
    require([x[1] for x in traces["odd", 2]] == [18] * 12, "odd")
    for p in (1, 2, 3):
        require(traces["flat-240", p][::2] == traces["sprite-x", p], "matched view")
    for key, expected in [
        (("sprite-x", 2), (8128, 0)),
        (("sprite-x", 3), (8128, 1010)),
        (("flat-360", 2), (3594, 445)),
        (("flat-360", 3), (3594, 0)),
    ]:
        t = traces[key][0]
        require((sum(t), t[1]) == expected, key)
    errors = {(r["case"], r["p"]): r["mae_pp"] for r in data["results"]}
    require(errors["flat-240", 2] > errors["flat-240", 3], "near card")
    require(errors["flat-360", 2] < errors["flat-360", 3], "far card")
    for entry in traces["flat-480", 1]:
        require(Patch(entry).solos[-1] in (0, sum(entry)), "solo alias")
    for r in data["address"]:
        screen = r["space"] == "screen"
        if r["case"].startswith("sprite"):
            if not screen:
                require(r["changed_pct"] == 0, r)
            elif r["p"] == 1:
                require(r["changed_pct"] == 100, r)
        if screen and r["p"] == 2:
            require(r["missing"] == (0 if r["phase"] else r["frames"]), r)
    for r in data["origins"]:
        phase = r["phase"] + (r["shift"] if r["moved"] == "rear" else 0)
        expected = 18 if r["p"] == 1 else (0, 18, 36, 18)[phase % 4]
        require(r["rear"] == expected and r["rear"] + r["back"] == 36, r)


def main():
    art = moth()
    data = experiment(art)
    data.update(followup(art))
    require({k: len(v) for k, v in data.items()} == SIZES, "study coverage changed")
    for name, rows in data.items():
        compare_file(name + ".tsv", tsv(rows))
    vote_checks(data)
    regular_checks(data)
    geometry_checks(art)
    motion_checks(data)
    figures = plates(art, data)
    for file, text in figures.items():
        compare_file(file, text)
        root = ElementTree.fromstring(text)
        require(root.findtext("{*}title") and root.findtext("{*}desc"), file)
        require(not root.findall(".//{*}image") and not root.findall(".//{*}script"), file)
    print(f"Three screens OK. {len(data)} tables, {len(figures)} plates, 351 camera poses.")
    print("Rear samples at depths 240 and 360. A 0 and 445. B 1010 and 0.")


if __name__ == "__main__":
    main()
