"""Rebuild the interruption table offline and check selected turns by RK4."""

from itertools import product
from math import exp, isclose
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent


def closed(x, v, goal, w, t):
    # Position measured from the goal. Solve the repeated-root equation.
    decay = exp(-w * t)
    e = (x - goal) * decay
    j = v * decay + w * e
    return goal + (e + t * j), v * decay - w * t * j


def rk(x, v, goal, w, t):
    # Integrate the physical ODE directly for the worked examples.
    h = t / 2048

    def rhs(y, s):
        return s, w * w * (goal - y) - 2 * w * s

    for _ in range(2048):
        a, b = rhs(x, v)
        c, d = rhs(x + a * h / 2, v + b * h / 2)
        e, f = rhs(x + c * h / 2, v + d * h / 2)
        g, i = rhs(x + e * h, v + f * h)
        x += h * (a + 2 * (c + e) + g) / 6
        v += h * (b + 2 * (d + f) + i) / 6
    return x, v


def distance(x, v, goal, w):
    # The sole possible turning point solves v(t)=0.
    change = w * (w * (x - goal) + v)
    if v * change <= 0:
        return 0
    extreme = closed(x, v, goal, w, v / change)[0]
    return max(0, min(x, goal) - extreme, extreme - max(x, goal))


def scalars(policy):
    d, cut = [], []
    cases = product(
        [8, 12, 16, 20, 26, 32],
        [8, 16, 24, 32, 40, 56, 80, 112, 144, 192, 256, 352],
        [-240, -96, 0, 48, 96, 144, 192, 288, 336, 480],
        [-1, 1],
    )
    for w, ms, g, sign in cases:
        goal = sign * g
        x, v = closed(0, 0, sign * 240, w, ms / 1000)
        speed = {"carry": v, "reset": 0.0, "limit": sorted((0, v, w * (goal - x)))[1]}[
            policy
        ]
        d.append(distance(x, speed, goal, w))
        cut.append(abs(v - speed))
    return dict(
        count=len(d),
        outsideBand=sum(r > 1e-8 for r in d),
        cut=sum(r > 1e-8 for r in cut),
        meanOutsidePx=round(sum(d) / len(d), 6),
        maxOutsidePx=round(max(d), 6),
        meanCutPxPerSecond=round(sum(cut) / len(cut), 6),
        maxCutPxPerSecond=round(max(cut), 6),
    )


def check_delay(hz):
    sizes = []
    for goal, ms in product([0, 96, 144, 320], range(1, 301)):
        actual = ms / 1000
        rounded = ((ms * hz + 999) // 1000) / hz

        def sample(t):
            return closed(*closed(0, 0, 240, 16, t), goal, 16, actual + 0.05 - t)[0]

        sizes.append(abs(sample(rounded) - sample(actual)))
    return dict(
        hz=hz,
        count=len(sizes),
        meanPx=round(sum(sizes) / len(sizes), 6),
        peakPx=round(max(sizes), 6),
    )


def check_screen():
    expected = json.loads((HERE / "screen.json").read_bytes())
    assert (expected["focal"], expected["hz"], expected["omega"]) == (540, 240, 16)
    hz = 240
    for mode in ("axis", "segment"):
        escaped, backwards, peak = 0, 0, 0
        cases = product(
            [(1, 2), (-1, 2), (1, 4), (-1, 4)],
            [(2, 3), (-2, 3), (2, 5), (-2, 5), (1, 6), (-1, 6)],
            [-32, -16, 0, 16, 32],
            [-32, -16, 0, 16, 32],
        )
        for count, (p, q, s, u) in enumerate(cases, 1):
            dx, dz = q[0] - p[0], q[1] - p[1]
            if mode == "segment":
                scale = sorted((0, 16, (s * dx + u * dz) / (dx * dx + dz * dz)))[1]
                a, b = dx * scale, dz * scale
            else:
                a, b = sorted((0, s, 16 * dx))[1], sorted((0, u, 16 * dz))[1]
            start = prev = p[0] / p[1]
            end = q[0] / q[1]
            sign = (end > start) - (end < start)
            worst, at, rev = 0, 0, 0
            for i in range(1, hz + 1):
                x = closed(p[0], a, q[0], 16, i / hz)[0]
                z = closed(p[1], b, q[1], 16, i / hz)[0]
                ratio = x / z
                outside = 540 * max(min(start, end) - ratio, ratio - max(start, end))
                if outside > worst:
                    worst, at = outside, i
                rev += 540 * max(0, sign * (prev - ratio))
                prev = ratio
            peak = max(peak, worst)
            escaped += round(worst, 5) > 0
            backwards += round(rev, 5) > 0
            if (p, q, s, u) == ((1, 2), (2, 3), 0, 16):
                assert expected[mode]["example"] == dict(
                    worst=round(worst, 5),
                    ms=round(at * 1000 / hz, 5),
                    reversal=round(rev, 5),
                )
        assert (count, escaped, backwards, round(peak, 5)) == (
            expected["cases"],
            expected[mode]["escaped"],
            expected[mode]["backwards"],
            expected[mode]["peak"],
        )


def run():
    result = json.loads((HERE / "results.json").read_bytes())
    for k in ("carry", "reset", "limit"):
        assert result["totals"][k] == scalars(k)
    cases = 3 * result["totals"]["limit"]["count"]
    assert result["comparisons"] == cases * 256
    assert result["splits"] == cases * 7
    assert result["delays"] == [check_delay(h) for h in [24, 30, 50, 60, 90, 120, 144]]
    x, v = rk(0, 0, 240, 16, 0.08)
    assert [e["goal"] for e in result["examples"]] == [0, 96, 144, 320]
    for row in result["examples"]:
        assert round(x, 6) == row["x"] and round(v, 6) == row["speed"]
        goal = row["goal"]
        assert round(sorted((0, v, 16 * (goal - x)))[1], 6) == row["boundedSpeed"]
        if row["turnMs"] is None:
            assert goal == 320 and row["turnX"] is None
        else:
            t = row["turnMs"] / 1000
            y, u = rk(x, v, goal, 16, t)
            assert abs(u) < 0.00004 and isclose(y, row["turnX"], abs_tol=5.1e-7)
    check_screen()
    print("Interruption and perspective tables reproduced, RK4 examples agree.")


if __name__ == "__main__":
    run()
