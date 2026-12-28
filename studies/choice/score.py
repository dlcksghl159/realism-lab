"""Independently reproduce picking policies on the published polygons.

No browser or node dependencies. --full rebuilds all points including both orderings.
"""

import argparse
from collections import defaultdict
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
RADII = (0, 4, 8, 12, 16, 24)
METHODS = ("direct", "centre-16", "lead8-16")
PROBES = ((1, 2), (4, 2), (4, 20))
FIELDS = "right wrong miss blank trigger blocked leaks overridden lost rescued stillWrong unstable".split()
RULES = ["direct"] + [
    f"{k}-{r}"
    for r in (4, 8, 12, 16)
    for k in ("first", "guard", "centre", "edge", "lead2", "lead4", "lead6", "lead8")
]


def shape(row):
    """Build a point distance independently, with an explicit centre and inner point."""
    if "box" in row:
        x, y, X, Y, r = row["box"]
        c = complex((X + x) / 2, (Y + y) / 2)
        a = complex(X, c.imag)

        def d(p):
            # Project onto the inset rectangle and subtract the corner radius.
            q = complex(max(x + r, min(X - r, p.real)), max(y + r, min(Y - r, p.imag)))
            return max(0, abs(p - q) - r)
    elif "disk" in row:
        x, y, r = row["disk"]
        c = complex(x, y)
        a = c + r

        def d(p):
            return max(0, abs(p - c) - r)
    else:
        v = [complex(x, y) for x, y in row["polygon"]]
        edges = list(zip(v, v[1:] + v[:1]))
        c = sum(v) / len(v)
        a = (v[1] + v[2]) / 2

        def d(p):
            # Fixtures are convex. Rotate each edge onto the real axis and
            # compare the origin with the finite interval and its supporting line.
            z = [(p - u) / (w - u) for u, w in edges]
            if all(t.imag >= 0 for t in z) or all(t.imag <= 0 for t in z):
                return 0
            return min(abs(t - max(0, min(1, t.real))) * abs(w - u) for t, (u, w) in zip(z, edges))

    return row["id"], c, c * 0.2 + a * 0.8, d


def intent(shapes):
    n = 0
    for id_, central, offset, _ in shapes:
        if id_ is None:
            continue
        for p in (central, offset):
            assert next(k for k, _, _, dist in shapes if dist(p) < 1e-9) == id_
            for radius in RADII:
                for j in range(16 if radius else 1):
                    q = p + radius * complex(math.cos(j * math.pi / 8), math.sin(j * math.pi / 8))
                    if 0 <= q.real < 360 and 0 <= q.imag < 270:
                        yield id_, radius, q
                    else:
                        n += 1
    yield "outside", n, None
    for y in range(2, 270, 4):
        for x in range(0, 360, 4):
            p = complex(x + 0.5, y + 0.5)
            edges = [(k, d(p)) for k, _, _, d in shapes]
            choice = next((k for k, d in edges if d <= 1e-9), False)
            if choice is None:
                yield "block", 0, p
            elif choice is False and min(d for k, d in edges if k is not None) <= 16:
                yield "blank", 0, p


def outcomes(shapes, p):
    hits = [(k, d(p), abs(p - c)) for k, c, _, d in shapes]
    active = [h for h in hits if h[0] is not None]
    reverse = [h if h[0] is None else active.pop() for h in hits]
    order = sorted(hits, key=lambda h: h[1])
    key, gap, _ = order[0]
    direct = key if gap <= 1e-9 else None
    margin = min(d for k, d, _ in hits if k != key) - gap
    yield "direct", direct, False
    for r in (4, 8, 12, 16):
        valid = [h for h in hits if h[1] <= r + 1e-9]
        first = valid[0][0] if valid else None
        rev = next((k for k, d, _ in reverse if d <= r + 1e-9), None)
        exact = gap <= 1e-9
        if exact and direct is None:
            first = rev = None
        yield f"first-{r}", first, first != rev
        yield f"guard-{r}", direct if exact else first, not exact and first != rev
        centre = None
        if valid:
            m = min(t[2] for t in valid)
            choices = {k for k, _, d in valid if d <= m + 1e-9}
            if len(choices) == 1:
                centre = choices.pop()
        yield f"centre-{r}", direct if exact else centre, False
        for lead in (0, 2, 4, 6, 8):
            prefix = "lead" + str(lead) if lead else "edge"
            pick = key if exact or (gap <= r + 1e-9 and margin > lead + 1e-9) else None
            yield f"{prefix}-{r}", pick, False


def replay(record):
    shapes = [shape(r) for r in record["list"]]
    stats = {k: {**dict.fromkeys(FIELDS, 0), "offsets": [[0] * 3 for _ in RADII]} for k in RULES}
    n = 0
    for requested, radius, p in intent(shapes):
        if requested == "outside":
            assert record["skipped"] == dict(outside=radius, hidden=0)
            continue
        n += 1
        for name, result, unstable in outcomes(shapes, p):
            if name == "direct":
                direct = result
            r = stats[name]
            r["unstable"] += unstable
            if direct is not None and result != direct:
                r["overridden"] += 1
                r[
                    "lost"
                    if requested == direct
                    else "rescued"
                    if requested == result
                    else "stillWrong"
                ] += 1
            if requested == "block":
                r["blocked"] += 1
                r["leaks"] += result is not None
            elif requested == "blank":
                r["blank"] += 1
                r["trigger"] += result is not None
            else:
                key = "right" if result == requested else "miss" if result is None else "wrong"
                r[key] += 1
                r["offsets"][RADII.index(radius)][FIELDS.index(key)] += 1
    assert record["cases"] == n
    for k, observed in stats.items():
        expected = record["counts"][k]
        if observed != expected:
            print(k, {f: (observed[f], expected[f]) for f in FIELDS if observed[f] != expected[f]})
            raise AssertionError(f"Recomputed totals disagree for {k}")


def summarize(records):
    combined = defaultdict(lambda: defaultdict(int))
    for record in records.values():
        assert set(record["counts"]) == set(RULES)
        for name, r in record["counts"].items():
            assert r["right"] + r["wrong"] + r["miss"] + r["blank"] + r["blocked"] == record["cases"]
            assert [sum(c) for c in zip(*r["offsets"])] == [r[k] for k in FIELDS[:3]]
            assert 0 <= r["trigger"] <= r["blank"] and not r["leaks"]
            assert r["overridden"] == r["lost"] + r["rescued"] + r["stillWrong"]
            if not name.startswith("first-"):
                assert not r["overridden"]
            if not name.startswith(("first-", "guard-")):
                assert not r["unstable"]
            for k in FIELDS:
                combined[name][k] += r[k]
    return combined


def cost(row, w, b):
    return (
        100 * (row["miss"] + w * row["wrong"]) / (row["right"] + row["wrong"] + row["miss"])
        + b * w * row["trigger"] / row["blank"]
    )


def sensitivity(rows, totals, split, report):
    new = split == "transfer"
    expected_original = ("direct", "first-16", "centre-16", "lead8-16")
    first = totals["first-16"]
    guard = totals["guard-16"]
    assert tuple(first[k] for k in ("overridden", "lost", "rescued", "stillWrong")) == (
        (5093, 3245, 1054, 794) if new else (799, 632, 141, 26)
    )
    assert guard["unstable"] == (12057 if new else 3698)
    old = json.loads((HERE / (split + "-initial.json")).read_bytes())["records"]
    for key, r in rows.items():
        assert all(r[f] == old[key][f] for f in ("list", "cases", "skipped"))
    for group in ["all", "pins", "slots", "tilt", *rows]:

        def collect(batch):
            pool = summarize(
                {k: v for k, v in batch.items() if group == "all" or k.startswith(group)}
            )
            return {k: r for k, r in pool.items() if not (r["overridden"] or r["unstable"])}

        a, b = collect(old), collect(rows)
        for w in (1, 4, 16):
            for j in (0, 2, 20):
                assert min(a, key=lambda k: (cost(a[k], w, j), k)) == min(
                    b, key=lambda k: (cost(b[k], w, j), k)
                )
    if report:
        for k in expected_original:
            r = totals[k]
            print(split, k, *(r[f] for f in FIELDS))
    if not new:
        return
    cases = {key: r["counts"] for key, r in rows.items()}
    for w, b, wins in [(1, 2, (0, 9, 0)), (4, 2, (3, 1, 5)), (4, 20, (9, 0, 0)), (16, 2, (8, 0, 1))]:
        table = [[cost(r[k], w, b) for k in METHODS] for r in cases.values()]
        observed = [row.index(min(row)) for row in table]
        assert tuple(observed.count(i) for i in range(3)) == wins
        if report:
            print("per layout", w, b, dict(zip(cases, [METHODS[i] for i in observed])))
            print("unweighted", w, b, [round(sum(t) / len(t), 3) for t in zip(*table)])
    lead = totals[METHODS[-1]]
    threshold = (
        (cost(totals["direct"], 4, 0) - cost(lead, 4, 0)) * lead["blank"] / (4 * lead["trigger"])
    )
    assert round(threshold, 2) == 4.12
    assert round(cost(totals["lead8-12"], 4, 2), 2) == 59.31
    if report:
        print(
            "break even", round(threshold, 4), "alternate", round(cost(totals["lead8-12"], 4, 2), 4)
        )


def inspect(split, full, report):
    data = json.loads((HERE / (split + ".json")).read_bytes())
    assert (data["width"], data["height"]) == (360, 270)
    rows = data["records"]
    if full:
        for key, r in rows.items():
            print("Checking", key, flush=True)
            replay(r)
    totals = summarize(rows)
    sensitivity(rows, totals, split, report)
    checks = (
        [(6059, 287, 3514, 0), (8824, 823, 213, 5747), (7914, 395, 1551, 3650)]
        if split == "pilot"
        else [(17709, 2392, 9707, 0), (24683, 4620, 505, 15809), (21971, 2815, 5022, 9881)]
    )
    for name, ref in zip(METHODS, checks):
        assert tuple(totals[name][k] for k in ("right", "wrong", "miss", "trigger")) == ref
    for key in ("all", "pins", "slots", "tilt"):
        pool = (
            totals
            if key == "all"
            else summarize({k: v for k, v in rows.items() if k.startswith(key)})
        )
        eligible = [
            k for k, r in pool.items() if not (r["leaks"] or r["overridden"] or r["unstable"])
        ]
        for w in (1, 4, 16):
            for b in (0, 2, 20):
                values = [cost(pool[k], w, b) for k in METHODS]
                winner = min(METHODS, key=lambda k: cost(pool[k], w, b))
                if (w, b) in PROBES and (split == "transfer" or key == "all"):
                    assert winner == ["centre-16", "lead8-16", "direct"][PROBES.index((w, b))]
                if report:
                    print(
                        split,
                        key,
                        w,
                        b,
                        *[round(v, 3) for v in values],
                        winner,
                        min(eligible, key=lambda k: cost(pool[k], w, b)),
                    )
    print(
        split,
        len(rows),
        "layouts",
        sum(r["cases"] for r in rows.values()),
        "points",
        len(totals),
        "policies",
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--full", action="store_true")
    p.add_argument("--report", action="store_true")
    args = p.parse_args()
    for batch in ("pilot", "transfer"):
        inspect(batch, args.full, args.report)
