"""Check small drawing buffers with a fixed-point inverse independent of the renderer."""

from collections import Counter
import csv
from hashlib import sha256
from itertools import product
from math import ceil, log2
from pathlib import Path
from statistics import median

from numerical import waves, inverse, scale, travel

HERE = Path(__file__).resolve().parent
WIDTHS = (
    302,
    303,
    304,
    305,
    306,
    307,
    310,
    315,
    318,
    319,
    320,
    321,
    150,
    151,
    152,
    153,
    154,
    155,
    74,
    75,
    76,
    77,
    78,
)


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def rows(key):
    with (HERE / (key + ".tsv")).open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def prism(wave, begin, step, fraction):
    a = inverse(wave, begin)[1]
    b = inverse(wave, begin + step)[1]
    y = inverse(wave, begin + fraction * step)[1]
    return (a + (b - a) * fraction - y) * 1000


def small():
    q = rows("small") + rows("tiny")
    check(len(q) == 80, "small sample count")
    groups = Counter((r["set"], r["method"]) for r in q)
    check(len(groups) == 10 and set(groups.values()) == {8}, "methods")
    totals = Counter()
    for r in q:
        w, h = int(r["width"]), int(r["height"])
        d = int(r["depth"])
        size = scale(w, h)
        mode = r["method"]
        f = int(r["frames"])
        count = int(r["misses"])
        key = r["set"]
        totals[key, mode] += count
        check(
            f == (120 if mode == "bound" else 2880) and 0 <= count <= int(r["probes"]),
            r,
        )
        check(count == int(r["atLimit"]) and int(r["unsettled"]) == 0, r)
        check(int(r["vertices"]) >= (w // 2 + 2) * f, r)
        levels = {
            "coarse": 0,
            "fixed": 2,
            "scale": 2 + max(0, ceil(log2(99 / size))),
            "open": 8,
            "bound": 8,
        }
        check(d == levels[mode], r)
        x, t, step, mm = (float(r[j]) for j in ("x", "time", "step", "mm"))
        check(abs(float(r["px"]) - mm * size / 1000) < 1e-7, r)
        check(log2(2 / step).is_integer() and 0 <= log2(2 / step) <= d, r)
        s = int(r["s"])
        check((90 if key == "first" else 89) == s, r)
        wave = waves(s, int(r["cross"]), t)
        a = (x - step * 0.5 - 0.463 * w) / size
        exact = prism(wave, a, step / size, 0.5)
        allowance = (float(r["firstLeft"]) + float(r["firstRight"])) / 2
        check(allowance <= 0.04001 and abs(abs(exact) - mm) <= allowance + 1e-6, r)
    st = [r for r in q if r["method"] == "open"]
    check(
        sum(int(r["probes"]) for r in st) == 1297768
        and max(float(r["mm"]) for r in st) < 0.456,
        "display",
    )
    for group, hits in [("first", 818), ("repeat", 1554)]:
        check(totals[group, "fixed"] == hits, group)
        check(all(totals[group, m] == 0 for m in ("open", "scale", "bound")), group)


def rng(seed):
    while True:
        seed = (seed * 1664525 + 1013904223) % 2**32
        yield seed / 2**32


def threshold():
    data = rows("threshold")
    check(
        [(r["set"], r["method"]) for r in data]
        == list(
            product([str(w) for w in WIDTHS] + ["scatter"], ["scale", "open", "bound"])
        ),
        "widths",
    )
    gen = rng(947122)
    scatter = {}
    for _ in range(1024):
        w = 70 + int(next(gen) * 591)
        h = 77 + int(next(gen) * 315)
        s = int(next(gen) * 90 + 1)
        t = 8 * next(gen)
        cross = 0 if next(gen) < 0.5 else 60
        scatter[w, h, round(t, 12)] = (s, cross)
    for r in data:
        w, h = int(r["w"]), int(r["h"])
        d = int(r["depth"])
        v = scale(w, h)
        p = int(r["poses"])
        t = float(r["atTime"])
        if r["set"] == "scatter":
            s, cross = scatter[w, h, t]
            check(p == 1024, r)
        else:
            s, cross = 90, 60
            check(str(w) == r["set"] and h == 300 and p == 864, r)
            check(int(r["coarse"]) == p * (w // 2 + 2), r)
        check(int(r["unsettled"]) == 0 and int(r["common"]) == 43 * p, r)
        check(0 <= d <= int(r["maxDepth"]) <= 8, r)
        check(0 < int(r["coarse"]) <= int(r["vertices"]), r)
        for total, peak, miss in [
            ("quarters", "peakQ", "missQ"),
            ("common", "peakC", "missC"),
        ]:
            check(
                0 <= int(r[miss]) <= int(r[total])
                and (float(r[peak]) > 1) == (int(r[miss]) > 0),
                r,
            )
        step = 2 / 2**d
        x = (float(r["cell"]) - 0.463 * w) / v
        gap = abs(prism(waves(s, cross, t), x, step / v, float(r["ratio"])))
        check(abs(gap - max(float(r["peakC"]), float(r["peakQ"]))) < 0.04002, r)
    for method, tests, misses, common in [
        ("scale", 1939323, 122, 4),
        ("open", 1954013, 0, 0),
        ("bound", 2474010, 0, 0),
    ]:
        a = [r for r in data if r["method"] == method]

        def total(k):
            return sum(int(v[k]) for v in a)

        check(
            (total("quarters"), total("missQ"), total("missC"), total("common"))
            == (tests, misses, common, 898528),
            method,
        )
        check(total("vertices") < 1.15 * total("coarse"), method)
    check(
        data[0]["maxDepth"] == "3"
        and data[3]["maxDepth"] == "2"
        and int(data[3]["missQ"]) == 18,
        "step edge",
    )
    return data


def display():
    a = rows("display")
    check(len(a) == 80 and sum(int(r["calls"]) for r in a) == 4810790, "display calls")
    check(sum(int(r["frames"]) * 26 for r in a) == 349440, "camera probes")
    for r in a:
        check(
            r["unresolved"] == r["misses"] == "0" and 0 <= float(r["max_mm"]) < 0.443, r
        )
        tick, rate = int(r["tick"]), int(r["rate"])
        w, h = int(r["w"]), int(r["h"])
        x, gap = travel(rate, r["camera"])[tick % (4 * rate)]
        v = scale(w, h)
        mid = 0.463 * w + v * gap
        q = mid + v * float(r["offset_m"])
        surface = waves(int(r["s"]), int(r["cross"]), tick / rate)
        possible = []
        for depth in range(9):
            step = 2 / 2**depth
            left = (q // step) * step
            possible.append(
                prism(surface, x + (left - mid) / v, step / v, (q - left) / step)
            )
        check(min(abs(float(r["signed_mm"]) - e) for e in possible) < 0.04001, r)
    cost = rows("display-cost")
    check(len(cost) == 48, "batches")
    gen = rng(170234)
    for _ in range(80):
        next(gen)
    for batch in range(12):
        rules = ["coarse", "local", "slope", "bound"]
        for i in (3, 2, 1):
            j = int(next(gen) * (1 + i))
            rules[i], rules[j] = rules[j], rules[i]
        for j, k in enumerate(rules):
            sample = cost[4 * batch + j]
            check(
                (int(sample["batch"]), int(sample["order"]), sample["rule"])
                == (batch, j, k),
                sample,
            )
            check(
                int(sample["frames"]) == 320 and int(sample["duration_us"]) > 0, sample
            )
    for k, expected in [
        ("slope", 112604),
        ("bound", 128517.5),
        ("local", 184638.5),
        ("coarse", 110741),
    ]:
        check(
            median(int(v["duration_us"]) for v in cost if v["rule"] == k) == expected, k
        )


if __name__ == "__main__":
    small()
    threshold()
    display()
    h = sha256()
    for name in ("display", "display-cost", "tiny", "small", "threshold"):
        h.update((HERE / (name + ".tsv")).read_bytes().replace(b"\r\n", b"\n"))
    check(
        h.hexdigest()
        == "b7d2b308950f3bcec7f13f93f359610818a0c77176ba7e1a737fa1ed9562b7f9",
        "compact archive",
    )
    print(
        "Wake section. Five tables, 23 targeted widths, 1,024 scattered poses and fixed-point controls."
    )
