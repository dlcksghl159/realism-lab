"""Follow-up. Keep the geometry and foreground masks. Change the rear address."""

from dataclasses import dataclass
from fractions import Fraction
from itertools import product

from geometry import Card, TILTS, sprite
from masks import PHASES, Patch, vote
from study import score


@dataclass(frozen=True)
class Address:
    space: str
    width: int
    phase: int = 0

    def states(self, support):
        """Front and middle always use the screen. Try both spaces on the rear."""
        if self.space == "screen":
            return (vote(x, y, x + self.phase, y, self.width) for x, y, _, _ in support)
        return (vote(x, y, i + self.phase, j, self.width) for x, y, i, j in support)


TREATMENTS = (
    Address("texel", 1),
    Address("texel", 2),
    Address("texel", 2, 1),
    Address("texel", 3),
    Address("screen", 1),
    Address("screen", 2),
    Address("screen", 2, 1),
)
DISTANCES = tuple(range(251, 712, 23))


def tally(states):
    counts = [0] * 8
    for q in states:
        counts[q] += 1
    return Patch(tuple(counts))


def slips():
    for shift, who in product(range(4), ("rear", "all")):
        d = shift if who == "all" else 0
        for address in TREATMENTS:
            if address.space != "screen":
                continue
            patch = tally(
                vote(x + d, y, x + shift + address.phase, y, address.width) for x, y in PHASES
            )
            yield dict(
                shift=shift,
                moved=who,
                p=address.width,
                phase=address.phase,
                rear=patch.counts[1],
                back=patch.counts[0],
                total=patch.total,
            )


def sprite_views(art, axis):
    for k in range(12):
        yield list(sprite(art, k if axis == 0 else 0, k if axis == 1 else 0))


def dolly_views(art, tilt):
    for z in DISTANCES:
        yield list(Card(z, tilt, 7).samples(art))


def trials(art):
    for axis in (0, 1):
        name = "sprite-x" if axis == 0 else "sprite-y"
        yield name, sprite_views(art, axis)
    for s in TILTS:
        name = {-3: "dolly-minus", 0: "dolly-flat", 3: "dolly-plus"}[s]
        yield name, dolly_views(art, s)


def followup(art):
    rows = []
    details = []
    for name, frames in trials(art):
        sprite_case = name.startswith("sprite")
        entries = {t: [] for t in TREATMENTS}
        changes = {t: 0 for t in TREATMENTS}
        previous = {}
        material = None
        for k, support in enumerate(frames):
            if sprite_case:
                # The sampler yields the same painted texels in the same order.
                ids = [(i, j) for _, _, i, j in support]
                if k and ids != material:
                    raise RuntimeError("Sprite pan lost or reordered samples")
                material = ids
            pose = dict(case=name, frame=k, n=len(support))
            for t in TREATMENTS:
                ids = list(t.states(support))
                entry = tally(ids)
                entries[t].append(entry)
                pose[f"{t.space}_{t.width}_{t.phase}"] = entry.counts[1]
                if sprite_case:
                    if k:
                        changes[t] += sum(
                            (a ^ b) & 1 for a, b in zip(previous[t], ids, strict=True)
                        )
                    previous[t] = ids
            details.append(pose)
        for t, group in entries.items():
            row = score(name, t.width, group)
            flips = "-"
            if sprite_case:
                flips = Fraction(100 * changes[t], (len(group) - 1) * len(material))
            rows.append(
                dict(
                    case=name,
                    space=t.space,
                    p=t.width,
                    phase=t.phase,
                    frames=len(group),
                    min_n=min(v.total for v in group),
                    max_n=max(v.total for v in group),
                    mean_pct=row["mean_pct"],
                    mae_pp=row["mae_pp"],
                    peak_pp=row["peak_pp"],
                    jump_pp=row["jump_pp"],
                    missing=row["rear_missing"],
                    changed_pct=flips,
                )
            )
    return {"address": rows, "poses": details, "origins": list(slips())}
