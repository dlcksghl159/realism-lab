"""Freeze tests and recommendations on known views, then run only the requested reads."""

from collections import defaultdict
from dataclasses import dataclass
from itertools import product

from hook import H, REQUEST, SLOTS, W, Rect, legal, pixels, raster, witnessed
from plans import common


def letters(payload):
    return "".join(map(str, payload)) if payload is not None else "-"


def remainder(occupied, seen):
    """The least second rectangle that can finish any completion of this reading."""
    if witnessed(occupied, seen):
        return None
    slots = sum(s for s in SLOTS.values() if not s & occupied)
    rows, cols = zip(*(divmod(i, W) for i in pixels(slots & ~seen)))
    return Rect(min(cols), min(rows), max(cols) - min(cols) + 1, max(rows) - min(rows) + 1)


@dataclass(frozen=True)
class Tree:
    goal: str
    first: Rect
    second: dict[bytes, Rect | None]
    answers: dict[tuple[bytes, bytes | None], str]

    def read(self, archive, *, trace=None):
        """A new case can consult only the bytes requested by this tree."""
        seen, occupied, fee = 0, 0, 0

        def ask(rect):
            nonlocal seen, occupied, fee
            header, reply = rect.read(archive)
            fee += len(header) + len(reply)
            if trace is not None:
                trace.append(f"{rect.label()} gives {letters(reply)}")
            for i, value in zip(pixels(rect.mask), reply, strict=True):
                seen |= 1 << i
                if value:
                    occupied |= 1 << i
            return reply

        a = ask(self.first)
        next_rect = remainder(occupied, seen) if self.goal == "finish" else self.second.get(a)
        b = ask(next_rect) if next_rect else None
        if self.goal in ("witness", "finish"):
            decision = witnessed(occupied, seen)[:1] or "?"
        else:
            decision = self.answers.get((a, b), "?")
        return decision, a, b, fee


def trees(survey, plan):
    """All cheapest follow-ups for one adaptive root. Break final action ties in slot order."""
    first = survey.tests[plan.root]
    groups = survey.options(plan.root, plan.goal)
    if plan.kind != "adaptive" or plan.goal == "name":
        raise ValueError("This replay needs an adaptive placement policy")
    choices = []
    for group, options in groups:
        if options == -1:
            choices.append([None])
        else:
            _, area, _ = survey.choose(options)
            choices.append([survey.tests[i] for i in pixels(options & survey.same_size[area])])
    for sequence in product(*choices):
        follow = {}
        by_outcome = defaultdict(list)
        for (group, _), second in zip(groups, sequence, strict=True):
            for i in pixels(group):
                frame = raster(survey.frames[i])
                a = first.read(frame)[1]
                follow[a] = second
                b = second.read(frame)[1] if second else None
                by_outcome[a, b].append(survey.actions[i])
        answers = {}
        for key, allowed in by_outcome.items():
            if plan.goal == "lead":
                answers[key] = common(allowed)[0]
        yield Tree(plan.goal, first, follow, answers)


def branches(cases, tree):
    routes = defaultdict(list)
    for c in cases:
        choice, a, b, fee = tree.read(raster(c.mask))
        if choice not in legal(c.mask):
            raise ValueError((c.id, choice))
        routes[a, b, choice, fee].append(c.id)
    for (a, b, choice, fee), ids in routes.items():
        second = tree.second[a]
        yield (
            tree.goal,
            tree.first.label(),
            letters(a),
            second.label() if second else "-",
            letters(b),
            choice,
            fee,
            ",".join(ids),
        )


def local(archive, all_slots):
    """Alternative endpoints for the same mask. Count logical source reads only."""
    header = REQUEST.pack(0, 0, W, H)
    flags = touches = 0
    for i, slot in enumerate(SLOTS.values()):
        clear = True
        for p in pixels(slot):
            touches += 1
            if archive[p]:
                clear = False
                if not all_slots:
                    break
        if clear:
            flags |= 1 << i
            if not all_slots:
                break
    reply = bytes([flags])
    answer = "".join(c for i, c in enumerate(SLOTS) if reply[0] & (1 << i)) or "X"
    return answer, touches, len(header) + len(reply)
