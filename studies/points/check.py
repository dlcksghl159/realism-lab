"""Run the paired-lamp comparison on Python 3.10+ without writing files."""

import sys
from argparse import ArgumentParser
from dataclasses import dataclass, field
from itertools import combinations
from math import exp, fsum, sqrt
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "skills" / "realism-lab" / "scripts"))

from draw import post_figure, rack_figure  # noqa: E402
from cue_pair import compare, gain, sub  # noqa: E402
from rack import (  # noqa: E402
    CENTER,
    CLEAR,
    F,
    LAST,
    PHASES,
    RACK,
    SWITCH,
    Response,
    check,
    close,
    encode,
    integrate,
    patch,
    shot,
    verify_optimal,
)

HERE = Path(__file__).resolve().parent
CUTS = (1, 4, 8, 16, 32)
SCENES = ("Board", "Camera")
RULES = ("Span", "Image", "Keep")
LOW = ("Parent", "Point", "Above", "Reversed")


def point_mode(tile, rule):
    """One slot for the control pair, with two deliberate failure cases."""
    if rule == "Parent":
        return tile.parent
    if rule == "Point":
        return tile.proxy
    if rule == "Above":
        return tile.over
    if rule == "Reversed":
        p = tile.proxy
        return Response(p.off, p.b, p.a, p.visits)
    raise KeyError(rule)


def one_slot(tile, a, b):
    """This fallback gives priority to the first socket in a conflict."""
    return tile.proxy.draw("left" if a else "right" if b else "off")


def evidence(test):
    off = test.codes("off")
    a, b = test.codes("left"), test.codes("right")
    return (
        max(map(abs, sub(a, b))),
        (max(sub(a, off)), max(sub(b, off))),
    )


@dataclass
class Matched:
    """Follow-up on clear poses whose state is lost by the image optimum."""

    lost: int = 0
    direct: int = 0
    feasible: int = 0
    area: int = 0
    before: float = 0
    after: float = 0

    def compare(self, tiles, cuts, scores, area):
        ids = range(len(tiles))
        image = cuts["Image"]
        check(CENTER not in image, "Unexpected retained pair in follow-up")
        self.lost += 1
        increments = [p.fine.visits - p.parent.visits for p in tiles]
        limit = sum(increments[i] for i in image)
        self.direct += sum(increments[i] for i in cuts["Keep"]) <= limit
        choices = combinations([i for i in ids if i != CENTER], len(image) - 1)
        feasible = [
            fsum(scores[i] for i in ids if i != CENTER and i not in others)
            for others in choices
            if increments[CENTER] + sum(increments[i] for i in others) <= limit
        ]
        if feasible:
            self.feasible += 1
            self.area += area
            self.before += fsum(scores[i] for i in ids if i not in image)
            self.after += min(feasible)

    def row(self):
        check(self.direct <= self.feasible <= self.lost, "Invalid matching count")
        check(self.before <= self.after + 1e-12, "Matching beat optimum")
        return (
            self.lost,
            self.direct,
            self.feasible - self.direct,
            self.lost - self.feasible,
            *(
                f"{1000 * sqrt(s / self.area):.2f}" if self.area else "-"
                for s in (self.before, self.after)
            ),
        )


def transfer(ref, actual):
    """Use the same six images a developer would capture in a game."""

    def captures(mode):
        return [mode.draw(k) for k in ("off", "left", "right")]

    return compare(captures(ref), captures(actual))


@dataclass
class Trial:
    frames: int = 0
    support: int = 0
    visits: int = 0
    losses: list[int] = field(default_factory=lambda: [0] * len(CUTS))
    eligible: list[int] = field(default_factory=lambda: [0] * len(CUTS))
    errors: list[float] = field(default_factory=list)
    delays: list[int] = field(default_factory=list)
    hidden: int = 0
    leaks: int = 0
    longest: int = 0
    run: int = 0
    matched: Matched = field(default_factory=Matched)

    def measure(self, t, phase, support, visits, error, peak, hidden, candidate):
        actual, changes = candidate
        if t == 0:
            self.run = 0
        if t >= SWITCH and len(self.delays) == phase and actual:
            self.delays.append(t - SWITCH)
        if t == LAST:
            check(len(self.delays) == phase + 1, "No evidence on return")
        if not 16 <= t <= 176:
            return
        self.frames += 1
        self.support += support
        self.visits += visits
        self.errors.append(error)
        self.hidden += sum(hidden)
        self.leaks += sum(h and d > 0 for h, d in zip(hidden, changes))
        self.run = self.run + 1 if peak and not actual else 0
        self.longest = max(self.longest, self.run)
        for i, k in enumerate(CUTS):
            if peak >= k:
                self.eligible[i] += 1
                self.losses[i] += int(actual == 0)

    @property
    def rmse(self):
        return sqrt(fsum(self.errors) / self.support)

    @property
    def work(self):
        return self.visits / (2 * self.frames)

    def interval(self):
        lo, hi = min(self.delays), max(self.delays)
        return str(lo) if lo == hi else f"{lo}-{hi}"


def route(camera, masked):
    """One frame's costs are shared by both budgets and all rules."""
    results = {
        (18, "Fine"): Trial(),
        **{(n, rule): Trial() for n in (11, 15) for rule in RULES},
        **{(9, rule): Trial() for rule in LOW},
    }
    for phase in range(PHASES):
        for t in range(LAST + 1):
            scene = shot(camera, masked, phase, t)
            tiles = scene.patches
            control = tiles[CENTER]
            ref = control.fine
            fine = evidence(ref)
            cheap = scene.z >= 6
            check(cheap == (16 <= t <= 176), "Wrong switch time")
            area = sum(len(p.pixels) for p in tiles)
            hidden = tuple(fsum(d) < 1e-12 for d in (ref.a, ref.b))
            if not cheap:
                for trial in results.values():
                    trial.measure(t, phase, area, 0, 0, fine[0], hidden, fine)
                continue

            def note(key, visits, error, probe):
                results[key].measure(
                    t, phase, area, visits, error, fine[0], hidden, probe
                )

            full_visits = sum(p.fine.visits for p in tiles)
            note((18, "Fine"), full_visits, 0, fine)
            costs = scene.errors()
            merged = evidence(control.parent)
            for count in (11, 15):
                choices = scene.cuts(costs, count - len(tiles))
                if not masked and fine[0] and CENTER not in choices["Image"]:
                    results[count, "Image"].matched.compare(tiles, choices, costs, area)
                for rule, cut in choices.items():
                    check(len(cut) + len(tiles) == count, "Different slot budgets")
                    visits = sum(
                        (p.fine if i in cut else p.parent).visits
                        for i, p in enumerate(tiles)
                    )
                    score = fsum(c for i, c in enumerate(costs) if i not in cut)
                    note(
                        (count, rule), visits, score, fine if CENTER in cut else merged
                    )
            static = [i for i in range(len(tiles)) if i != CENTER]
            visit_base = sum(tiles[i].parent.visits for i in static)
            error_base = fsum(costs[i] for i in static)
            for rule in LOW:
                m = point_mode(control, rule)
                ev = merged if rule == "Parent" else evidence(m)
                note((9, rule), visit_base + m.visits, error_base + ref.error(m), ev)
            if not masked:
                check(control.proxy == control.over, "Changed a clear view")
                check(merged[0] == 0, "A common parent distinguished the two states")
            for n in (11, 15):
                loss = results[n, "Image"].errors[-1]
                for key in (n, "Keep"), (n, "Span"):
                    check(loss <= results[key].errors[-1] + 1e-12, "Cheaper cut exists")
    for r in results.values():
        check(len(r.delays) == PHASES and r.frames == PHASES * 161, "Incomplete route")
    return results


def station(z, phase=0, ratio=1):
    return patch(RACK[CENTER], 64 + phase, 36.5, F / z, CLEAR, True, ratio)


def table(rows):
    return "\n".join("| " + " | ".join(map(str, r)) + " |" for r in rows)


def calibration():
    cell = station(8)
    ref = cell.fine
    unequal = station(8, ratio=0.5)
    rows = []
    for name, test in (
        ("Fine", ref),
        ("Parent", cell.parent),
        ("Dimmer B in parent", unequal.parent),
        ("Point", cell.proxy),
        ("Reversed", point_mode(cell, "Reversed")),
    ):
        a, b, residual, q = transfer(ref, test)
        rows.append(
            (
                name,
                *(f"{x:.3f}" for x in (*a, *b)),
                test.peak(),
                f"{q:.3f}",
                f"{residual:.3f}",
            )
        )
    return table(rows)


def sweeps():
    rows = []
    for z in (8, 16):
        for ratio in (1, 0.5):
            cells = [station(z, i / 64, ratio) for i in range(64)]
            ranks = sum(transfer(c.fine, c.fine).from_a is None for c in cells)
            ties = [
                sum(getattr(c, key).peak() == 0 for c in cells)
                for key in ("fine", "parent", "proxy")
            ]
            rows.append((z, f"{ratio:.1f}", ranks, *ties))
    return table(rows)


def blend():
    cell = station(8)
    a, b = cell.fine, cell.parent
    images = []
    for j in range(9):
        t = j / 8

        def mix(live, coarse):
            return tuple(x + (y - x) * t for x, y in zip(live, coarse))

        view = Response(mix(a.off, b.off), mix(a.a, b.a), mix(a.b, b.b), 0)
        close(gain(view.difference(), a.difference()), 1 - t)
        images.append(view)
    return images


def stress_rows():
    cells = blend()
    frames = [c.codes("left") for c in cells]
    hard = max(map(abs, sub(frames[0], frames[-1])))
    worst = max(max(map(abs, sub(a, b))) for a, b in zip(frames, frames[1:]))
    return table(
        [
            ("Single cut", hard, cells[0].peak(), "-", cells[-1].peak()),
            ("Eight steps", worst, cells[0].peak(), cells[4].peak(), cells[-1].peak()),
        ]
    )


def tables(results):
    clear, gate, sensitivity, matched = [], [], [], []
    for view in SCENES:
        unmasked = results[view, False]
        for n in (11, 15):
            r = unmasked[n, "Image"]
            check(r.matched.lost == r.losses[0], "Missing follow-up cases")
            matched.append((view, n, *r.matched.row()))
        for (count, rule), r in unmasked.items():
            if rule in ("Reversed", "Above"):
                continue
            clear.append(
                (
                    view,
                    count,
                    rule,
                    f"{1000 * r.rmse:.2f}",
                    f"{r.work:.2f}",
                    f"{r.losses[0]}/{r.eligible[0]}",
                    r.longest,
                    r.interval(),
                )
            )
        masked = results[view, True]
        for (count, rule), r in masked.items():
            if rule == "Reversed":
                continue
            gate.append(
                (
                    view,
                    count,
                    rule,
                    f"{r.losses[0]}/{r.eligible[0]}",
                    f"{r.leaks}/{r.hidden}",
                    r.interval(),
                )
            )
        for mask in (False, True):
            d = results[view, mask]
            for n in (11, 15):
                r = d[n, "Image"]
                sensitivity.append(
                    (
                        view,
                        "Post" if mask else "Clear",
                        n,
                        *(f"{x}/{y}" for x, y in zip(r.losses, r.eligible)),
                    )
                )
    return {
        "clear": table(clear),
        "gate": table(gate),
        "sensitivity": table(sensitivity),
        "matched": table(matched),
        "response": calibration(),
        "sweep": sweeps(),
        "blend": stress_rows(),
    }


def detail(results):
    """Compact record of every phase's switch latency and both cost measures."""
    rows = [
        "view mask slots rule frames support visits2 rms peak1 lost1 longest hidden leaks switch_delays".replace(
            " ", "\t"
        )
    ]
    for (view, masked), d in results.items():
        for (slots, rule), r in d.items():
            cells = (
                view,
                int(masked),
                slots,
                rule,
                r.frames,
                r.support,
                r.visits,
                f"{r.rmse:.8f}",
                r.eligible[0],
                r.losses[0],
                r.longest,
                r.hidden,
                r.leaks,
                ",".join(map(str, r.delays)),
            )
            rows.append("\t".join(map(str, cells)))
    return "\n".join(rows) + "\n"


def sampled_pixel(masked, t, z, tx, ty, col, row):
    """Direct midpoint sampling in world space, without the kernel integrator."""
    cell = shot(True, masked, 0, t).patches[CENTER]
    index = cell.pixels.index((col, row))
    n = 512
    expected = [0.0, 0.0, 0.0]
    step = z / (128 * n)
    for i in range(n):
        slope = (col + (i + 0.5) / n - 64) / 128
        if masked and abs(tx + slope * (z - 2)) <= 0.05:
            for k in range(3):
                expected[k] += n * 0.012
            continue
        x = tx + z * slope
        a, b = (x + 0.028) / 0.008, (x - 0.028) / 0.008
        for j in range(n):
            y = (ty + (row - 36) * z / 128 + (j + 0.5) * step) / 0.008
            left = exp(-0.5 * (a * a + y * y)) if max(abs(a), abs(y)) < 3 else 0
            right = exp(-0.5 * (b * b + y * y)) if max(abs(b), abs(y)) < 3 else 0
            static = 0.03 + 0.12 * (left + right)
            expected[0] += static
            expected[1] += static + 0.74 * left
            expected[2] += static + 0.74 * right
    for state, sample in zip(("off", "left", "right"), expected):
        close(cell.fine.draw(state)[index], sample / n**2, 3e-4)


def controls():
    sampled_pixel(False, 16, 6, -0.48, -0.032, 73, 36)
    sampled_pixel(True, 105, 12, 0.09, 0.039, 63, 35)
    check(encode(0) == 0 and encode(1) == 255, "Invalid endpoints")
    # Independent midpoint quadrature, with the interval clipped first.
    for lo, hi, x, s in ((-1, 1, 0.15, 0.32), (8, 8.3, 8.32, 0.091)):
        a, b = max(lo, x - 3 * s), min(hi, x + 3 * s)
        step = (b - a) / 8192
        estimate = step * fsum(
            exp(-0.5 * ((a + (i + 0.5) * step - x) / s) ** 2) for i in range(8192)
        )
        close(integrate(lo, hi, x, s), estimate, 2e-9)
    for c in station(8), station(16), station(16, 0.5):
        close(fsum(c.parent.a), fsum(c.fine.a))
        close(fsum(c.parent.b), fsum(c.fine.b))
        check(c.parent.peak() == 0, "A parent varies with a symmetric exchange")
    close(fsum(abs(v) for v in station(16, 0.5).fine.difference()), 0)
    c = station(8)
    for value, expected in zip(transfer(c.fine, c.proxy).from_a, (1, 0)):
        close(value, expected)
    noise = compare(
        ((0, 0, 0), (1, 0, 0), (0, 1, 0)),
        ((0, 0, 0), (1, 0, 1), (0, 1, 1)),
    )
    close(noise.signed_gain, 1)
    close(noise.residual, sqrt(0.5))
    for bad in (((), (), ()), ((1,), (0,), ()), ((0,), (1,), (float("nan"),))):
        try:
            compare(bad, bad)
        except ValueError:
            continue
        raise ValueError("Invalid inputs reached the response fit")
    close(gain(point_mode(c, "Reversed").difference(), c.fine.difference()), -1)
    check(c.fine.codes("both") != c.fine.codes("left"), "Both lamps test is vacuous")
    check(one_slot(c, 1, 1) == one_slot(c, 1, 0), "Unexpected two-point capacity")
    close(max(sub(c.fine.draw("both"), c.fine.draw("left"))), max(c.fine.b))
    # Equal spans straddle the last split in 2D. Depth breaks the tie.
    for camera in (False, True):
        s = shot(camera, False, 0, 16)
        cut = s.cuts(s.errors(), 6)["Span"]
        check((CENTER in cut) == camera, "Span tie changed")
    # An 8-bit loss without an error in the signed linear signal.
    p = shot(True, True, 1, 88).patches[CENTER]
    check(p.fine.difference() == p.proxy.difference(), "Mismatched linear evidence")
    check(p.fine.peak() == 1 and p.proxy.peak() == 0, "Lost the quantization case")
    k = p.pixels.index((64, 35))
    check(
        (p.fine.codes("left")[k], p.fine.codes("right")[k]) == (41, 40),
        "Fine codes changed",
    )
    check(p.proxy.codes("left")[k] == 40, "Proxy code changed")
    for pose in ((False, False, 2, 65), (True, True, 5, 84), (True, False, 4, 16)):
        verify_optimal(shot(*pose))


def run():
    controls()
    results = {
        (view, mask): route(view == "Camera", mask)
        for view in SCENES
        for mask in (False, True)
    }
    clear = [results[v, False][18, "Fine"] for v in SCENES]
    check(clear[0].eligible == clear[1].eligible, "Target projections diverged")
    for group in results.values():
        for slots in (11, 15):
            r = group[slots, "Keep"]
            check(not any(r.losses) and not r.leaks, "Reserved lamps changed")
    return results


def main():
    parser = ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--tables", action="store_true", help="print recomputed tables")
    mode.add_argument("--detail", action="store_true", help="print the TSV")
    mode.add_argument("--plot", choices=("rack", "post"), help="print one SVG")
    args = parser.parse_args()
    results = run()
    figures = {"rack": rack_figure(), "post": post_figure(results)}
    if args.plot:
        print(figures[args.plot], end="")
        return
    rows = tables(results)
    if args.tables:
        for k, data in rows.items():
            print(k, data, sep="\n")
        return
    if args.detail:
        print(detail(results), end="")
        return
    for name, data in rows.items():
        doc = "README.md" if name in ("clear", "gate", "response") else "protocol.md"
        check((HERE / doc).read_text(encoding="utf-8").count(data) == 1, name)
    check(
        detail(results) == (HERE / "results.tsv").read_text(encoding="utf-8"),
        "TSV changed",
    )
    for key, svg in figures.items():
        check(
            (HERE / f"{key}.svg").read_text(encoding="utf-8") == svg,
            f"{key}.svg changed",
        )
    print("Point display verified")


if __name__ == "__main__":
    main()
