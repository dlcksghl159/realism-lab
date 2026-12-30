"""Fixtures for a camera and two door switches. All inputs and goals are synthetic."""

from itertools import accumulate, product

from handoff import ZERO, Router

NORTH = (0, 5)
DIAGONAL = (3, 4)
POLICIES = ("carry", "center", "split")
ROOMS = {
    "forward": ([NORTH] * 5, [(0, 0), (0, 25)]),
    "turn": ([NORTH] + [DIAGONAL] * 5, [(0, 0), (15, 0), (15, 25)]),
    "fresh": ([ZERO] + [DIAGONAL] * 5, [(15, 20)]),
}
SEATING = ("slot", "pad", "defer", "one", "each")


def plus(a, b):
    return a[0] + b[0], a[1] + b[1]


def distance(a, b=ZERO):
    """Largest component error in fifths of a degree."""
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]))


def camera(samples, policy):
    router = Router()
    walking = router.assign(0, 1)
    router.deliver(router.sample(walking, ZERO, False))
    router.deliver(router.sample(walking, NORTH, False))
    aiming, tapped = router.toggle_sample(walking, samples[0], True, policy)
    rates = [router.deliver(tapped)[1]]
    rates.extend(router.deliver(router.sample(aiming, s, False))[1] for s in samples[1:])
    return list(accumulate(rates, plus, initial=ZERO))


def tsv(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def angle_table():
    rows = [["task", "policy", "yaw_deg", "pitch_deg", "peak_deg", "goal_errors_deg"]]
    for name, (samples, targets) in ROOMS.items():
        for policy in POLICIES:
            path = camera(samples, policy)
            x, y = path[-1]
            errors = ",".join(str(distance(path[-1], t) / 5) for t in targets)
            rows.append([name, policy, x / 5, y / 5, max(map(distance, path)) / 5, errors])
    return tsv(rows)


def choose(rule, *, devices=None, choices=()):
    """Only pad receives physical identities. Only one and each receive seat choices."""
    if rule == "slot":
        return (1, 2)
    if rule == "pad":
        previous = {"A": 1, "B": 2}
        return tuple(previous[pad] for pad in devices)
    if rule == "defer":
        return None, None
    if rule == "one":
        (first,) = choices
        return (first, 3 - first) if first else (None, None)
    if rule == "each":
        a, b = choices
        if a == b:  # Two claims to one seat require a decision about sharing.
            return None, None
        return a, b
    raise ValueError(rule)


def test_doors(assignment):
    """For each connected source, observe release then pulse alone. Keep recipient order."""
    router = Router()
    former = [router.assign(i, i + 1) for i in range(2)]
    pending = []
    for old in former:
        router.deliver(router.sample(old, ZERO, False))
        pending.append(router.sample(old, NORTH, True))
    for old in reversed(former):
        router.retire(old)
    assigned = [router.assign(i, seat) if seat else None for i, seat in enumerate(assignment)]
    if any(router.deliver(packet) is not None for packet in pending):
        raise ValueError("An old door command survived reconnect")
    result = []
    for binding in assigned:
        held = router.deliver(router.sample(binding, NORTH, True))
        if binding is None:
            if held is not None:
                raise ValueError("Unassigned source controlled the game")
            result.append(None)
            continue
        if held != (binding.seat, ZERO, False):
            raise ValueError("A held command passed through assignment")
        router.deliver(router.sample(binding, ZERO, False))
        seat, move, press = router.deliver(router.sample(binding, NORTH, True))
        if move != NORTH or not press:
            raise ValueError("Lost the new movement or door press")
        result.append(seat)
    return tuple(result)


def letters(pair):
    return "".join("?" if n is None else str(n) for n in pair)


def seating_rows():
    for devices, swap in product(("AB", "BA"), (False, True)):
        goal = tuple(1 if (pad == "A") != swap else 2 for pad in devices)
        for rule in SEATING:
            choices = goal if rule == "each" else goal[:1] if rule == "one" else ()
            assignment = choose(rule, devices=devices if rule == "pad" else None, choices=choices)
            routed = test_doors(assignment)
            blocked = routed.count(None)
            right = sum(x == y for x, y in zip(goal, routed))
            opened = len(set(routed) - {None})
            yield (
                devices,
                "swap" if swap else "keep",
                rule,
                letters(goal),
                letters(routed),
                right,
                2 - blocked - right,
                blocked,
                opened,
                len(choices),
            )


def seat_table():
    return tsv(
        [
            [
                "return",
                "holders",
                "policy",
                "wanted",
                "received",
                "right",
                "wrong",
                "blocked",
                "doors_open",
                "choices",
            ],
            *seating_rows(),
        ]
    )


def survivor():
    """Only the first slot sends a fresh movement and press. The second was removed."""
    live = {0: (NORTH, True)}
    fallback = {seat: live.get(seat - 1, live[0]) for seat in (1, 2)}
    router = Router()
    routes = [router.assign(i, i + 1) for i in range(2)]
    for visit in routes:
        router.deliver(router.sample(visit, ZERO, False))
    pending = router.sample(routes[1], NORTH, True)
    router.retire(routes[1])
    if router.deliver(pending) is not None:
        raise ValueError("The door opened after removal")
    owned = {}
    for visit in routes:
        result = router.deliver(router.sample(visit, *live.get(visit.source, (None, None))))
        if result is not None:
            owned[result[0]] = result[1:]
    return fallback, owned
