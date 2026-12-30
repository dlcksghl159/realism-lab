"""Recheck the choice by intersecting intervals at trial costs. No fitting code is imported."""

from math import cos, pi
from check import FACES, saved, make, prepare, depths, film


def compare(a, b):
    assert abs(float(a) - b) < 2e-6, (a, b)


def inspect(path, target, cases, base, travel, f, records):
    items = [c for c in cases if all(c[t] is not None for t in target)]
    groups = [[v] for v in items] + [items]
    assert len(records) == len(groups)
    for rows, result in zip(groups, records):
        assert result["path"] == path and result["brief"] == "+".join(target)
        assert result["frame"] == ("all" if len(rows) > 1 else rows[0]["frame"])
        assert int(result["poses"]) == len(rows)
        obs = {
            s["frame"] + "." + kind: (1 / s[kind], (0.5 if kind in target else 3) / (travel * f))
            for s in rows
            for kind in ("near", "far", *target)
        }

        def feasible(scale):
            lo = max(v - scale * w for v, w in obs.values())
            hi = min(v + scale * w for v, w in obs.values())
            return lo, hi

        def cost(rate):
            return max(abs(v - rate) / w for v, w in obs.values())

        lo, hi = feasible(1)
        if lo > hi:
            assert result["minDepth"] == result["maxDepth"] == "-"
        else:
            compare(result["minDepth"], 1 / hi)
            compare(result["maxDepth"], 1 / lo)
        # Do not use the maximum pair formula to estimate the optimum.
        left, right = 0, 16
        for _ in range(56):
            m = (left + right) / 2
            a, b = feasible(m)
            if a <= b:
                right = m
            else:
                left = m
        a, b = feasible(right)
        assert a <= b
        compare(result["depth"], 2 / (a + b))
        compare(result["bestRatio"], right)
        compare(result["frontRatio"], cost(1 / (base - 100)))
        fit = 0.5 * (1 / min(r["near"] for r in rows) + 1 / max(r["far"] for r in rows))
        compare(result["fieldRatio"], cost(fit))
        near, nWidth = obs[result["first"]]
        far, fWidth = obs[result["second"]]
        assert near > far
        compare(result["bestRatio"], (near - far) / (nWidth + fWidth))
        assert (near - nWidth > far + fWidth) == (lo > hi)
    return len(items), sum(r["minDepth"] != "-" for r in records[:-1])


def verify(full):
    raw = saved("depths")
    assert len(raw) == 661
    flowers = saved("flowers")
    results = saved("choice")
    assert len(results) == 480 + 480 + 181 + 160 + 4
    for name, n, eye, travel, expected in (
        ("motion", 480, FACES[0], 16, [(480, 362), (480, 252)]),
        ("arc", 181, (560, -64, 736, 0, 70, 3), 23, [(181, 0), (160, 0)]),
    ):
        part = [r for r in raw if r["path"] == name]
        assert len(part) == n
        for i, c in enumerate(part):
            assert c["frame"] == str(i)
            fold, turn = (
                film(i) if name == "motion" else (30 - 26 * cos(2 * pi * i / 180), -60 + i / 2)
            )
            compare(c["fold"], fold)
            compare(c["turn"], turn)
            rings = make(fold, *eye[4:])
            targets = {
                p[0]: eye[0] - p[3]
                for p, inside, ok in prepare(rings, eye, turn, True)
                if inside and ok
            }
            for k in ("rose", "bud4"):
                if k in targets:
                    compare(c[k], targets[k])
                    c[k] = targets[k]
                else:
                    assert c[k] == "-"
                    c[k] = None
            for k in ("near", "far"):
                c[k] = float(c[k])
                if name == "motion":
                    compare(c[k], float(flowers[2 * i][k]))
            if name == "arc" and (full or i % 30 == 0):
                low, high, _ = depths(prepare(rings, eye, turn, False), eye)
                compare(c["near"], low)
                compare(c["far"], high)
        for test, want in zip([("rose",), ("rose", "bud4")], expected):
            entries = [r for r in results if r["path"] == name and r["brief"] == "+".join(test)]
            size, hits = inspect(name, test, part, eye[0], travel, eye[2], entries)
            assert (size, hits) == want
            print(name, test, hits, "poses admit one plane out of", size)


if __name__ == "__main__":
    import sys

    verify("--full" in sys.argv)
