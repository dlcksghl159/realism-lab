"""Read-only verification of synthetic command traces. Python 3.10+."""

import sys
from itertools import product
from pathlib import Path
from xml.etree import ElementTree

sys.dont_write_bytecode = True

import boundary  # noqa: E402
import figures  # noqa: E402
import followup  # noqa: E402
import measure  # noqa: E402
import mixture  # noqa: E402
import timing  # noqa: E402
from timing import Scores, require, total  # noqa: E402

HERE = Path(__file__).resolve().parent
SIZES = {
    "timing": 567,
    "choice": 81,
    "onset": 36,
    "mix": 18,
    "roles": 24,
    "requests": 50,
    "round": 21,
    "pairs": 45,
    "order": 15,
    "adapter": 204,
    "handoff": 20,
    "clock": 6,
    "gain": 24,
}


def same(actual, expected, context):
    if actual != expected:
        raise ValueError(f"{context} expected {expected!r}, got {actual!r}")


def check_tables(data):
    same(set(data), set(SIZES), "exports")
    same(set(measure.HEADERS), set(SIZES), "headers")
    for name, count in SIZES.items():
        same(len(data[name]), count, f"{name} rows")
        actual = (HERE / f"{name}.tsv").read_text(encoding="ascii")
        expected = measure.report(name, data[name])
        if expected == actual:
            continue
        got, wanted = actual.splitlines(), expected.splitlines()
        same(len(got), len(wanted), f"{name} line count")
        same(got[0], wanted[0], f"{name} header")
        header = wanted[0].split("\t")
        for number, (a, b) in enumerate(zip(got[1:], wanted[1:], strict=True), 2):
            if a != b:
                cols = a.split("\t")
                same(len(cols), len(header), f"{name} line {number} width")
                for field, val, target in zip(header, cols, b.split("\t"), strict=True):
                    same(val, target, f"{name} line {number} {field}")
        raise ValueError(f"{name} unexpected line endings")


def audit(case, scores):
    """An interval calculation independent of the millisecond state machine."""
    texture, width, stall, service, period, phase = case
    off = 40 + width
    bed = {"off": 0, "light": 20, "rolling": 240}[texture]

    def app(t):
        tick = t + (phase - t) % period
        if stall == "onset" and 40 <= tick <= 69:
            return 70 + (phase - 70) % period
        if stall == "release" and off - 2 <= tick < off + 33:
            return off + 33 + (phase - off - 33) % period
        return tick

    def pump(t):
        if service == "offset":
            return t + (5 - t) % 11
        return t if service == "dense" else app(t)

    admitted = int(app(40) < off)
    covered = max(0, off - app(40))
    duration = off - 40
    c, p = app(off), pump(off)
    require(c < 160 and p < 160, case)
    expired = int(p <= c)
    joint = int(p == c)
    excess = (min(p, c) - off) * admitted
    gap = max(0, c - p) * admitted
    tail = min(app(160), pump(160)) - 160
    starts_tail = pump(160) - 160

    def verify(mode, increment, missing, extra, tail, calls, writes, restarts):
        amount = covered if increment else 0
        expected = Scores(
            1,
            amount if increment == 64 else 0,
            duration - amount,
            missing,
            extra,
            64 * duration - increment * covered,
            bed * missing + increment * extra,
            tail,
            calls,
            writes,
            restarts,
            int(amount > 0),
            int(missing > 0),
            int(extra > 0),
        )
        same(scores[mode], expected, (*case, mode))

    if bed == 0:
        for mode in ("start", "cache"):
            verify(mode, 64, 0, (p - off) * admitted, 0, admitted, 2 * admitted, 0)
        for mode in ("next", "change", "short", "long", "cost"):
            verify(mode, 64, 0, excess, 0, 2 * admitted, 2 * admitted, 0)
        return

    # Every nonzero texture starts once and stops once. A temporary
    # change adds two writes, plus a stop if service reaches expiry first.
    calls = 2 + 2 * admitted
    writes = calls + expired * admitted
    restart = joint * admitted
    verify("short", 64, gap, excess, tail, calls, writes, restart)
    verify("long", 64, 0, (c - off) * admitted, tail, calls, calls, 0)
    same(scores["cost"], scores["short" if bed == 20 else "long"], case)
    same(scores["cost"].error, min(scores["short"].error, scores["long"].error), case)

    if bed == 20:
        for mode in ("start", "cache"):
            verify(
                mode,
                44,
                (160 - p) * admitted,
                (p - off) * admitted,
                (1 - admitted) * starts_tail,
                1 + admitted,
                2 + admitted,
                0,
            )
        for mode in ("next", "change"):
            verify(mode, 44, gap, excess, tail, calls, writes, restart)
    else:
        verify(
            "start", 0, (160 - p) * admitted, 0, (1 - admitted) * starts_tail, 1 + admitted, 2, 0
        )
        verify("cache", 0, 0, 0, starts_tail, 1, 2, 0)
        verify("next", 0, gap, 0, tail, calls, 2 + 2 * expired * admitted, restart)
        verify("change", 0, 0, 0, tail, 2, 2, 0)


def check_timing(data):
    # Levels, duration and stop have independent meanings. Exercise the
    # command state directly, including a repeat that clears its timer.
    state = timing.Command([])
    state.request(0, (255, 0), 12)
    state.request(5, (255, 0), 4)
    same((state.writes, state.deadline), (1, 9), "earlier expiry")
    state.request(6, (255, 0), 40)
    state.service(10)
    same((state.writes, state.deadline), (1, 46), "later expiry")
    state.request(15, (255, 0), 0)
    state.service(100)
    same((state.pair, state.deadline), ((255, 0), None), "untimed nonzero pair")
    state.request(101, (0, 0), 1)
    same((state.writes, state.deadline), (2, None), "stop")
    for k in range(256):
        other = 255 - k
        same(timing.u16((k, other)), (k << 8 | k, other << 8 | other), f"16-bit mapping at {k}")
    # Check the opposite expiry edit on an identical pair.
    for case, mode, until in (
        ("brush", "start", 58),
        ("brush", "cache", 160),
        ("brush", "change", 160),
        ("extend", "start", 160),
        ("extend", "cache", 58),
        ("extend", "change", 160),
    ):
        events = [r for r in data["requests"] if r[:2] == (case, mode)]
        same(
            [(r[2], r[4], r[5]) for r in events if r[-1]],
            [(0, 144, 96), (until, 0, 0)],
            (case, mode),
        )

    same(total(r[4:] for r in data["choice"]), (517, 3826, 517, 0), "expiry costs")
    for width, stall, period, phases, started, missed, wait, worst in data["onset"]:
        same(started + missed, phases, (width, stall, period))
        if stall == "none":
            n = min(width, period)
            same((started, wait, worst), (n, n * (n - 1) // 2, n - 1), (width, period))
    for key in ("start", "change"):
        r = Scores(
            *total(row[5:] for row in data["timing"] if row[0] == "rolling" and row[4] == key)
        )
        same((r.tests, r.writes, r.absent_ms), (1620, 3240, 34560), key)
        same(r.gap_ms, 69270 if key == "start" else 0, key)
    for left, rule, duration, expiry, held, active in data["round"]:
        missing = int(rule == "floor" and left < 1000)
        same(active, missing, (rule, left))
        same(held, 120 if missing else duration, (rule, left))
        same(expiry, 40 + duration if duration else None, (rule, left))

    # Triangular numbers arise from comparing the fractional phase
    # to the last incomplete millisecond in either of two whole ticks.
    n = 2_000_000
    missing = 999 * 1000
    early = 2 * sum(range(1000))
    expected = [
        ("dense", "floor", n, missing, n - missing - 2, 2, 0, -1998, 0),
        ("dense", "ceil", n, 0, early, 2000, early, -999, 999),
        ("dense", "absolute", n, 0, 0, 2000, n - 2000, 0, 999),
        ("gap", "floor", n, missing, 0, 0, n - missing, 5001, 7000),
        ("gap", "ceil", n, 0, 0, 0, n, 5001, 7999),
        ("gap", "absolute", n, 0, 0, 0, n, 5001, 7999),
    ]
    same(data["clock"], expected, "fractional clock")


def check_mixing(data, maps):
    # Swapping both texture channels and both tap roles must transpose every grid.
    for key, low in maps.items():
        if key[1] != "low":
            continue
        high = maps[(key[0], "high", *key[2:])]
        for i in range(256):
            same(low[256 * i : 256 * (i + 1)], high[i::256], (*key, i))
    for name in ("mix", "roles"):
        for row in data[name]:
            n = 3 if name == "mix" else 4
            code = row[:n]
            same(sum(row[n + 1 : n + 6]), 65536, code)
            same(len(maps[code]), 65536, code)

    exact = (256 - 48) * (256 - 16)
    reverse_max = (256 - 48) * 16 + sum(range(16))
    reverse_clip = sum(255 - x for x in range(16))
    ratio_silent = 65536 - 253 * 255
    grid = {(r[0], r[2]): r[4:] for r in data["mix"] if r[1] == "low"}
    same(grid["one", "max"][:3], (1, exact, reverse_max), "max")
    same(grid["one", "clip"][:3], (exact, 1, reverse_clip), "clip")
    same(grid["one", "ratio"][:3], (exact, ratio_silent, 0), "ratio")
    same(grid["one", "room48"][0], 65536, "single reserve")
    same(grid["two", "ratio"][5], 10811, "negative increment")
    for method in ("ratio", "clip", "room48"):
        same(grid["two", method][0], 192**2, method)
    same(grid["two", "room64"][0], 65536, "dual reserve")
    # With texture (251,112), ratio scaling puts (255,124) on the wire
    # with the high tap alone and (255,116) when the low tap joins.
    [example] = [r for r in data["pairs"] if r[:4] == ("two", "ratio", 251, 112)]
    same(example[4:10], (255, 124, 255, 116, 0, -8), "counterfactual")
    roles = {(r[0], r[2], r[3]): r[5:] for r in data["roles"] if r[1] == "low"}
    for layers in ("one", "two"):
        full = roles[layers, "allocate", 1]
        same(full[:4], (208 * 192, 256, 0, 0), "allocation")
        same(full[5], 0, "allocation monotonicity")
        same(roles[layers, "after", 8][1:4], (946, 153, 2388), "last rounding")
        same(roles[layers, "before", 8][1:4], (1024, 0, 0), "small-unit allocation")
    same(roles["one", "during", 1][5], 11132, "attenuation at onset")
    for first, expected in ((False, (1, 2)), (True, (1, 0))):
        alone, with_tap, _, _ = followup.scaled((244, 2), 8, first)
        same(mixture.subtract(with_tap, alone), expected, "settings example")


def check_allocation():
    """Use a per-channel upper bound, then search an independent small grid."""
    for x, y in product(range(256), repeat=2):
        bed = x, y
        (a, b), (c, d) = followup.allocate(bed)
        require((a == b == 0 or 0 <= b < a <= 48) and (c == d == 0 or 0 <= c < d <= 48), bed)
        require(max(b, c) <= 16 and x + a + c <= 255 and y + b + d <= 255, bed)
        # The low channel can take at most 48 from its leading tap.
        # The other role needs room on high to support each minor unit.
        h, k = 255 - x, 255 - y
        upper = min(h, 48 + min(16, max(0, k - 1))) + min(k, 48 + min(16, max(0, h - 1)))
        same(a + b + c + d, upper, ("feasible total", bed))
        for first in (True, False):
            same(followup.scaled(bed, 0, first), ((0, 0),) * 4, ("disabled", bed))

    # Exhaustive major choices. At a fixed pair of majors each minor
    # takes any spare space on its channel, subject to strict ordering.
    steps = (0, 1, 2, 7, 15, 16, 17, 47, 48, 49, 63, 64, 65, 255)
    for x, y in product(steps, repeat=2):
        best = 0
        for a, d in product(range(min(x, 48) + 1), range(min(y, 48) + 1)):
            b = min(16, y - d, max(0, a - 1))
            c = min(16, x - a, max(0, d - 1))
            best = max(best, a + b + c + d)
        taps = followup.allocate((255 - x, 255 - y))
        same(sum(map(sum, taps)), best, ("direct search", x, y))


def check_edges(data):
    for tag, w, s, low, high, ms in data["order"]:
        expected = (s * 65535 // 4, w * 65535 // 4)
        same((low, high), expected[::-1] if tag == "4.5-stable" else expected, (tag, w, s))
        same(ms, 125, tag)
    for tag, second, period, gap, phases, sent, ordered, good_sum, wait in data["adapter"]:
        n = min(gap, period)
        correct = n if tag == "4.6-stable" else 0
        label = tag, second, period, gap
        same(
            (phases, sent, ordered, good_sum, wait),
            (period, n, correct, n, n * (n - 1) // 2),
            label,
        )
        for phase in range(period):
            packets = boundary.reads(tag, second, period, phase, gap)
            first_wait = (phase - 40) % period
            expected = [40 + gap + (phase - 40 - gap) % period]
            if first_wait < gap:
                expected.insert(0, 40 + first_wait)
            same([t for t, _ in packets], expected, (*label, phase))
            if second == "stop":
                same(packets[-1][1], (0, 0, 0), label)
    for tag in boundary.TAGS:
        first, stop = boundary.requests(0, "stop")
        relay = boundary.Bridge(tag, first)
        require(relay.read() is not None, tag)
        relay.record = stop
        same(relay.read(), None, "equal timestamp across reads")
        relay.record = stop._replace(stamp_us=stop.stamp_us + 1)
        same(relay.read(), (0, 0, 0), "strictly newer stop")

    for scene, guard, tests, cut, lost, hidden, late, closed in data["handoff"]:
        vulnerable = (
            guard == "index"
            or guard == "connection"
            and scene != "replug"
            or guard == "owner"
            and scene == "same"
        )
        n = 24 if vulnerable else 0
        same((tests, cut, lost), (64, n, n * (n + 1) // 2), (scene, guard))
        same(hidden, 8 if scene == "hide" and vulnerable else 0, (scene, guard))
        same(late, 24 * 64 if guard == "no_close" else 0, (scene, guard))
        same(closed, 0 if guard == "no_close" else 64 - n, (scene, guard))
        for delay in range(64):
            onset = 8 if scene in ("hide", "replug") else 0
            due = delay - onset
            expected = 24 - due if vulnerable and 0 <= due < 24 else 0
            same(
                boundary.cleanup(scene, guard, delay).missing_ms, expected, (scene, guard, delay)
            )


def check_drawings(maps):
    drawings = figures.drawings(maps)
    same(set(drawings), {"levels.svg", "deadline.svg", "gain.svg", "service.svg"}, "diagrams")
    for name, s in drawings.items():
        require(
            (HERE / name).read_text(encoding="utf-8") == s, f"{name} does not match its generator"
        )
        svg = ElementTree.fromstring(s)
        require(svg.findtext("{*}title") and svg.findtext("{*}desc"), name)
        require(not svg.findall(".//{*}script") and not svg.findall(".//{*}image"), name)
    for key in (("one", "low", "max"), ("one", "low", "clip"), ("one", "low", "allocate", 1)):
        actual = bytearray([255]) * 65536
        count = 0
        for code, x, y, w, h in figures.merged_cells(maps[key]):
            count += w * h
            for r in range(y, y + h):
                start = 256 * r + x
                actual[start : start + w] = bytes([code]) * w
        require(count == 65536 and actual == maps[key], f"map coverage {key}")


def main():
    maps = {}
    data = measure.collect(audit=audit, maps=maps)
    check_tables(data)
    check_timing(data)
    check_mixing(data, maps)
    check_allocation()
    check_edges(data)
    check_drawings(maps)
    print("Touch cues OK. 4,860 matched schedules, 7 policies, 65,536 texture pairs.")
    print(
        f"{sum(SIZES.values()):,} rows in {len(SIZES)} tables and 4 original diagrams. No device I/O."
    )


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, ArithmeticError, ElementTree.ParseError) as error:
        raise SystemExit(f"Touch cues failed. {error}") from None
