"""Offline evidence and experiment checks. Python 3.10+, standard library."""

import argparse
import json
import re
import sys
from difflib import unified_diff
from fractions import Fraction
from itertools import product
from math import comb
from pathlib import Path

sys.dont_write_bytecode = True
import atlas as a  # noqa: E402

HERE = Path(__file__).resolve().parent
N = a.WIDTH * a.HEIGHT
TOTAL = N * len(a.TEST)


def require(test, reason):
    if not test:
        raise ValueError(reason)


def audit():
    """Recreate the sample from IDs and screen the original 1,000 notes."""
    ranks = (HERE / "ranked.md").read_text("utf-8")
    record = (HERE / "reading.md").read_text("utf-8")
    ids = re.search(r"```text\n(.+?)\n```", ranks, re.S).group(1)
    expected = []
    all_talks = eligible = 0
    for line in ids.splitlines():
        year, total, *suffixes = line.split()
        require(suffixes == sorted(set(suffixes)), f"ID order in {year}")
        all_talks += int(total)
        eligible += len(suffixes)
        for code in suffixes[::4]:
            expected.append(
                f"https://ndcreplay.nexon.com/NDC{year}/sessions/NDC{year}_{code}.html"
            )
    links = r"\]\((https://[^)]+)\)"
    table = "\n".join(line for line in ranks.splitlines() if line.startswith("| ["))
    require(re.findall(links, table) == expected, "Check every fourth archive ID")
    require((all_talks, eligible, len(set(expected))) == (699, 113, 32), "Sample")
    urls = set(re.findall(links, ranks + record))
    rows = json.loads((HERE.parents[2] / "docs/notebook.json").read_bytes())[:1000]
    require(len({n["id"] for n in rows}) == 1000, "Notebook window")
    require(sum(n["lang"] == "ko" for n in rows) == 117, "Language count")
    require([n["id"] for n in rows if n["href"] in urls] == ["p648"], "URL join")
    require(len(urls) == 47, "Distinct source URLs")
    ndc = {n["id"] for n in rows if n["source"] == "NDC Replay"}
    require(ndc == {"p479", "p845"}, "NDC source labels")

    def find(pattern):
        regex = re.compile(r"\b(?:" + pattern + r")\b", re.I)
        return {
            n["id"]
            for n in rows
            if regex.search(" ".join(n.get(k, "") for k in ("tag", "en", "keywords")))
        }

    face = find("face|facial|cheek|nose|eyebrows?")
    shadow = find(r"shadow\w*")
    other = find(r"toon|cel[- ]?shad\w*|anime|toon[- ]?shad\w*|SDF")
    union = face | shadow | other
    require((len(face), len(shadow), len(union)) == (21, 38, 59), "Term screen")
    require(face & shadow == {"n130"} and other == {"p557"}, "Screen overlap")
    return [n for n in rows if n["id"] in union]


def verify_math():
    """Small, independent checks, including the best possible threshold."""
    require(len(a.TEST) == 510 and len(set(a.TEST)) == 510, "Direction count")
    for count in a.KEYS:
        require(set(a.TEST).isdisjoint(a.angles(count)), "Leaked key direction")
    for width in range(1, 9):
        for word in range(1 << width):
            costs = [
                (word ^ (((1 << width) - 1) >> k << k)).bit_count()
                for k in range(width + 1)
            ]
            require(a.best_one_way(word, width) == min(costs), "Cut optimum")
    for group in product(range(4), repeat=4):
        unary = a.coverage(group)
        for i in range(2):
            count = sum((w >> i) & 1 for w in group)
            require(
                [(m >> i) & 1 for m in unary] == [int(count > j) for j in range(4)],
                "Area",
            )
    require(sum(comb(11, j) for j in range(4)) == len(set(a.ELEVEN)) == 232, "Eleven")
    require(len(set(a.SPLIT)) == comb(9, 2) + comb(9, 3) == 120, "Split")
    for method in a.METHODS:
        test = a.predictions(method, 0)
        require(len(set(test)) == len(test) <= 256, "Indistinct histories")
        for n in a.KEYS:
            train = a.predictions(method, n)
            codes = a.candidates(method, n)
            require({train[i] for i in codes} == set(train), "Unavailable key fit")
            require(all(not w & 1 for w in train), "Front light must be clear")
            for w in set(train):
                require(train[a.fit(method, n, w)] == w, "Representable key sequence")
    for method, bins in (("Eight", 8), ("Eleven", 11)):
        t = a.END // bins
        require([a.read(method, b, t) for b in (0, 1, 2)] == [0, 1, 0], "Label average")
    try:
        a.crossings(5, 0b01010)
    except ValueError:
        pass
    else:
        raise ValueError("A fourth change must trigger an explicit failure")

    # Evaluate the drawings a second way, in exact pixel and turn fractions.
    for x, y in ((0, 0), (8, 10), (10, 15), (25, 17), (31, 21), (47, 31)):
        X, Y = Fraction(2 * x + 1, 2), Fraction(2 * y + 1 - a.HEIGHT, 2)
        words = a.drawings(x, y, a.TEST)
        for i, t in enumerate(a.TEST):
            u = Fraction(t, a.END)
            broad = 67 * u >= 60 - X + Y**2 / 64
            dx = X + 5 - 58 * u
            mark = (dx / 4) ** 2 + (Y / 6) ** 2 <= 1
            thin = dx**2 + (Y / 6) ** 2 <= 1
            second = ((dx + 15) / 4) ** 2 + (Y / 6) ** 2 <= 1
            expected = [
                broad,
                mark,
                broad or mark,
                broad or thin,
                broad or mark or second,
            ]
            require([(w >> i) & 1 for w in words] == expected, "Drawings")


def sheets(ticks):
    return tuple(
        zip(*(a.drawings(x, y, ticks) for y in range(a.HEIGHT) for x in range(a.WIDTH)))
    )


def percent(count, total):
    return f"{100 * count / total:.3f}%" if total else "—"


def minify(truth, codes, decoded):
    """Averages of decoded coverage and a counterexample averaging codes."""
    first = last = wrong = solid = 0
    for y in range(0, a.HEIGHT, 2):
        for x in range(0, a.WIDTH, 2):
            i = y * a.WIDTH + x
            group = (i, i + 1, i + a.WIDTH, i + a.WIDTH + 1)
            reference = a.coverage([truth[j] for j in group])
            values = [codes[j] for j in group]
            separate = a.coverage([decoded[code] for code in values])
            coarse = decoded[(sum(values) + 2) // 4]
            first += a.area_distance(reference, separate)
            last += a.area_distance(reference, [coarse] * 4)
            wrong += ((~separate[0] & coarse) | (separate[3] & ~coarse)).bit_count()
            solid += len(a.TEST) - (separate[0] ^ separate[3]).bit_count()
    return f"{percent(first, TOTAL)} | {percent(last, TOTAL)} | {wrong} / {solid}"


def compare(truth, base, guesses):
    errors = misses = kept = extra = 0
    for w, b, guess in zip(truth, base, guesses, strict=True):
        errors += (w ^ guess).bit_count()
        misses += (w & ~b & ~guess).bit_count()
        if a.returns_to_light(guess):
            if a.returns_to_light(w):
                kept += 1
            else:
                extra += 1
    return errors, misses, kept, extra


def report():
    test = sheets(a.TEST)
    bases = [(0,) * N if i == 1 else test[0] for i in range(len(a.CASES))]
    limits, results, reduced, larger = [], [], [], []
    for i, truth in enumerate(test):
        feature = sum((w & ~b).bit_count() for w, b in zip(truth, bases[i]))
        returning = sum(map(a.returns_to_light, truth))
        over = sum(
            ((w ^ (w >> 1)) & ((1 << (len(a.TEST) - 1)) - 1)).bit_count() > 3
            for w in truth
        )
        floor = sum(a.best_one_way(w, len(a.TEST)) for w in truth)
        limits.append((feature, returning, over, floor))

    for keys in a.KEYS:
        train = sheets(a.angles(keys))
        for i, truth in enumerate(test):
            features, returning, _, floor = limits[i]
            if a.CASES[i] in {"combined", "thin"}:
                packed = [a.crossings(keys, w) for w in train[i]]
                require(
                    [a.combine(c, keys) for c in packed] == list(train[i]), "Three cuts"
                )
                errors, misses, kept, extra = compare(
                    truth, bases[i], map(a.combine, packed)
                )
                larger.append(
                    f"| {keys} | {a.CASES[i]} | {errors} | {percent(errors, TOTAL)}"
                    f" | {percent(misses, features)} | {kept} / {returning} | {extra} |"
                )
            for method in a.METHODS:
                codes = [a.fit(method, keys, w) for w in train[i]]
                fitted = a.predictions(method, keys)
                decoded = a.predictions(method, 0)
                key_errors = sum(
                    (fitted[c] ^ w).bit_count() for c, w in zip(codes, train[i])
                )
                errors, misses, kept, extra = compare(
                    truth, bases[i], (decoded[c] for c in codes)
                )
                if method == "Threshold":
                    require(errors >= floor and kept + extra == 0, "One-way bound")
                if i == 2 and keys == 256:
                    reduced.append(f"| {method} | {minify(truth, codes, decoded)} |")
                results.append(
                    f"| {keys} | {a.CASES[i]} | {method} | {percent(key_errors, N * keys)}"
                    f" | {errors} | {percent(errors, TOTAL)} | {percent(misses, features)}"
                    f" | {kept} / {returning} | {extra} |"
                )

    return "\n".join(
        [
            "# Recomputed measurements",
            "",
            f"Each drawing has {N:,} texels and {len(a.TEST)} held-out directions, giving {TOTAL:,} binary decisions.",
            "A feature sample is dark where the broad shape included in the drawing would leave the texel lit.",
            "For the pass alone the entire mark is the feature.",
            "A return is any change from dark to light along the test sweep.",
            "The floor gives the fewest possible wrong test samples for a single advancing threshold given all the answers.",
            "",
            "| Drawing | Feature samples | Texels with a return | More than three switches | Threshold floor | Floor rate |",
            "| --- | ---: | ---: | ---: | ---: | ---: |",
            *[
                f"| {name} | {f} | {r} | {o} | {b} | {percent(b, TOTAL)} |"
                for name, (f, r, o, b) in zip(a.CASES, limits)
            ],
            "",
            "## Fits and held-out tests",
            "",
            "Key error uses the fit directions. All other columns use the held-out set.",
            "Feature miss divides missed shadow samples by the feature count above.",
            "A dash marks an empty feature. Kept counts texels where a return exists in both histories, even if mistimed.",
            "Extra counts texels that gained a return where the drawing had none.",
            "",
            "| Keys | Drawing | Encoding | Key error | Wrong samples | Test error | Feature miss | Kept | Extra |",
            "| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
            *results,
            "",
            "## Three threshold bytes",
            "",
            "All six fits reproduce their key directions exactly. These controls spend three times the per-texel payload.",
            "",
            "| Keys | Drawing | Wrong samples | Test error | Feature miss | Kept | Extra |",
            "| ---: | --- | ---: | ---: | ---: | ---: | ---: |",
            *larger,
            "",
            "## Two by two reduction",
            "",
            "Mean absolute coverage error against the original combined drawing, fitted on 256 keys.",
            "Each method uses 384 blocks at 510 directions. The last column counts flips caused by averaging codes",
            "when all four individually decoded states already agree, out of all such unanimous groups.",
            "",
            "| Encoding | Decode first | Average bytes first | Unanimous flips |",
            "| --- | ---: | ---: | ---: |",
            *reduced,
            "",
        ]
    )


def chart():
    """A diagram with exactly four held-out samples of the combined drawing."""
    ticks = [a.END * j // 20 for j in (3, 5, 7, 15)]
    columns = [a.TEST.index(t) for t in ticks]
    source = sheets(a.TEST)[2]
    keys = sheets(a.angles(256))[2]
    layers = [("Drawing", source)]
    for method in ("Threshold", "Split"):
        lookup = a.predictions(method, 0)
        layers.append((method, [lookup[a.fit(method, 256, w)] for w in keys]))
    layers.append(("Three bytes", [a.combine(a.crossings(256, w)) for w in keys]))
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="970" height="640" viewBox="0 0 970 640" role="img">',
        "<title>Combined shadow at four light angles</title>",
        "<desc>At 22.5 degrees the dot enters shadow in the drawing. The single threshold misses it. Split keeps it too long. A three-byte fit follows the drawing closely.</desc>",
        '<rect width="970" height="640" fill="#172d3b"/>',
        '<g fill="#f7eedf" font-family="Arial, sans-serif" font-size="19">',
    ]
    for col, idx in enumerate(columns):
        x = 156 + 202 * col
        angle = 90 * a.TEST[idx] / a.END
        svg.append(
            f'<text x="{x + 96}" y="32" text-anchor="middle">{angle:.1f}°</text>'
        )
        for row, (name, words) in enumerate(layers):
            y = 48 + 139 * row
            if not col:
                svg.append(
                    f'<text x="18" y="{y + 70}" font-weight="bold">{name}</text>'
                )
            path = []
            for j in range(a.HEIGHT):
                start = None
                for i in range(a.WIDTH + 1):
                    dark = i < a.WIDTH and (words[j * a.WIDTH + i] >> idx) & 1
                    if dark and start is None:
                        start = i
                    if not dark and start is not None:
                        path.append(f"M{start} {j}H{i}v1H{start}Z")
                        start = None
            svg.extend(
                [
                    f'<g transform="translate({x} {y}) scale(4)">',
                    '<rect width="48" height="32" fill="#ffdda6"/>',
                    f'<path d="{"".join(path)}" fill="#573e5d" shape-rendering="crispEdges"/>',
                    '<circle cx="10.5" cy="15.5" r="1.7" fill="none" stroke="#172d3b" stroke-width="0.9"/>',
                    '<circle cx="10.5" cy="15.5" r="1.7" fill="none" stroke="white" stroke-width="0.45"/>',
                    "</g>",
                ]
            )
    svg.extend(
        [
            '<text x="18" y="624" font-size="17">The ring marks texel (10, 15). Follow its centre as the light turns.</text>',
            "</g>",
            "</svg>",
        ]
    )
    return "\n".join(svg) + "\n"


def trace(x, y):
    require(0 <= x < a.WIDTH and 0 <= y < a.HEIGHT, "Texel outside fixture")
    ticks = a.angles(45)
    for n in a.KEYS:
        print(f"{n} fit directions, combined drawing at ({x}, {y})")
        labels = a.drawings(x, y, a.angles(n))[2]
        truth = a.drawings(x, y, ticks)[2]
        print(
            "Drawing        "
            + "".join("#" if truth >> j & 1 else "." for j in range(len(ticks)))
        )
        for method in a.METHODS:
            code = a.fit(method, n, labels)
            picture = "".join("#" if a.read(method, code, t) else "." for t in ticks)
            print(f"{method:10} {code:3} {picture}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--report", action="store_true", help="print a fresh results table"
    )
    mode.add_argument(
        "--notes", action="store_true", help="list the screened notebook IDs"
    )
    mode.add_argument("--trace", nargs=2, type=int, metavar=("X", "Y"))
    mode.add_argument("--chart", action="store_true", help="print the shadow diagram")
    args = parser.parse_args()
    if args.chart:
        print(chart(), end="")
        return
    if args.trace:
        trace(*args.trace)
        return
    notes = audit()
    if args.notes:
        for n in notes:
            print(n["id"], n["tag"])
        return
    verify_math()
    actual = report()
    if args.report:
        print(actual, end="")
        return
    expected = (HERE / "results.md").read_text("utf-8")
    if actual != expected:
        diff = unified_diff(
            expected.splitlines(True), actual.splitlines(True), "saved", "new"
        )
        raise SystemExit("".join(diff))
    require(chart() == (HERE / "sweep.svg").read_text("utf-8"), "Diagram differs")
    print(
        "OK: 32 ranked readings, 59 candidate notes, 60 byte fits, 6 larger fits, 4 reduction tests"
    )


if __name__ == "__main__":
    main()
