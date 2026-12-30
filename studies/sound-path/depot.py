"""A public sign may be present without being reachable by the current query."""
from dataclasses import dataclass
from functools import lru_cache
from itertools import product
from math import gcd, isqrt

SIDES = ("west", "east")
LABELS = ("tickets", "repairs")
METHODS = ("nearest", "sector", "cycle", "overview", "kind")
LOOK = ((0, 1), (1, 0), (0, -1), (-1, 0))
START = (0, 0, 0)  # x, heading, slot of next report


@dataclass(frozen=True)
class World:
    mail: str
    service: str
    top: int = 0
    swap: int = 0

    def code(self):
        return f"{self.mail[0]}{self.service[0]}{self.top}{self.swap}"

    def signs(self, stacked):
        yield "C", self.service, 0, 2, 0
        for index, (name, side, sign) in enumerate(zip("AB", SIDES, (-1, 1))):
            tag = (self.swap >> index) & 1
            yield name + str(tag), ("mail" if self.mail == side else "freight"), 5 * sign, 0, 0
            if stacked:
                label = "mail" if self.top & (1 << index) else "freight"
                yield name + str(1 - tag), label, 3 * sign, 0, 4


@dataclass(frozen=True)
class Case:
    method: str
    radius: int
    walk: int
    goal: str = "mail"
    stacked: bool = False
    levels: bool = False
    distance: str = "exact"

    def name(self):
        hall = "stack" if self.stacked else "flat"
        level = "+floor" if self.levels else ""
        suffix = "" if self.distance == "exact" else "-" + self.distance
        return f"{hall}-{self.goal}-{self.method}{level}-{self.radius}-{self.walk}{suffix}"

    def worlds(self):
        bits = range(4) if self.stacked else (0,)
        return [World(*v) for v in product((*SIDES, "absent"), LABELS, bits, bits)]

    def readings(self, world, x, heading):
        """One tuple of public reports per request. Only cycling has multiple slots."""
        visible = []
        for tag, label, u, y, z in world.signs(self.stacked):
            dx = u - x
            d2 = dx * dx + y * y + z * z
            if d2 > self.radius**2 or (self.method == "ground" and z):
                continue
            if self.method in ("sector", "ground"):
                a, b = LOOK[heading]
                if a * dx + b * y < abs(b * dx - a * y):
                    continue
            if self.method == "kind" and label not in (("mail",) if self.goal == "mail" else LABELS):
                continue
            div = gcd(dx, y)
            bearing = (dx // div, y // div)
            floor = ("-upper" if z else "-lower") if self.levels else ""
            # The later sensitivity check leaves inclusion exact. For integer d²
            # the rounding boundary (n + 1/2)² = n² + n + 1/4 cannot be a tie.
            unit = isqrt(d2)
            unit += int(d2 > unit * unit + unit)
            distance = str(d2) if self.distance == "exact" else f"u{unit}"
            word = f"{tag}:{label}{floor}@{bearing[0]},{bearing[1]}/{distance}"
            visible.append((unit if self.distance == "order" else d2, tag, word))
        tokens = tuple(item[2] for item in sorted(visible))
        if self.method == "cycle" and tokens:
            return tuple((token,) for token in tokens)
        if self.method == "overview":
            return (tokens,)
        return (tokens[:1],)


class Search:
    """Hidden layouts are bits. A query partitions them by the exact response."""

    def __init__(self, case):
        self.case = case
        self.worlds = case.worlds()
        self.initial = (1 << len(self.worlds)) - 1
        headings = (0, 3, 1, 2) if case.method in ("sector", "ground") else (0,)
        xs = sorted(range(-case.walk, case.walk + 1), key=lambda x: (abs(x), x))
        self.slots = {}
        self.parts = {}
        self.words = {}
        self.answers = {}
        for i, world in enumerate(self.worlds):
            ans = getattr(world, case.goal)
            self.answers[ans] = self.answers.get(ans, 0) | (1 << i)
        for x, h in product(xs, headings):
            rows = [case.readings(world, x, h) for world in self.worlds]
            # Counts for the cycling list depend only on geometry here.
            size = len(rows[0])
            assert all(len(row) == size for row in rows)
            self.slots[x, h] = size
            for k in range(size):
                groups = {}
                words = tuple(row[k] for row in rows)
                for i, word in enumerate(words):
                    groups[word] = groups.get(word, 0) | (1 << i)
                self.parts[x, h, k] = groups
                self.words[x, h, k] = words

    def known(self, belief):
        return any(belief & subset == belief for subset in self.answers.values())

    def witness(self):
        # Identical replies even if we could choose any position and list slot for free.
        seen = {}
        for i, world in enumerate(self.worlds):
            signature = tuple(words[i] for words in self.words.values())
            j = seen.setdefault(signature, i)
            if getattr(world, self.case.goal) != getattr(self.worlds[j], self.case.goal):
                return j, i
        return None

    def strategy(self):
        """Branch at the next informative response. Charge for intervening commands."""
        policy = {}

        @lru_cache(None)
        def cost(belief, x, h, used):
            if self.known(belief):
                return abs(x)
            optimum = None
            for (u, v), size in self.slots.items():
                # Replaying a previously heard prefix cannot create information.
                first = used if (x, h) == (u, v) else 0
                start = walk(u - x) + ("", "R", "LL", "L")[(v - h) % 4]
                for slot in range(first, size):
                    subsets = [b & belief for b in self.parts[u, v, slot].values() if b & belief]
                    if len(subsets) == 1:
                        continue
                    step = start + "?" * (slot - first + 1)
                    value = len(step) + max(cost(b, u, v, slot + 1) for b in subsets)
                    if optimum is None or value < optimum:
                        optimum = value
                        policy[belief, x, h, used] = step, (u, v, slot + 1)
                    break
            assert optimum is not None
            return optimum

        optimum = cost(self.initial, *START)
        scripts = []
        for i in range(len(self.worlds)):
            commands, belief, state = "", self.initial, START
            while not self.known(belief):
                step, state = policy[(belief, *state)]
                commands += step
                x, h, used = state
                probe = x, h, used - 1
                belief &= self.parts[probe][self.words[probe][i]]
            scripts.append(commands + walk(-state[0]))
        assert max(map(len, scripts)) == optimum
        return optimum, scripts


def walk(delta):
    return ("e" if delta > 0 else "w") * abs(delta)
