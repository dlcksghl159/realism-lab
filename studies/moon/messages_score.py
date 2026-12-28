"""Controlled HUD crowding fixtures. Use circular touch targets and a centre reserve."""

from collections import Counter
from itertools import combinations, product
from math import hypot
from menus_score import SCREENS, compare

ROUND = {"stick", "bell", "quiet", "use"}


def rect(el):
    _, x, y, w, h = el
    assert w > 0 and h > 0
    return x / 64, y / 64, (x + w) / 64, (y + h) / 64


def conflict(a, b):
    x, y, u, v = rect(a)
    i, j, k, bottom = rect(b)
    if a[0] in ROUND and b[0] in ROUND:
        return hypot(x + u - i - k, y + v - j - bottom) < u - x + k - i - 2
    return min(u, k) - max(x, i) > 1 and min(v, bottom) - max(y, j) > 1


def issues(r):
    w, h = r["size"]
    for el in r["items"]:
        x, y, u, v = rect(el)
        if x < -1 or y < -1 or u > w + 1 or v > h + 1:
            yield el[0] + " frame"
        if x < w * 0.53 and u > w * 0.47 and y < h * 0.575 and v > h * 0.425:
            yield el[0] + " centre"
    for a, b in combinations(r["items"], 2):
        if conflict(a, b):
            yield a[0] + " vs " + b[0]


def score(rows):
    expected = set(
        product(
            SCREENS,
            (False, True),
            ["keys", "touch", "pad"],
            ["start", "warn", "both", "lock", "grace", "tour"],
        )
    )
    problems, devices = Counter(), Counter()
    total = bad = 0
    for r in rows:
        key = tuple(r["size"]), r["large"], r["device"], r["kind"]
        expected.remove(key)
        controls = {item[0] for item in r["items"]}
        assert {"map", "photo", "pause"} <= controls
        if r["kind"] == "tour":
            assert "watch" in controls
        elif r["device"] == "touch":
            assert ROUND <= controls
        else:
            assert "keys" in controls
        assert ("action" in controls) == (r["kind"] in ("both", "lock"))
        assert ("cue" in controls) == (r["kind"] in ("start", "grace"))
        assert ("warning" in controls) == (r["kind"] in ("warn", "both", "grace", "tour"))
        assert ("caption" in controls) == (r["kind"] != "start")
        total += len(r["items"])
        findings = list(issues(r))
        problems.update(findings)
        if findings:
            bad += 1
            devices[r["device"]] += 1
    assert not expected
    return dict(cases=len(rows), targets=total, flagged=bad, devices=devices, conflicts=problems)


if __name__ == "__main__":
    for version, result in compare("messages", score, "hudCases").items():
        print(version, result)
        if version != "initial":
            assert result["flagged"] == 0
