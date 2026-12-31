"""Check the aggregates and integer clock offline or rebuild from the public book."""

import argparse
import csv
from itertools import combinations
from math import isclose, exp, floor

from picture import chart
from prepare import GROUPS, HERE, SPEEDS, tables
from ticks import clocks


def read(name):
    with (HERE / name).open(encoding="utf8") as file:
        return list(csv.DictReader(file, delimiter="\t"))


def eq(x, y):
    assert isclose(float(x), float(y), abs_tol=2e-8), (x, y)


def offline(cells):
    ranks = read("ranks.tsv")
    tight = read("close.tsv")
    pairs = read("pairs.tsv")
    assert (len(cells), len(pairs), len(tight)) == (162, 100, 18)
    for name, n in GROUPS:
        avg = {(r["up"], r["down"]): float(r["mean"]) for r in cells
               if r["group"] == name and int(r["n"]) == n}
        speeds = list(map(str, SPEEDS))
        assert set(avg) == {(x,y) for x in speeds for y in speeds}
        assert all(0 <= v <= 100 for v in avg.values())
        expected = set()
        for i,j in combinations(range(9), 2):
            hi, lo = speeds[j], speeds[i]
            mid = speeds[i+1] if j-i == 2 else "-"
            expected.add((lo, hi, mid, "UD"))
            if mid != "-":
                for p in ("UN", "DN"):
                    expected.add((lo, hi, mid, p))
        for r in pairs:
            if r["group"] != name:
                continue
            lo, hi, mid, p = (r[x] for x in ("low", "high", "base", "pair"))
            expected.remove((lo, hi, mid, p))
            a, b = p
            means = {"U": avg[hi,lo], "D": avg[lo,hi], "N": avg.get((mid,mid))}
            mu = means[a]-means[b]
            eq(r["mean"], mu)
            assert float(r["omit_low"]) <= mu+2e-8 and float(r["omit_high"]) >= mu-2e-8
            eq(r["all_low"], (n*mu-100*(150-n))/150)
            eq(r["all_high"], (n*mu+100*(150-n))/150)
            wins, ties, losses = (int(r[k]) for k in ("wins","ties","losses"))
            assert wins+ties+losses == n == int(r["n"])
            if mid == "-":
                continue
            outcomes = [0,0,0]
            for rec in ranks:
                if (rec["group"], rec["base"]) != (name, mid):
                    continue
                assert (rec["low"],rec["high"]) == (lo,hi)
                column = {k:index for index,t in enumerate(rec["order"].split(">")) for k in t.split("=")}
                assert set(column) == set("UDN")
                outcomes[1+(column[a]>column[b])-(column[a]<column[b])] += int(rec["n"])
            assert outcomes == [wins, ties, losses]
            if mid == "1.00":
                old = wins, ties, losses
                for k in ("0.000001", "1", "5"):
                    v, = [d for d in tight if (d["group"], d["pair"], d["step"]) == (name,p,k)]
                    current = tuple(int(v[col]) for col in ("wins","ties","losses"))
                    assert (sum(current)==n and current[0]<=old[0] and current[1]>=old[1]
                            and current[2]<=old[2])
                    old = current
        assert not expected

    # Check the fixed duration by minimizing the apex-fraction discrepancy over ticks.
    ticks = read("ticks.tsv")
    assert len(ticks) == 372
    for r in ticks:
        total, base = int(r["total"]), int(r["base_up"])
        factors = (1.19, .84) if r["input"] == "label" else (exp(.175),exp(-.175))
        u, d = factors if r["dir"] == "U" else factors[::-1]
        rise, fall = base/u, (total-base)/d
        error = floor(rise+.5)+floor(fall+.5)-total
        assert error == int(r["error"])
        k = min(range(1,total), key=lambda i: (abs(i/total-rise/(rise+fall)), -i))
        assert int(r["lock_up"]) == k and int(r["lock_down"]) == total-k
        eq(r["effective_up"], base/k)
        eq(r["effective_down"], (total-base)/(total-k))


def main():
    if not __debug__:
        raise SystemExit("Checks require assertions")
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--source", help="Local path to rsos251351_si_003.xlsx or online")
    cli.add_argument("--write", action="store_true", help="Recreate files from the verified book")
    args = cli.parse_args()
    if args.write and not args.source:
        cli.error("--write requires --source")

    def verify(name, data):
        p = HERE / name
        if args.write:
            p.write_bytes(data.encode("utf8"))
        if p.read_text(encoding="utf8") != data:
            raise RuntimeError("Difference in " + name)

    if args.source:
        for name, data in tables(args.source).items():
            verify(name, data)
        print("Verified 20,736 ratings against all four reductions")
    for name, data in clocks().items():
        verify(name, data)
    cells = read("cells.tsv")
    offline(cells)
    verify("apex.svg",chart(cells))
    print("Verified the illustration, all paired means and 372 game clock cases")


if __name__ == "__main__":
    main()
