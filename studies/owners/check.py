"""Rebuild the controller study with Python 3.10+, offline and read only."""

import argparse
import sys
from collections import Counter
from itertools import product, takewhile
from pathlib import Path
from xml.etree import ElementTree

if __name__ == "__main__":
    sys.dont_write_bytecode = True

from handoff import ZERO, Router
from run import (
    DIAGONAL,
    NORTH,
    POLICIES,
    ROOMS,
    SEATING,
    angle_table,
    camera,
    choose,
    distance,
    seat_table,
    seating_rows,
    survivor,
    test_doors,
)
from stress import NAMES, circle, enter_break, explicit_choice, project_marker, restart, rim_table

HERE = Path(__file__).resolve().parent


def need(ok, message):
    if not ok:
        raise ValueError(message)


def check_camera():
    expected = {
        "forward": [(0, 25), ZERO, ZERO],
        "turn": [(15, 25), ZERO, (15, 0)],
        "fresh": [(15, 20)] * 3,
    }
    for name, (samples, _) in ROOMS.items():
        need([camera(samples, p)[-1] for p in POLICIES] == expected[name], name)
    need(camera([None] + [DIAGONAL] * 5, "center")[-1] == ZERO, "Unobserved center")

    offsets = Counter()
    for start, sign in product(range(8), (1, -1)):
        samples = circle(start, sign)
        carry, center, split = [camera(samples, p) for p in POLICIES]
        need(len(samples) == 40 and all(x * x + y * y == 25 for x, y in samples), "Constant radius")
        need(carry[-1] == ZERO and set(center) == {ZERO}, "Whole stick outcomes")
        need(max(map(distance, carry)) in (55, 65), "Peak excursion")
        # For a zero-sum loop, an axis ends at minus its rejected prefix sum.
        predicted = tuple(-sum(takewhile(bool, axis)) for axis in zip(*samples))
        need(split[-1] == predicted and max(map(distance, split)) == 65, "Per-axis prefix")
        offsets[distance(predicted)] += 1

        # Exploratory exact rotation. Numerators below share a scale factor of 40001.
        tilt = [(39999 * x - 400 * y, 400 * x + 39999 * y) for x, y in samples]
        for (x, y), (a, b) in zip(samples, tilt):
            need(a * b and a * a + b * b == 25 * 40001**2, "Rotated radius and signs")
            need(
                400 * (x * 40001 - a) ** 2 + 400 * (y * 40001 - b) ** 2 < 40001**2,
                "Change below 1% full travel",
            )
        need(set(camera(tilt, "split")) == {ZERO}, "Both axes blocked on tilted samples")
    need(offsets == {40: 4, 45: 4, 55: 4, 65: 4}, "Split endpoint distribution")
    print("Aim on the forward-to-diagonal trace, in yaw and pitch degrees")
    print("  carry (3,5), center (0,0), split (3,0)")
    print(
        "16 rim sweeps. Split final maximum component in degrees",
        {k / 5: offsets[k] for k in sorted(offsets)},
    )
    print("  Tilted samples held split still in all 16.")


def check_projection():
    for fov, counts in [(16, [8, 0, 16]), (20, [0, 0, 12]), (60, [0, 0, 0])]:
        for p, n in zip(POLICIES, counts):
            path = camera(circle(), p)
            pixels = project_marker(path, fov)
            lost = [t for t, (x, y) in enumerate(pixels) if abs(x) > 640 or abs(y) > 360]
            need(len(lost) == n, f"Projection {fov} {p}")
            if fov == 16 and p == "carry":
                need(lost == list(range(9, 17)) and pixels[-1] == ZERO, "Zoomed return")
            if fov == 60 and p == "split":
                need(round(pixels[-1][1], 2) == 98.76, "Marker offset")
    print("Marker outside at ticks 9-16 on the narrow carry sweep. It ends at center.")


def check_seating():
    rows = list(seating_rows())
    totals = {s: tuple(sum(r[i] for r in rows if r[2] == s) for i in range(5, 10)) for s in SEATING}
    need(
        totals
        == {
            "slot": (4, 4, 0, 8, 0),
            "pad": (4, 4, 0, 8, 0),
            "defer": (0, 0, 8, 0, 0),
            "one": (8, 0, 0, 8, 4),
            "each": (8, 0, 0, 8, 8),
        },
        "Seat totals",
    )
    action = (NORTH, True)
    need(survivor() == ({1: action, 2: action}, {1: action}), "No borrowing the remaining pad")

    # Seven possible partial or complete assignments for two separate seats.
    policies = [(a, b) for a, b in product((None, 1, 2), repeat=2) if a != b or a is None]
    goals = [(1, 2), (2, 1), (2, 1), (1, 2)]  # AB keep, AB swap, BA keep, BA swap
    need([r[3] for r in rows if r[2] == "slot"] == ["12", "21", "21", "12"], "Goal order")
    for count in (1, 2):  # Indistinguishable slots, then durable pad identities.
        for routes in product(policies, repeat=count):
            pairs = [
                (x, y)
                for i, goal in enumerate(goals)
                for x, y in zip(routes[(i // 2) % count], goal)
                if x is not None
            ]
            need(2 * sum(x != y for x, y in pairs) == len(pairs), "Silent assignment bound")

    inferred = test_doors(choose("one", choices=(1,)))
    independent = test_doors(choose("each", choices=(1, None)))
    need(inferred == (1, 2) and independent == (1, None), "Unclaimed spare")
    need(choose("each", choices=(1, 1)) == (None, None), "Competing claims")
    need(test_doors(choose("each", choices=(2, 1))) == (2, 1), "Incorrect but distinct claims")
    print("Seating across four cases. Correct, wrong, withheld, doors open, choices")
    for k, v in totals.items():
        print(f"  {k:7}", v)


def check_interruption():
    for kind in ("pause", "reconnect", "reassign"):
        desk, old, new, queued = enter_break(kind)
        seat = 1 if kind == "reassign" else 2
        need(queued.press and queued.axes == NORTH, "A command was pending")
        need(desk.deliver(queued) is None, "Late delivery")
        need(desk.sample(old, ZERO, False) is None, "Late release")
        desk.retire(old)
        need(desk.current(new) and new.seat == seat, "Late cleanup")
        quiet, active = (seat, ZERO, False), (seat, NORTH, True)
        need(restart(kind) == [quiet, quiet, quiet, active], kind)
        need(restart(kind, True) == [quiet, active, quiet, active], "Invented neutral")
        # If the adapter attributes an old sample to a fresh visit, the guard loses its evidence.
        desk.deliver(desk.sample(new, ZERO, False))
        need(desk.deliver(desk.sample(new, queued.axes, True)) == active, "Wrong stamp")
    panel, gameplay = explicit_choice()
    need(
        panel == [(2, ZERO, False), (2, ZERO, False), (2, ZERO, True)]
        and gameplay == (2, NORTH, False),
        "Panel consumes one fresh activation",
    )

    table = Router()
    first = table.assign(0, 1)
    try:
        table.assign(1, 1)
    except ValueError:
        pass
    else:
        raise ValueError("Seat accepted a second independent source")
    need(table.current(first), "Existing player displaced")
    print("Pause, reassignment and reconnect passed. A fabricated release leaked both controls.")


def check_toggle():
    """Use one button for both transitions. Neither transition requires a hold."""
    router = Router()
    walk = router.assign(0, 1)

    def step(visit, axes, down):
        return router.deliver(router.sample(visit, axes, down))

    step(walk, ZERO, False)
    aim, first = router.toggle_sample(walk, NORTH, True, "carry")
    need(aim is not walk and router.deliver(first) == (1, NORTH, False), "First tap")
    same, held = router.toggle_sample(aim, NORTH, True, "center")
    need(same is aim and router.deliver(held) == (1, NORTH, False), "One tap cannot toggle twice")
    need(step(aim, DIAGONAL, False) == (1, DIAGONAL, False), "Aim remains on after release")
    walk_again, second = router.toggle_sample(aim, DIAGONAL, True, "center")
    need(walk_again is not aim and router.deliver(second) == (1, ZERO, False), "Second tap")
    need(step(aim, ZERO, False) is None and step(walk, ZERO, False) is None, "Late neutral")
    need(step(walk_again, DIAGONAL, False) == (1, ZERO, False), "No step on returning to walk")
    step(walk_again, ZERO, False)
    need(step(walk_again, NORTH, False) == (1, NORTH, False), "Fresh forward")


def check_samples():
    # Independent specification for four successive samples after a new assignment.
    options = list(product((None, ZERO, NORTH), (None, False, True)))
    count = 0
    for trial in product(options, repeat=4):
        router = Router()
        visit = router.assign(0, 1)
        for i, (axes, down) in enumerate(trial):
            armed = any(a == ZERO for a, _ in trial[: i + 1])
            move = NORTH if armed and axes == NORTH else ZERO
            pulse = i > 0 and trial[i - 1][1] is False and down is True
            packet = router.sample(visit, axes, down)
            need(router.deliver(packet) == (1, move, pulse), trial)
            need(router.deliver(packet) is None, "Double dispatch")
        count += 1
    need(count == 6561, "Input history count")
    print(count, "four-sample histories passed.")


def show(start, sign):
    samples = circle(NAMES.index(start), sign)
    paths = [camera(samples, p) for p in POLICIES]
    print("Tick     carry       center      split      (yaw, pitch in degrees)")
    for tick in range(0, 41, 5):
        print(f"{tick:4}", *[f"({p[tick][0] / 5:5.1f},{p[tick][1] / 5:5.1f})" for p in paths])


def check_picture():
    chart = ElementTree.parse(HERE / "sweep.svg")
    for policy in POLICIES:
        line = chart.find(f".//*[@id='{policy}']")
        points = [tuple(map(int, s.split(","))) for s in line.attrib["points"].split()]
        samples = camera(circle(), policy)[::5]
        wanted = [(98 + 9 * x // 5, 160 - 9 * y // 5) for x, y in samples]
        need(wanted == points, policy + " plot")
    print("Three camera paths match the figure.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--start", choices=NAMES, help="also print the sweep from this heading")
    parser.add_argument("--ccw", action="store_true", help="reverse the printed sweep")
    args = parser.parse_args()
    for name, table in (("angles", angle_table), ("seats", seat_table), ("rim", rim_table)):
        need((HERE / (name + ".tsv")).read_text(encoding="utf-8") == table(), name + ".tsv changed")
    check_camera()
    check_projection()
    check_seating()
    check_interruption()
    check_toggle()
    check_samples()
    check_picture()
    if args.start or args.ccw:
        show(args.start or "N", -1 if args.ccw else 1)
