"""Search one or two rectangular reads. Each bit in a candidate set is a rectangle."""

from dataclasses import dataclass
from fractions import Fraction
from itertools import combinations
from math import prod

from hook import SIZE, SLOTS, legal, pixels, rectangles

GOALS = ("lead", "witness", "name", "finish")
KINDS = ("adaptive", "ordered", "batch")


def first_index(bits):
    if not bits:
        raise ValueError("No feasible test")
    return (bits & -bits).bit_length() - 1


def common(allowed):
    a, *rest = allowed
    return "".join(letter for letter in a if all(letter in options for options in rest))


@dataclass(frozen=True)
class Policy:
    goal: str
    kind: str
    root: int
    # Total pixels and requests summed across equally weighted calibration cases.
    area: int
    calls: int
    max_area: int
    max_calls: int
    ties: int

    def cost(self, setup=8, worst=False):
        if worst:
            return self.max_area + setup * self.max_calls
        return self.area + setup * self.calls


class Survey:
    def __init__(self, cases):
        self.cases = cases
        self.frames = [case.mask for case in cases]
        self.actions = [legal(m) for m in self.frames]
        self.tests = rectangles()
        self.masks = [q.mask for q in self.tests]
        self.all = (1 << len(self.tests)) - 1
        self.same_size = {}
        self.at = [0] * SIZE
        for i, (q, mask) in enumerate(zip(self.tests, self.masks)):
            bit = 1 << i
            self.same_size[q.area] = self.same_size.get(q.area, 0) | bit
            for cell in pixels(mask):
                self.at[cell] |= bit

        # The case set is small. Materialize the conflicts and the tests separating each one.
        pairs = {}
        self.conflicts = {"lead": [], "name": []}
        for i, j in combinations(range(len(cases)), 2):
            diff = self.frames[i] ^ self.frames[j]
            separate = self.touch(diff)
            pairs[i, j] = separate
            members = (1 << i) | (1 << j)
            if diff:
                self.conflicts["name"].append((members, separate))
            if not common([self.actions[i], self.actions[j]]):
                self.conflicts["lead"].append((members, separate))
        # With three slots, any empty intersection has an empty subfamily of size <= 3.
        # 'No room' is exclusive, so any conflict containing it already has a bad pair.
        for i, j, k in combinations(range(len(cases)), 3):
            a, b, c = (set(self.actions[h]) for h in (i, j, k))
            if a & b and b & c and c & a and not a & b & c:
                members = (1 << i) | (1 << j) | (1 << k)
                self.conflicts["lead"].append((members, pairs[i, j] | pairs[i, k]))
        self.cache = {}

    def touch(self, mask):
        hits = 0
        for p in pixels(mask):
            hits |= self.at[p]
        return hits

    def cover(self, mask):
        hits = self.all
        for p in pixels(mask):
            hits &= self.at[p]
        return hits

    def separate(self, group, goal):
        """-1 means no follow-up. Otherwise return all allowed second reads."""
        key = goal, group
        if key not in self.cache:
            candidates = -1
            for members, separate in self.conflicts[goal]:
                if members & group == members:
                    candidates &= separate
            self.cache[key] = candidates
        return self.cache[key]

    def witness(self, group, seen, full):
        # Every member has the same seen pixels. A direct proof for one applies to all.
        i = first_index(group)
        if any(not s & ~seen and not s & self.frames[i] for s in SLOTS.values()):
            return -1
        if all(s & seen & self.frames[i] for s in SLOTS.values()):
            return -1
        allowed = self.all
        for j in pixels(group):
            if self.actions[j] == "X":
                for s in SLOTS.values():
                    if not s & seen & self.frames[j]:
                        allowed &= self.touch(s & self.frames[j])
            else:
                any_slot = 0
                for label in self.actions[j]:
                    any_slot |= full[label]
                allowed &= any_slot
        return allowed

    def options(self, root, goal):
        """First read by outcome, each with a group of cases and a set of second reads."""
        seen = self.masks[root]
        groups = {}
        for i, frame in enumerate(self.frames):
            key = frame & seen
            groups[key] = groups.get(key, 0) | (1 << i)
        if goal == "witness":
            full = {label: self.cover(s & ~seen) for label, s in SLOTS.items()}
            return [(g, self.witness(g, seen, full)) for g in groups.values()]
        if goal == "finish":
            result = []
            for occupied, g in groups.items():
                available = [slot for slot in SLOTS.values() if not slot & occupied]
                done = not available or any(slot & ~seen == 0 for slot in available)
                result.append((g, -1 if done else self.cover(sum(available) & ~seen)))
            return result
        return [(g, self.separate(g, goal)) for g in groups.values()]

    def choose(self, candidates):
        i = first_index(candidates)
        area = self.tests[i].area
        return i, area, (self.same_size[area] & candidates).bit_count()

    def policies(self, goal):
        n = len(self.cases)
        for root, r in enumerate(self.tests):
            need = [(g, valid) for g, valid in self.options(root, goal) if valid != -1]
            follow = self.all
            for _, valid in need:
                follow &= valid
            if goal == "finish":
                # An unlisted first result can leave every partially seen slot unresolved.
                follow &= self.cover(sum(SLOTS.values()) & ~self.masks[root])
            # A full rectangular crop is always feasible, even on a difficult branch.
            extra = [(*self.choose(valid)[1:], g.bit_count()) for g, valid in need]
            area = n * r.area + sum(a * k for a, _, k in extra)
            calls = n + sum(k for _, _, k in extra)
            largest = r.area + max((a for a, _, _ in extra), default=0)
            ties = prod(k for _, k, _ in extra)
            yield Policy(goal, "adaptive", root, area, calls, largest, 1 + int(bool(need)), ties)
            more, ties = self.choose(follow)[1:] if need else (0, 1)
            ordered = n * r.area + more * (calls - n)
            yield Policy(
                goal, "ordered", root, ordered, calls, r.area + more, 1 + int(bool(need)), ties
            )
            calls = 1 + int(bool(need))
            yield Policy(
                goal, "batch", root, n * (r.area + more), n * calls, r.area + more, calls, ties
            )


def best(rows, setup=8, worst=False):
    cost = min(row.cost(setup, worst) for row in rows)
    return [row for row in rows if row.cost(setup, worst) == cost]


def breaks(rows):
    """Lower envelope of affine costs. Preserve every tie on the boundary."""
    intercept = {}
    for p in rows:
        if p.calls not in intercept or p.area < intercept[p.calls]:
            intercept[p.calls] = p.area
    points = {Fraction(0)}
    for (a, b), (c, d) in combinations(intercept.items(), 2):
        s = Fraction(d - b, a - c)
        if s >= 0 and all(a * s + b <= m * s + k for m, k in intercept.items()):
            points.add(s)
    return sorted(points)
