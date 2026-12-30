"""Read-only, integer-time replay for Thimble Post. Python 3.10+, standard library."""
from __future__ import annotations

import argparse
import json
import re
from collections import Counter, deque
from dataclasses import dataclass
from itertools import product
from math import dist
from pathlib import Path
from typing import NamedTuple


HERE = Path(__file__).resolve().parent
UNIT = 192  # ticks per ms. Even 1/64 of a 120 Hz period is exactly 25 ticks.
RATES = (5, 8, 10, 24, 30, 60, 120)
PHASES = 64
GAPS = (0, 120, 480, 2400)
T = 480
START = (2, 1)
CORNERS = {(0, 0), (4, 0), (0, 2), (4, 2)}
MOVES = {"L": (-1, 0), "R": (1, 0), "U": (0, -1), "D": (0, 1)}
LEFT, RIGHT = (32, 94), (256, 94)


class Variant(NamedTuple):
    name: str
    cap: int
    cuts: tuple[int, int, int] = (120, 240, 360)
    split: bool = False


VARIANTS = (
    Variant("elapsed", 0),
    Variant("courier", 120, split=True),
    Variant("turn", 120),
    Variant("uneven120", 120, (160, 240, 400)),
    Variant("uneven80", 80, (160, 240, 400)),
)


def callbacks(hz, phase, gap_ms):
    """Discard equal numbers of callback slots within each rate."""
    period, residue = divmod(1000 * UNIT, hz * PHASES)
    assert not residue
    skip = (3 * hz + 9) // 10
    for wall in range(phase * period, 3200 * UNIT + 1, period * PHASES):
        if wall >= gap_ms * UNIT and skip:
            skip -= 1
        else:
            yield wall
    assert not skip


class Result(NamedTuple):
    poses: str
    land: int
    pay: int
    overlap: bool
    ready: bool
    debit: bool
    refund: bool
    refund_age: int | None


def run(times, variant):
    """Track a single move. A second press probes availability without changing the run."""
    cap = variant.cap * UNIT
    cuts = [cut * UNIT for cut in variant.cuts] + [T * UNIT]
    seen = ""
    arrival = commit = refund_age = None
    overlap = debit = refund = False
    age = 0
    last = times[0]
    for wall in times:
        age = age + min(wall - last, cap) if cap else wall
        last = wall
        turn = wall if variant.split else age
        debit |= turn < T * UNIT
        refund |= T * UNIT <= turn < 2 * T * UNIT
        if commit is None and turn >= T * UNIT:
            commit = wall
            if refund:
                refund_age = turn - T * UNIT
        if arrival is None and age >= T * UNIT:
            arrival = wall
        if arrival is not None:
            # Every policy tested here credits the refund by the time the actor arrives.
            assert commit is not None
            break
        pose = next(str(i) for i, end in enumerate(cuts, 1) if age < end)
        if not seen.endswith(pose):
            seen += pose
        overlap |= T * UNIT <= turn < 2 * T * UNIT
    assert commit is not None and arrival is not None
    return Result(seen or "-", arrival, commit, overlap, commit <= 560 * UNIT,
                  debit, refund, refund_age)


def measurements(emit_samples=False):
    header = ("gap_ms\thz\tpolicy\truns\tall_four\tearly_refund\tready_560\tdebit_seen\t"
              "refund_seen\tfirst_land_ticks\tlast_land_ticks")
    rows = [header]
    if emit_samples:
        print("gap_ms\thz\tphase\tpolicy\tposes\tland_ticks\tcommit_ticks\tearly_refund\t"
              "ready_560\tdebit_seen\trefund_seen\trefund_age_ticks")
    for gap, hz in product(GAPS, RATES):
        times = [list(callbacks(hz, phase, gap)) for phase in range(PHASES)]
        for variant in VARIANTS:
            results = [run(t, variant) for t in times]
            if emit_samples:
                for phase, r in enumerate(results):
                    print(gap, hz, phase, variant.name, r.poses, r.land, r.pay,
                          int(r.overlap), int(r.ready), int(r.debit), int(r.refund),
                          "-" if r.refund_age is None else r.refund_age, sep="\t")
            all_four = sum(r.poses == "1234" for r in results)
            early = sum(r.overlap for r in results)
            ready = sum(r.ready for r in results)
            debit = sum(r.debit for r in results)
            refund = sum(r.refund for r in results)
            if variant.name in ("turn", "uneven80"):
                assert all_four == debit == refund == PHASES
                assert all(0 <= r.refund_age < variant.cap * UNIT for r in results)
            if not variant.split:
                assert early == 0
            rows.append("\t".join(map(str, (
                gap, hz, variant.name, len(results), all_four, early, ready,
                debit, refund,
                min(r.land for r in results), max(r.land for r in results),
            ))))
    return "\n".join(rows)


def look(point, delta):
    return point[0] + delta[0], point[1] + delta[1]


def anchor(tile):
    return 80 + 32 * tile[0], 62 + 32 * tile[1]


@dataclass(frozen=True)
class Receipt:
    event: int
    at: int
    origin: tuple[int, int]
    amount: int

    def sample(self, now, kind="local"):
        assert self.at <= now < self.at + T
        u = (now - self.at) / T
        x, y = LEFT if kind == "shared" else self.origin
        rise = 0 if kind == "fade" else 20 * u * (2 - u)
        return x, y - rise, 1 - u * u


class Pool:
    def __init__(self, count=3):
        self.slots = [None] * count
        self.serial = 0

    def retire(self, slot, event):
        receipt = self.slots[slot]
        if receipt is not None and receipt.event == event:
            self.slots[slot] = None

    def expire(self, time):
        for slot, receipt in enumerate(self.slots):
            if receipt and time >= receipt.at + T:
                self.retire(slot, receipt.event)

    def issue(self, time, origin, amount, preferred=None):
        slot = self.slots.index(None) if preferred is None else preferred
        assert self.slots[slot] is None
        self.serial += 1
        self.slots[slot] = Receipt(self.serial, time, origin, amount)
        return slot, self.slots[slot]


def receipts():
    pool = Pool()
    now = 0
    events = []
    for tile in [(3, 1), (4, 1), (4, 2), (3, 2)]:
        a, left = pool.issue(now, LEFT, -1)
        b, right = pool.issue(now, RIGHT, -2)
        assert a != b and left.at == right.at
        assert left.sample(now) != right.sample(now)
        assert left.sample(now, "shared") == right.sample(now, "shared")
        assert sum(r is not None for r in pool.slots) == (3 if now else 2)
        now += T
        pool.expire(now - 1)
        assert pool.slots[a] and pool.slots[b]
        pool.expire(now)
        assert not any(pool.slots)
        slot, refund = pool.issue(now, anchor(tile), 5 if tile in CORNERS else 1, a)
        pool.retire(a, left.event)  # A late completion from the previous use.
        assert slot == a and pool.slots[slot] == refund
        assert refund.at == left.at + T and refund.origin != left.origin
        events.extend((left, right, refund))
    pool.expire(now + T)
    assert not any(pool.slots)
    for r in events:
        x, y = r.origin
        assert r.sample(r.at) == (x, y, 1)
        assert r.sample(r.at + T // 2) == (x, y - 15, .75)
        assert r.sample(r.at + T // 2, "fade") == (x, y, .75)
        tail = r.sample(r.at + T - 1)
        assert y - 20 <= tail[1] < y - 19.9 and 0 < tail[2] < .005
    short = Pool(2)
    for r in events[2:4]:
        short.issue(r.at, r.origin, r.amount)
    try:
        r = events[4]
        short.issue(r.at, r.origin, r.amount)
    except ValueError:
        assert [s.amount for s in short.slots] == [1, -1]
    else:
        raise AssertionError("Two live slots silently accepted a third label")
    return len(events)


def project(p, zoom, turn, pan=(0, 0)):
    x, y = p[0] - pan[0], p[1] - pan[1]
    for _ in range(turn):
        x, y = -y, x
    return zoom * x, zoom * y


def transfer():
    cases = product((.75, 1, 2), range(3), ((0, 0), (40, -12)), ((0, 0), (16, 8)))
    errors = {name: [] for name in ("local", "frozen", "follow", "parent", "fade", "shared")}
    point = anchor((3, 1))
    delta = (0, -15)
    for z, turn, pan, move in cases:
        base = project(point, z, turn, pan)
        # Independent image-space reference, using the three projected basis pairs.
        x, y = point[0] - pan[0], point[1] - pan[1]
        rx, ry = ((x, y), (-y, x), (-x, -y))[turn]
        desired = z * rx, z * ry - 15
        clip = Receipt(1, 0, point, 1)
        px, py, _ = clip.sample(T // 2)
        candidates = {
            "local": look(base, (px - point[0], py - point[1])),
            "frozen": look(project(point, z, turn), delta),
            "follow": look(project(look(point, move), z, turn, pan), delta),
            "parent": project(look(point, delta), z, turn, pan),
            "fade": base,
            "shared": look(project(LEFT, z, turn, pan), delta),
        }
        for name, actual in candidates.items():
            errors[name].append(dist(actual, desired))
    assert {name: sum(d > 0 for d in ds) for name, ds in errors.items()} == {
        "local": 0, "frozen": 18, "follow": 18, "parent": 32, "fade": 36, "shared": 36,
    }
    return {name: (sum(d > 0 for d in ds), max(ds)) for name, ds in errors.items()}


def travel(tile, direction):
    x, y = look(tile, MOVES[direction])
    return (x, y) if 0 <= x < 5 and 0 <= y < 3 else tile


def taps():
    cases = 0
    for key, release in product(MOVES, (4, 80, 720)):
        want = travel(START, key)
        opposite = next(k for k in MOVES if travel(want, k) == START)
        inputs = [(0, key, "down"), (release, key, "up"), (90, opposite, "down"),
                  (91, opposite, "up")]
        inputs.extend((at, key, "repeat") for at in range(100, release, 100))
        events = sorted(inputs + [(ms, "", "draw") for ms in range(0, 801, 10)])
        for policy in ("quarter", "snap", "walk"):
            pending = None
            trace = []
            point = anchor(START)
            count = 0
            for time, direction, event in events:
                if event == "draw" and pending is not None:
                    start, target = pending
                    age = time - start
                    if age >= T:
                        point = target
                        pending = None
                    elif policy == "walk":
                        trace.append(1 + age // 120)
                elif pending is None and event == "down":
                    count += 1
                    step = 8 if policy == "quarter" else 32
                    target = look(point, tuple(d * step for d in MOVES[direction]))
                    if policy != "walk":
                        point = target
                    pending = time, target
            assert count == 1 and pending is None
            assert dist(point, anchor(want)) == (24 if policy == "quarter" else 0)
            assert list(dict.fromkeys(trace)) == ([1, 2, 3, 4] if policy == "walk" else [])
        cases += 1
    assert travel(travel(START, "U"), "U") == (2, 0)
    return cases


def routes():
    """Enumerate winning lengths, merging equivalent prefixes. Stop at a win or loss."""
    queue = deque([(START, frozenset(), 15, "")])
    outcomes = Counter()
    first = {}
    visited = set()
    while queue:
        tile, letters, stock, path = queue.popleft()
        state = (tile, letters, stock)
        assert stock == 15 - 2 * len(path) + 4 * len(letters)
        if state in visited:
            continue
        visited.add(state)
        if len(letters) == 4:
            outcomes[len(path)] += 1
            first.setdefault(len(path), path)
        elif stock < 3:
            outcomes["empty"] += 1
            first.setdefault("empty", path)
        else:
            for key in MOVES:
                dest = travel(tile, key)
                if dest == tile:
                    continue
                fresh = (CORNERS - letters) & {dest}
                after = stock - 3 + (5 if fresh else 1)
                queue.append((dest, letters | fresh, after, path + key))
    assert set(outcomes) == {"empty", 11, 13}
    return len(visited), first


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--rows", action="store_true", help="print grouped timing rows")
    mode.add_argument("--samples", action="store_true", help="print all per-phase results")
    args = parser.parse_args()
    source = (HERE / "index.html").read_text(encoding="utf8")
    catalog = json.loads(source.split('id="postman-copy">')[1].split("</script>")[0])
    assert set(catalog) == set("en ko ja zh-Hans zh-Hant es pt-BR de fr".split())
    assert len(catalog["en"]) == 67
    tokens = re.compile(r"\{\w+\}")
    for table in catalog.values():
        assert table.keys() == catalog["en"].keys()
        for key, label in table.items():
            assert label.strip() and "\ufffd" not in label
            assert sorted(tokens.findall(label)) == sorted(tokens.findall(catalog["en"][key]))
    actual = measurements(args.samples)
    if args.samples:
        return
    if args.rows:
        print(actual)
        return
    saved = (HERE / "timing.tsv").read_text(encoding="utf-8").strip()
    if saved != actual:
        raise AssertionError("Timing results changed. Compare --rows with timing.tsv.")
    print(f"{len(GAPS)*len(RATES)*PHASES*len(VARIANTS):,} runs match timing.tsv")
    print(f"{taps()} inputs and {receipts()} label events passed")
    n, examples = routes()
    print(f"{n} route states. Witnesses {examples}")
    for name, (fail, worst) in transfer().items():
        print(f"{name:7}  {fail:2}/36 misplaced    max {worst:.2f} px")


if __name__ == "__main__":
    main()
