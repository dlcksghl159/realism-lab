"""Reproduce the JS clearance tables with exact fractions and integer thresholds."""

from collections import Counter
from csv import DictReader
from fractions import Fraction as F
from functools import lru_cache
from hashlib import sha256
from math import ceil, floor
from pathlib import Path
from statistics import mean

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CURVES = ("linear", "cubic", "rational")
TAKES = "NUD"


def tables(name, count):
    with (HERE / f"{name}.tsv").open(encoding="utf8") as stream:
        data = list(DictReader(stream, delimiter="\t"))
    assert len(data) == count
    return data


def peaks():
    knots = {(n, "N"): n // 2 for n in range(12, 121, 2)}
    for r in tables("../ticks", 372):
        if r["split"] != "1/2" or r["input"] != "label":
            continue
        n = int(r["total"])
        k = int(r["lock_up"])
        rise = F(n, 2) * (F(100, 119) if r["dir"] == "U" else F(100, 84))
        duration = F(r["total"]) * (F(50, 119) + F(50, 84))
        assert k == floor(n * rise / duration + F(1, 2))
        knots[n, r["dir"]] = k
    assert len(knots) == 165
    return knots


@lru_cache(maxsize=30000)
def distance(k, n, apex, curve):
    # Reflect the second leg and evaluate both from the adjacent endpoint.
    if k > apex:
        k, apex = n - k, n - apex
    u = F(k, n)
    if 2 * apex == n:
        return 584 * u * (1 - u)
    z = F(k, apex)
    if curve == "linear":
        v = z / 2
    elif curve == "cubic":
        # Hermite basis with slope one at either end of the leg.
        v = (3 - 2*z) * z*z/2 + F(apex, n) * z * (1-z) * (1-2*z)
    else:
        # Ratio of degree-two Bernstein polynomials.
        outer = z*z
        center = F(4*apex, n) * z * (1-z)
        v = (2*outer + center) / (4*((1-z)**2 + center + outer))
    return 584 * v * (1 - v)


def near_marks(a):
    return set(range(max(1, ceil(a-2)), min(146, floor(a+2))+1))


def seen_counts(n, apex, curve, shift=0, travel=False):
    # All thresholds from floor(min)+1 to floor(max) disagree, inclusive.
    total = 146*(n-1)
    count = Counter(all=total, sparse=18*(n-1), far=total)
    pixels, examples = [], {}
    for k in range(1,n):
        a = distance(k + (shift if travel else 0), n, n//2, "linear")
        b = distance(k+shift, n, apex, curve)
        pixels.append(abs(a-b))
        count["gameTies"] += int(a.denominator == 1)
        count["drawTies"] += int(b.denominator == 1)
        count["far"] -= len(near_marks(a) | near_marks(b))
        lo, hi = sorted((a,b))
        amount = floor(hi)-floor(lo)
        if not amount:
            continue
        word = "Clear" if b > a else "Miss"
        examples.setdefault(word.lower(), (k, floor(lo)+1, a, b))
        count["false"+word] += amount
        count["sparse"+word] += (floor(hi)+4)//8 - (floor(lo)+4)//8
        count["far"+word] += max(0, ceil(hi-2)-floor(lo+2)-1)
    count["sumPx"] = float(sum(pixels))
    count["peakPx"] = float(max(pixels))
    return count, examples


def inspect(r, counts):
    for name in ("all", "falseClear", "falseMiss", "gameTies", "drawTies",
                 "sparse", "sparseClear", "sparseMiss", "far", "farClear", "farMiss"):
        if name in r:
            assert int(r[name]) == counts[name], (name, r, counts)
    for name in ("sumPx","peakPx"):
        assert abs(float(r[name]) - counts[name]) < 6e-9


def aligned(knots):
    found, examples, states = Counter(), {}, set()
    data = tables("aligned",990)
    for r in data:
        n, k, c, d = int(r["ticks"]), int(r["apex"]), r["curve"], r["take"]
        attachment = r["attachment"]
        assert k == knots[n,d] and c in CURVES and attachment in ("pose","body")
        states.add((n,c,d,attachment))
        if attachment == "pose":
            k = n//2
        counts, pair = seen_counts(n,k,c)
        inspect(r,counts)
        if 2*k == n:
            assert not pair and counts["sumPx"] == 0
        else:
            found[c,d] += int(bool(pair))
        if n == 60 and attachment == "body":
            for answer,vals in pair.items():
                examples[c,d,answer] = vals
    assert len(states) == 990
    assert len(found) == 6 and set(found.values()) == {55}
    for r in tables("examples",12):
        k,y,a,b = examples.pop((r["curve"],r["take"],r["promise"]))
        assert (k,y) == (int(r["tick"]), int(r["mark"]))
        assert abs(float(a)-float(r["gameHeight"])) < 6e-9
        assert abs(float(b)-float(r["drawnHeight"])) < 6e-9
    assert not examples
    return data


def delayed(knots):
    cases = set()
    for r in tables("delay",72):
        c,d,p,ref = r["curve"],r["take"],int(r["quarter"]),r["reference"]
        assert c in CURVES and ref in ("line","delayed") and 0 <= p <= 3
        cases.add((c,d,p,ref))
        counts, _ = seen_counts(60, knots[60,d], c, F(p,4), ref=="delayed")
        inspect(r,counts)
    assert len(cases) == 72


def speeds(knots):
    cases = set()
    data = tables("speed",495)
    for r in data:
        c,d,n = r["curve"],r["take"],int(r["ticks"])
        assert c in CURVES
        cases.add((c,d,n))
        k = knots[n,d]
        l, h = F(n,2*k), F(n,2*(n-k))
        expected = [l,l,h,h] if c == "linear" else [1]*4
        probes = expected[:]
        if c == "cubic":
            probes += [(3*s-1)/2 for s in (l,h)]
        if c == "rational":
            probes += [2*s*s/(s+1) for s in (l,h)]
        expected += [min(probes),max(probes)]
        assert min(probes)>0
        for key,x in zip(("depart","approach","leave","land","slow","fast"),expected):
            assert abs(float(r[key])-x) <= 5.01e-9
    assert len(cases)==495
    seen = set()
    for r in tables("stress",531):
        c, a, b = r["curve"],int(r["apex"]),int(r["source"])
        assert b in (10,20,30) and 1<=a<60 and c in CURVES
        seen.add((c,a,b))
        signs = []
        for h,w in ((b,a),(60-b,60-a)):
            mid = (3*F(h,w)-1)/2 if c=="cubic" else F(h,w)
            signs.append("stall" if mid==0 else "reverse" if mid<0 else "forward")
        assert signs == [r["first"],r["second"]]
        assert int(r["accepted"]) == int(set(signs)=={"forward"})
    assert len(seen)==531
    return data


def summarize(a,s):
    # Equal duration weights first. Pooling gives extra weight to the longer trips.
    headings = ("curve take attachment filter probes clear miss meanRate pooledRate "
                "tiesGame tiesShown meanAbsPx peakPx minSpeed maxSpeed")
    rows=[headings.split()]
    for c in CURVES:
        for d in TAKES:
            rates = [r for r in s if r["curve"]==c and r["take"]==d]
            for mode in ("pose","body"):
                q = [r for r in a if (r["curve"],r["take"],r["attachment"])==(c,d,mode)]
                g = lambda label: sum(int(r[label]) for r in q)
                for den,stem in (("all","false"),("sparse","sparse"),("far","far")):
                    yes,no = stem+"Clear",stem+"Miss"
                    value = mean(F(int(r[yes])+int(r[no]), int(r[den])) for r in q)
                    row = [c,d,mode,den,g(den),g(yes),g(no),f"{float(value):.8f}",
                           f"{(g(yes)+g(no))/g(den):.8f}"]
                    if den=="all":
                        avg = mean(float(r["sumPx"])/(int(r["ticks"])-1) for r in q)
                        row += [g("gameTies"),g("drawTies"),f"{avg:.6f}",
                                max(float(r["peakPx"]) for r in q),
                                min(float(r["slow"]) for r in rates),
                                max(float(r["fast"]) for r in rates)]
                    else:
                        row += ["-"]*6
                    rows.append(row)
    return "".join("\t".join(map(str,r))+"\n" for r in rows)


def run(refresh=False):
    assert sha256((ROOT/"skills/realism-lab/scripts/retime.mjs").read_bytes()).hexdigest() == (
        "668f5f01fedff797f5be9d1670373fbbc9a4c646b0ed58cc8602b786f76d1fe4")
    knots=peaks()
    figures=aligned(knots)
    delayed(knots)
    rates=speeds(knots)
    from drawing import picture
    art = picture(distance).encode("utf8")
    if refresh:
        (HERE/"line.svg").write_bytes(art)
    assert (HERE/"line.svg").read_bytes() == art
    raw=summarize(figures,rates)
    if refresh:
        (HERE/"choices.tsv").write_bytes(raw.encode())
    assert (HERE/"choices.tsv").read_bytes()==raw.encode()
    print("Exact thresholds agree in 990 flights and 72 delayed readings.")
    print("Checked 495 speed ranges, 531 extreme maps and 12 first examples.")


if __name__=="__main__":
    import argparse
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write",action="store_true")
    run(p.parse_args().write)
