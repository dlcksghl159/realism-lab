"""Read-only verification. Python 3.10+ standard library, no network or engine."""

import csv
import sys
from bisect import bisect_left
from fractions import Fraction
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

sys.dont_write_bytecode = True

from edges import EASED  # noqa: E402
from figures import drawings  # noqa: E402
from fixture import BOUNDED, CUT, DEPTHS, DISCRETE, Fixture  # noqa: E402
from follow import FULL, STRIPES  # noqa: E402
from measure import tables  # noqa: E402
from oracle import boundaries, close, edge_checks, exact_weight, main_traces, need, sweep  # noqa: E402
from raster import QUARTERS, area, pixel_area, sample_grid, spans  # noqa: E402

HERE = Path(__file__).resolve().parent


def saved(name):
    return (HERE / name).read_text(encoding="utf-8")


def rows(tsv):
    return list(csv.DictReader(tsv.splitlines(), delimiter="\t"))


def compare(name, fresh):
    original = saved(name)
    if fresh != original:
        lines = zip(fresh.splitlines(), original.splitlines())
        first = next((i for i, (a, b) in enumerate(lines, 1) if a != b), "end")
        raise RuntimeError(f"{name} differs at line {first}")


def screen():
    ledger = rows(saved("screen.tsv"))
    need(
        [r["slot"] for r in ledger] == ["".join(p) for p in product("ABC", "12", "123")],
        "incomplete search ledger",
    )
    for r in ledger:
        need(r["url"].startswith("https://") and r["note"] and r["family"], r["slot"])
        need(r["test"] in {"???", *("".join(p) for p in product("YN", repeat=3))}, r)
        expected_languages = ("?",) if r["test"] == "???" else ("en", "ja")
        need(r["page_language"] in expected_languages, r)
    need(len({r["url"] for r in ledger}) == 17, "duplicate search result")
    need([r["slot"] for r in ledger if r["test"] == "???"] == ["A22", "B22"], "unresolved")
    need([r["slot"] for r in ledger if r["test"] == "YYY"] == ["A11", "A12", "A21", "A23"], "leads")

    def grade(languages, omit=None, accept=()):
        scores = {}
        for route in "ABC":
            hits = [
                r
                for r in ledger
                if r["slot"][0] == route
                and r["slot"][1] in languages
                and r["family"] != omit
                and (r["test"] == "YYY" or r["slot"] in accept)
            ]
            prompts = {r["slot"][1] for r in hits}
            projects = {r["family"] for r in hits}
            if projects:
                scores[route] = (len(prompts), len(projects))
        return scores

    for languages in ("1", "2", "12"):
        need(grade(languages) == {"A": (len(languages), 1)}, languages)
        need(not grade(languages, "godot"), "project dependence")
    broader = ("B13", "C12")
    need(len(set(grade("1", accept=broader).values())) == 1, "English tie")
    need(grade("12", accept=broader) == {"A": (2, 1), "B": (1, 1), "C": (1, 1)}, "both")
    need(grade("12", accept=("A13",)) == {"A": (2, 2)}, "commercial listing")


def direct(rule, z, phase, quarters, widths):
    """Order the exact pixel reads, then clip each chart stripe independently."""
    f = Fixture(z)
    samples = []
    for i in range(-220, 221):
        x = i + phase
        b = exact_weight(rule, x)
        chart = (x - f.flat_delta) * (1 - b) + (x + f.flat_delta) * b
        samples.append((chart, i))
    samples.sort()
    positions = [x for x, i in samples]
    for width in widths:
        hits = sample_grid(rule, f.delta, phase, quarters, width)
        for iq in quarters:
            q = Fraction(iq, 4)
            lo = bisect_left(positions, q - width / 2)
            hi = bisect_left(positions, q + width / 2)
            expected = sorted(i for _, i in samples[lo:hi])
            need(hits[iq] == expected, (rule, z, phase, width, q))


def raster_checks():
    for rule, z in product(DISCRETE, DEPTHS):
        j = Fixture(z).join(rule)
        for phase in (Fraction(0), Fraction(1, 2)):
            direct(rule, z, phase, QUARTERS, (Fraction(1),))
        for q in (-80, -24.25, -24, -1, 0, 0.25, 1.75, 23.75, 48, 80):
            pieces = spans(j, q)
            for a, b in pieces:
                inside = j.axis((a + b) / 2)
                need(a < b and q - 0.5 <= inside < q + 0.5, (j, a, b))
                for x in (a, b):
                    if rule != CUT or x != 0:
                        close(abs(j.axis(x) - q), 0.5)
            for phase in (0, 0.5):
                pixels = [pixel_area(pieces, i + phase) for i in range(-110, 111)]
                need(all(0 <= x <= 1 for x in pixels), (j, q))
                close(sum(pixels), area(pieces))
    # Off-grid phase and both sides of the 1.5 px limit.
    for rule in (*DISCRETE, EASED):
        direct(rule, 2, Fraction(3, 8), FULL, STRIPES)
    for rule in BOUNDED:
        j = Fixture(2).join(rule)
        pieces = spans(j, 0)
        close(pixel_area(pieces, -0.5), area(pieces) * 0.5)
        close(pixel_area(pieces, 0.5), area(pieces) * 0.5)
        # At width 1.5 the linear case includes only the lower edge.
        # The cubic slope is strictly below its peak on either side of zero.
        for width, total in zip(STRIPES, (0, 0, 1 if rule.kind == "linear" else 2)):
            hits = sample_grid(rule, Fixture(2).delta, Fraction(1, 2), FULL, width)
            need(len(hits[0]) == total, (rule, width))
    close(area(spans(Fixture(2).join(BOUNDED[0]), 0)), 2 / 3)
    close(area(spans(Fixture(6).join(BOUNDED[0]), 0)), 2)


def full_scan(data):
    lost = 2 * Fixture(2).delta * 4
    for row in rows(data):
        width = float(row["width_px"])
        joined = row["rule"] not in ("A", "B")
        n = lost if joined else 0
        if width in (1, 1.5):
            close(float(row["sum_width"]), (len(FULL) - n) * width)
        if width == 1:
            need(int(row["one_min"]) == int(row["one_max"]) == n, row)
            if row["rule"] == "cut":
                need(int(row["no_area"]) == int(row["pair_always"]) == 189, row)
            else:
                need(int(row["no_area"]) == int(row["one_always"]) == 0, row)
        if row["rule"] in {r.name for r in BOUNDED}:
            need(int(row["pair_union"]) == 0, row)
            need((width == 1.5) == (int(row["one_union"]) == 0), row)


def recipients(data):
    for t in (-1, 1):
        x, y = Fixture(2).endpoint_3d((0, 0), t)
        need(abs(x) < 240 and abs(y) < 270, "marker clipped")
    expected = {
        "every": (0, 4, 0),
        "first": (2, 0, 0),
        "by_side": (2, 2, 2),
        "by_player": (0, 0, 0),
    }
    for policy, totals in expected.items():
        cases = [r for r in rows(data) if r["method"] == policy]
        need(len(cases) == 6, policy)
        for r in cases:
            want, got = map(set, (r["need"], r["shown"]))
            need(len(r["shown"]) == len(got), r)
            need(len(want - got) == int(r["missing"]) and len(got - want) == int(r["extra"]), r)
        for i, field in enumerate(("missing", "extra", "right_count_wrong_owner")):
            need(sum(int(r[field]) for r in cases) == totals[i], policy)


def main():
    screen()
    boundaries()
    main_traces()
    sweep()
    edge_checks()
    raster_checks()
    data = tables()
    for name, allowed in (("linear72", 0), ("cubic72", 24), ("eased72", 30)):
        cases = [r for r in rows(data["edges.tsv"]) if r["rule"] == name]
        need(len(cases) == 12, name)
        for r in cases:
            need(int(r["both_pass"]) == int(float(r["D_px"]) <= allowed), r)
        totals = tuple(sum(int(r[k]) for r in cases) for k in ("fold_25", "zero_25", "over_25"))
        if name == "eased72":
            need(totals == (4, 1, 70), name)
        else:
            (base,) = (r for r in rows(data["sweep.tsv"]) if r["rule"] == name)
            need(totals == tuple(int(base[k]) for k in ("fold", "zero_slope", "over_budget")), name)
    full_scan(data["phase.tsv"])
    recipients(data["roles.tsv"])
    for name, fresh in data.items():
        compare(name, fresh)
    art = drawings()
    for name, fresh in art.items():
        compare(name, fresh)
        root = ElementTree.fromstring(fresh)
        need(root.findtext("{*}title") and root.findtext("{*}desc"), name)
        need(not root.findall(".//{*}script") and not root.findall(".//{*}image"), name)
    print(
        f"Shared view OK. 18 search slots, 4,200 + 300 stress cases, {len(data)} tables, "
        f"{len(art)} diagrams and independent geometry, raster and recipient checks."
    )


if __name__ == "__main__":
    main()
