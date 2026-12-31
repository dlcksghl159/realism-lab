"""Check the public aggregate record. No network, renderer or Python packages needed."""

from collections import Counter, defaultdict
from csv import DictReader
from hashlib import sha256
from pathlib import Path
from statistics import median

from reduce import keep, samples, write_lines
from labels import microseconds

HERE = Path(__file__).resolve().parent
N = 3528


def table(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8") as f:
        return list(DictReader(f, delimiter="\t"))


def audit():
    files = table("archives")
    assert len({f["sha256"] for f in files}) == len({f["file"] for f in files}) == 12
    assert {f["archive"] for f in files} == {f"P{k}" for k in range(1,13)}
    a = {r["label"]: int(r["count"]) for r in table("audit")}
    assert a["rows"] == a["valid"] == a["files"] * 294 == N
    assert a["indexFirst"] + a["thumbFirst"] + a["tie"] == N
    assert not any(a[k] for k in ("missing", "notFinite", "nonPositive",
        "reversed", "lastMismatch", "durationMismatch", "offGrid", "greaterThan1s"))
    assert [microseconds(t) for t in (0.0000015, -0.0000005, float("nan"))] == [2,-1,None]
    # Make the exclusions and equality at one microsecond observable on invented rows.
    test = [(1,), (None,1,1,1,1), (1,0,1,1,1), (2,1,2,2,0),
            (1,1,2,3,2), (1,3,2,5,None), (1,1000002,1000002,1000002,1000001)]
    good, b = keep([test])
    assert good == [[(0,1), (1,2), (1000001,1000001)]]
    for name in ("missing","notFinite","nonPositive","reversed","lastMismatch",
                 "durationMismatch","greaterThan1s","indexFirst","thumbFirst","tie"):
        assert b[name] == 1
    for hz in (30,60,120):
        assert samples(0,hz,0) == 0
        assert samples(100000,hz,0) == samples(100000,hz,7) == hz//10
        assert samples(100001,hz,0) == hz//10 + 1
    return a


def intervals(a):
    d = {k: Counter() for k in ("early", "late", "alone")}
    last = -1
    for r in table("intervals"):
        u = int(r["microseconds"])
        assert last < u <= 1_000_000 and u % 2000 == 0
        for k in d:
            assert int(r[k]) >= 0
            d[k][u] = int(r[k])
        last = u
    assert all(sum(h.values()) == N for h in d.values())
    assert [d[k][0] for k in d] == [a["instantFirst"], a["instantLast"], a["tie"]]
    assert [median(v.elements()) for v in d.values()] == [176000,229000,18000]
    assert sum(d["alone"].elements()) == sum(d["late"].elements()) - sum(d["early"].elements())
    return d


def ge(values, cutoff):
    return sum(count for x, count in values.items() if x >= cutoff)


def check_groups(d, a):
    t = {(r["sample"],int(r["ms"]),r["label"]): r for r in table("thresholds")}
    assert len(t) == len(table("thresholds")) == 48
    for ms in (50,100,150,200):
        for sample, n in (("all",N), ("within1s",N), ("different",N-a["tie"]),
                          ("delayed",N-a["instantFirst"])):
            e,l,g = (t[sample,ms,k] for k in ("early","late","extra"))
            assert int(l["count"])-int(e["count"]) == int(g["count"])
            assert abs(float(l["equal"])-float(e["equal"])-float(g["equal"])) < 2e-8
            assert len({r["flips"] for r in (e,l,g)}) == 1 and 0 <= int(g["flips"]) <= 12
            for r in (e,l,g):
                assert int(r["lifts"]) == n
                low, avg, high = (float(r[k]) for k in ("low","equal","high"))
                assert 0 <= low <= avg <= high <= 1
                assert abs((avg*12-high)/11-float(r["omitLow"])) < 2e-8
                assert abs((avg*12-low)/11-float(r["omitHigh"])) < 2e-8
                if n == N:
                    assert abs(avg-int(r["count"])/n) < 1e-8
                    if r is not g:
                        assert int(r["count"]) == ge(d[r["label"]],ms*1000)
            assert int(t["different",ms,"extra"]["count"]) == int(t["all",ms,"extra"]["count"])
    return t


def verify_draws(d):
    m = defaultdict(Counter)
    for r in table("draws"):
        key = int(r["Hz"]), int(r["eighth"]), r["label"]
        x, count = int(r["samples"]), int(r["lifts"])
        assert x >= 0 and count > 0 and x not in m[key]
        m[key][x] = count
    assert len(m) == 96
    for hz in (30,60,120):
        for p in range(8):
            early, late, alone, trailing = [m[hz,p,k] for k in ("early","late","alone","trailing")]
            assert all(sum(z.values()) == N for z in (early,late,alone,trailing))
            # Independently walk a rational clock. A draw exactly on release is out.
            for key in ("early","late"):
                expect = Counter()
                for us, weight in d[key].items():
                    n = sum((8*tick+p)*1_000_000 < 8*us*hz for tick in range(hz))
                    if weight:
                        expect[n] += weight
                    assert n == samples(us,hz,p)
                assert m[hz,p,key] == expect
            assert sum(late.elements()) - sum(early.elements()) == sum(alone.elements())
            assert sum(alone.elements()) - sum(trailing.elements()) == early[0] - late[0]
            assert alone[0] >= d["alone"][0]
            for n in range(1,hz+1):
                # Every gap gets either floor or ceil of its duration in ticks.
                assert ge(d["alone"],(n*10**6+hz-1)//hz) <= ge(alone,n)
                assert ge(alone,n) <= ge(d["alone"],(n-1)*10**6//hz+1)
                assert ge(alone,n+1) <= ge(trailing,n) <= ge(alone,n)
                assert ge(early,n) <= ge(late,n)
                if p:
                    assert ge(early,n) <= ge(m[hz,p-1,"early"],n)
                    assert ge(late,n) <= ge(m[hz,p-1,"late"],n)
    return m


def ranges(m):
    for hz in (30,60,120):
        for key in ("early","late","alone","trailing"):
            for n in (1,hz//10):
                for omit in range(1 if key == "trailing" else 2):
                    y = [ge(m[hz,p,key], n+omit) for p in range(8)]
                    yield hz,key,n,omit,y[0],y[-1],min(y),max(y)


def run(update=False):
    a = audit()
    d = intervals(a)
    t = check_groups(d,a)
    m = verify_draws(d)
    text = write_lines("Hz label needed omit phase0 phase7 min max", ranges(m))
    if update:
        (HERE/"phases.tsv").write_bytes(text.encode("utf8"))
    assert text.encode("utf8") == (HERE/"phases.tsv").read_bytes()
    print("3,528 lifts, 48 duration summaries and 96 draw histograms checked.")
    return d,t,m


if __name__ == "__main__":
    from argparse import ArgumentParser
    from drawing import picture
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--redraw", action="store_true")
    options = parser.parse_args()
    for name, digest in (
        ("archives","cf5aaf84d0b805aee3ce32288594fea86826f0daa01ff48c6c8bb8df8b69f8d1"),
        ("audit","c8347d953aaf9621c6d9e23376079faf7e421afdcbe2bc83a34ac8a59e9fe17b"),
        ("draws","98e053c733280881e4be6e2ceedcfe742474964adb3cf2ab683a22cd2d0ca9fc"),
        ("intervals","d53acc2bc7f62453015b4a2709841203e98b82c4c21ad4be705da5e1a85aa54b"),
        ("thresholds","0f8c473ea24330cf6c77734c872c86cb417a4b8e08e8e5d5e853cab21a8d115a"),
    ):
        assert sha256((HERE / (name+".tsv")).read_bytes()).hexdigest() == digest, name
    _, contrasts, histograms = run(options.redraw)
    art = picture(contrasts,histograms,ge).encode("utf8")
    if options.redraw:
        (HERE/"fingers.svg").write_bytes(art)
    assert (HERE/"fingers.svg").read_bytes() == art
    print("Rebuilt illustration and phase ranges.")
