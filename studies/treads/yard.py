"""Analytic contacts for a straight kiln lane. Distances in cm and time in 50 ms ticks."""
from dataclasses import dataclass
from itertools import product
from typing import NamedTuple

TICKS = 20
PITCH = 20
CELLS = 35
LIMIT = 40
MODES = ("life", "timer", "travel", "lugs", "position", "both")
# End of each leg as (time, road station). A stationary leg produces no samples.
RUNS = {
    "steady": ((70, 700),),
    "slow": ((140, 700),),
    "wait": ((16, 160), (56, 160), (110, 700)),
    "reverse": ((20, 200), (30, 100), (90, 700)),
}


@dataclass(frozen=True)
class Shot:
    run: str
    mode: str
    dose: int
    source: str = "full"
    store: str = "age"

    def life(self):
        if self.store != "age":
            return 12 * TICKS
        return 4 * TICKS * (self.dose if self.mode in ("life", "both") else 1)

    def key(self):
        return f"{self.run}-{self.mode}-{self.dose}-{self.source}-{self.store}"


class Hit(NamedTuple):
    time: int
    row: int
    lane: int
    path: int
    left: int
    born: bool

    def key(self):
        return self.row, self.lane


def cases(phase):
    if phase == "yard":
        for run, mode, dose in product(RUNS, MODES, (1, 2, 3)):
            yield Shot(run, mode, dose)
        for mode in MODES:
            yield Shot("steady", mode, 3, "dry")
    elif phase == "space":
        for run, mode, store in product(("steady", "reverse"), ("travel", "lugs", "position"),
                                        ("open", "fifo", "cells")):
            yield Shot(run, mode, 3, "full", store)
    elif phase == "strip":
        for mode, dose in product(("travel", "lugs"), (1, 2, 3)):
            yield Shot("steady", mode, dose, "strip")
    else:
        raise ValueError(phase)


def pickup(shot):
    # The entry turn lies wholly before t=0. The short patch only touches the upper tire.
    start = {"full": -10, "dry": 0, "strip": -3}[shot.source]
    wheel = [[0] * 10 for _ in range(2)]
    for cell in range(start, 0):
        for lane in range(1 if shot.source == "strip" else 2):
            wheel[lane][cell % 10] = shot.dose
    return wheel


def contacts(run):
    t0 = x0 = accumulated = 0
    for t1, x1 in RUNS[run]:
        delta = abs(x1 - x0)
        cells = range(min(x0, x1) // PITCH, max(x0, x1) // PITCH)
        for cell in cells if x1 > x0 else reversed(cells):
            leg = abs(PITCH * cell + PITCH // 2 - x0)
            ticks, remainder = divmod(leg * (t1 - t0), delta)
            assert not remainder
            yield t0 + ticks, cell, accumulated + leg
        t0, x0, accumulated = t1, x1, accumulated + delta


def generate(shot):
    wheel = pickup(shot)
    for time, row, path in contacts(shot.run):
        for lane in range(2):
            slot = row % 10
            if shot.mode == "lugs":
                left = wheel[lane][slot]
                if left:
                    wheel[lane][slot] -= 1
            elif not any(wheel[lane]):
                left = 0
            elif shot.mode == "timer":
                left = max(0, shot.dose * TICKS - time)
            else:
                supply = 200 if shot.mode == "life" else 200 * shot.dose
                cost = row * PITCH + PITCH // 2 if shot.mode == "position" else path
                left = max(0, supply - cost)
            yield Hit(time, row, lane, path, left, left > 0)


def records(shot, hits, now):
    """Run the store forward. Retirement is distinct from refusing a new stamp."""
    active = []
    retired = {}
    peak = 0
    for hit in hits:
        if hit.time > now:
            break
        if not hit.born:
            continue
        while active and active[0].time + shot.life() <= hit.time:
            old = active.pop(0)
            retired[old] = (old.time + shot.life(), "fade")
        if shot.store == "cells":
            prior = next((old for old in active if old.key() == hit.key()), None)
            if prior:
                active.remove(prior)
                retired[prior] = (hit.time, "rewrite")
        if shot.store in ("fifo", "cells") and len(active) == LIMIT:
            retired[active.pop(0)] = (hit.time, "limit")
        active.append(hit)
        peak = max(peak, len(active))
    for hit in active:
        retired[hit] = (hit.time + shot.life(), "fade")
    return [h for h in active if retired[h][0] > now], retired, peak


def opacity(shot, stamp, now):
    return max(0, min(TICKS, shot.life() + stamp.time - now))


def newest(shot, hits, now):
    """Rebuild independently by reading newest to oldest. Equal lifetimes per shot."""
    painted = {}
    count = 0
    for hit in reversed(hits):
        if not hit.born or hit.time > now:
            continue
        alpha = opacity(shot, hit, now)
        if not alpha:
            break
        if hit.key() not in painted:
            painted[hit.key()] = alpha
        elif shot.store == "cells":
            continue
        count += 1
        if shot.store in ("fifo", "cells") and count >= LIMIT:
            break
    return painted
