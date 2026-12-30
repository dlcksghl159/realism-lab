"""Recompute the small public tables from generated captures and read back each intervention."""

from collections import defaultdict
from fractions import Fraction
from itertools import chain

from hook import BADGES, DOTS, REQUEST, Rect, capture, legal, raster
from plans import GOALS, KINDS, best
from readout import branches, letters, local, trees

FEE = REQUEST.size


def table(header, rows):
    return "\n".join("\t".join(map(str, row)) for row in chain([header.split()], rows)) + "\n"


def samples(cases):
    probes = {
        "dot": Rect(7, 4, 1, 1),
        "port": Rect(0, 7, 1, 1),
        "row": Rect(6, 8, 9, 1),
        "top": BADGES[1],
    }
    yield "case", "weight", "actions", *probes
    yield "cost", "", "", *(q.area for q in probes.values())
    for c in cases:
        replies = [q.read(raster(c.mask))[1] for q in probes.values()]
        yield c.id, 1, ",".join(legal(c.mask)), *map(letters, replies)


def menu(cases):
    return "\n".join("\t".join(map(str, row)) for row in samples(cases)) + "\n"


def interventions(cases):
    for c in cases:
        per_view = [
            tuple(badge.read(raster(frame))[1].count(1) for frame in c.frames) for badge in BADGES
        ]
        yield c.id, *("/".join(map(str, counts)) for counts in per_view), *c.overlaps, legal(c.mask)


def lower_envelope(rows):
    """Every tied solution has a closed setup interval, sometimes just a single point."""
    lines = defaultdict(list)
    for p in rows:
        lines[p.calls, p.area].append(p)
    low = {}
    for slope, intercept in lines:
        low[slope] = min(intercept, low.get(slope, intercept))
    segments = []
    for a, b in low.items():
        left, right = Fraction(0), None
        for c, d in low.items():
            if c == a:
                continue
            s = Fraction(d - b, a - c)
            if a < c:
                left = max(left, s)
            elif right is None or s < right:
                right = s
        if right is None or right >= left:
            segments.append((left, right, lines[a, b]))
    return sorted(segments, key=lambda x: (x[0], -x[2][0].calls))


def frontiers(survey, policies):
    for (g, k), rows in policies.items():
        for start, stop, ties in lower_envelope(rows):
            p = ties[0]
            yield (
                g,
                k,
                start,
                "inf" if stop is None else stop,
                p.area,
                p.calls,
                len(ties),
                sum(t.ties for t in ties),
                survey.tests[p.root].label(),
            )


def prices(survey, policies):
    n = len(survey.frames)
    for (g, k), rows in policies.items():
        top = best(rows, FEE)
        p = top[0]
        peak = min(q.cost(FEE, True) for q in rows)
        yield (
            g,
            k,
            survey.tests[p.root].label(),
            len(top),
            sum(q.ties for q in top),
            p.area,
            p.calls,
            Fraction(p.cost(FEE), n),
            p.cost(FEE, True),
            peak,
        )


def solve(survey):
    plans = {(g, k): [] for g in GOALS for k in KINDS}
    for goal in GOALS:
        for p in survey.policies(goal):
            plans[p.goal, p.kind].append(p)
    return plans


def choices(survey, policies):
    result = {}
    for g in ("lead", "witness", "finish"):
        rows = best(policies[g, "adaptive"], FEE)
        result[g] = [tree for p in rows for tree in trees(survey, p)]
    return result


def initial(survey, policies, routes):
    yield "menu.tsv", menu(survey.cases)
    yield (
        "cases.tsv",
        table(
            "case center_views T_views L_views R_views center T L R try",
            interventions(survey.cases),
        ),
    )
    yield (
        "frozen.tsv",
        table(
            "goal first reply second reply2 try bytes cases",
            chain.from_iterable(branches(survey.cases, routes[g][0]) for g in ("lead", "witness")),
        ),
    )
    yield (
        "costs.tsv",
        table(
            "goal policy first roots plans pixels calls mean peak min_peak",
            prices(survey, policies),
        ),
    )
    yield (
        "setup.tsv",
        table(
            "goal policy from through pixels calls roots plans first", frontiers(survey, policies)
        ),
    )


def challenges(cases):
    yield "original", [c.mask for c in cases]
    yield "wide", [c.mask for c in capture(5)]
    yield "dot", [c.mask | 1 << i for c in cases for i in DOTS]
    yield "middle", [c.frames[1] for c in cases]


def compare(cases, routes):
    for change, archive in challenges(cases):
        truth = [c.mask for c in cases] if change == "middle" else archive
        items = [(raster(m), legal(m), legal(t)) for m, t in zip(archive, truth, strict=True)]
        for goal in ("lead", "witness", "finish", "flags", "first"):
            for j, tree in enumerate(routes.get(goal, [None])):
                if j and change == "middle":
                    continue
                clear = none = wrong = unanswered = fee = total = biggest = 0
                for frame, recorded, allowed in items:
                    if tree:
                        answer, a, b, n = tree.read(frame)
                        touched = len(a) + len(b or b"")
                    else:
                        answer, touched, n = local(frame, goal == "flags")
                        if goal == "flags" and answer != recorded:
                            raise ValueError(("flags", answer, recorded))
                        answer = answer[0]
                    if answer == "?":
                        unanswered += 1
                    elif answer not in allowed:
                        wrong += 1
                    elif answer == "X":
                        none += 1
                    else:
                        clear += 1
                    fee += n
                    total += touched
                    biggest = max(biggest, touched)
                yield (
                    change,
                    goal,
                    j,
                    len(items),
                    clear,
                    none,
                    wrong,
                    unanswered,
                    fee,
                    total,
                    biggest,
                )


def pressure(cases, routes):
    return table(
        "set goal variant cases clear none wrong unknown bytes inspected max_inspected",
        compare(cases, routes),
    )
