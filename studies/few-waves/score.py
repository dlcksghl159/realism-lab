"""Audit 366 days, derive the decision for one site and compare every recipe."""
import argparse
from collections import Counter, defaultdict
from csv import DictReader
from itertools import combinations
from math import ceil, cos, exp, fsum, hypot, isfinite, radians, sin, sqrt, tau
import re

from sample import DAYS, SITES, TABLES, filename, nearest, table_text, urls
from archive import CENTRES, WIDTHS

NAMES = ("Thin", "Reverse", "Height", "Slope", "Greedy")
CAPS = (14, 21)
KEYS = ("date", "cap", "method", "full", "n", "original", "largest", "rebuild", "fit",
        "L", "boundAt", "H", "heightAt", "sampled", "sampledAt", "speed", "bearing",
        "clear", "lost", "opposite", "ac", "lag")


def read_table(site, label):
    with filename(site, label).open("r", encoding="ascii", newline="") as f:
        return list(DictReader(f, delimiter="\t"))


def audit(site):
    from comparison import get_fields
    for key, src in zip(TABLES, read_table(site, "sources"), strict=True):
        assert key == src["table"]
        a = int(src["attempt"])
        assert a in (1, 2, 3) and src["source"] == urls(site, key)[a == 3]
        if src["status"] == "download":
            assert int(src["bytes"]) == 0
        else:
            assert int(src["bytes"]) > 0
            assert all(re.fullmatch("[0-9a-f]{64}", src[k]) for k in ("sha256", "payload_sha256"))
    valid, status, checks = {}, Counter(), Counter()
    months = Counter()
    total_bad = 0
    for day, row, obs in zip(DAYS, read_table(site, "extract"), read_table(site, "status"), strict=True):
        assert row["date"] == obs["day"] == day
        times = [] if row["density_times"] == "-" else row["density_times"].split(",")
        assert nearest(times) == row["selected_utc"] == obs["time"]
        fields = get_fields(row, checks)
        bad, outcome = 0, "input"
        if fields is not None and fields[2] is not None:
            energy, (theta, radius), (beta, size) = fields
            terms = []
            for i, d in enumerate(energy):
                if not d:
                    continue
                # In the frame aligned with the first moment, the mean is (r, 0).
                r2 = (.01 * radius[i]) ** 2
                s = .01 * size[i]
                delta = 2 * radians((beta[i] or 0) - (theta[i] or 0))
                gap = hypot(s*cos(delta)-r2, s*sin(delta))
                if .5 * (1-r2-gap) < -1e-10:
                    bad += 1
                k = (tau*CENTRES[i]/10000)**2/9.81
                terms.append(d*WIDTHS[i]*exp(-(12*k)**2))
            outcome = "covariance" if bad else "low" if 4*sqrt(fsum(terms)) < .25 else "ok"
        assert outcome == obs["status"] and bad == int(obs["bad"]), day
        status[outcome] += 1
        total_bad += bad
        if outcome == "ok":
            valid[day] = True
            months[day[5:7]] += 1
    print(site, len(valid), dict(status), total_bad, "inconsistent bins")
    print("Months", [months[f"{i:02}"] for i in range(1, 13)])
    return list(valid), len(months)


def quantile(values, p=.5):
    return sorted(values)[ceil(p*len(values))-1]


def describe(data):
    for p in (.5, .95, 1):
        yield f"{quantile(data, p):.7g}"


def runs(site, days):
    values = defaultdict(dict)
    layout = {}
    for item in read_table(site, "runs"):
        assert tuple(item) == KEYS
        d, cap, name = item["date"], int(item["cap"]), item["method"]
        assert d in days and cap in CAPS and name in NAMES
        assert d not in values[cap, name]
        row = {k: float(item[k]) for k in KEYS[3:]}
        assert all(isfinite(x) and x >= 0 for x in row.values())
        for k in ("full", "n", "boundAt", "heightAt", "sampledAt", "speed", "bearing",
                  "clear", "lost", "opposite", "lag"):
            assert row[k].is_integer()
            row[k] = int(row[k])
        assert 0 < row["n"] <= min(row["full"], cap) <= 21 and row["full"] <= 184
        assert .99999999 <= row["n"]*row["largest"] and row["largest"] <= 1.00000001
        assert .99999999 <= row["full"]*row["original"] and row["original"] <= 1.00000001
        assert row["sampled"] <= row["L"]+1e-9
        assert row["speed"] in (0, 7, 9) and row["bearing"] in range(0, 360, 45)
        assert all(row[k] in (2, 3, 6, 9) for k in ("boundAt", "heightAt", "sampledAt"))
        assert 1 <= row["lag"] <= 60 and row["ac"] <= 2.00000001
        assert row["opposite"] <= row["lost"] <= row["clear"] <= 272
        previous = (row["full"], row["original"], row["rebuild"], row["clear"])
        assert previous == layout.setdefault(d, previous)
        values[cap, name][d] = row
    for k in CAPS:
        for name in NAMES:
            assert list(values[k, name]) == days
    return values


def pair(a, b):
    signed = [a[d]["L"] - b[d]["L"] for d in a]
    win = sum(x < -1e-10 for x in signed)
    loss = sum(x > 1e-10 for x in signed)
    return win, len(a)-win-loss, loss, quantile(signed)


def cases(a):
    return sum(r["L"] <= .1 and r["H"] <= .05 for r in a.values())


def decision(v, cap, covered):
    if not covered:
        return False
    fwd, back = v[cap, "Thin"], v[cap, "Reverse"]
    def quality(a):
        return max(max(r["fit"], r["rebuild"]) for r in a.values()) <= 1e-8
    def p95(a):
        return quantile([r["L"] for r in a.values()], .95)
    return (quality(fwd) and quality(back) and cases(fwd)*10 >= len(fwd)*9
            and cases(back)*5 >= len(back)*4
            and not any(r["opposite"] for r in fwd.values())
            and all(pair(fwd, v[cap, x])[0]*4 >= 3*len(fwd) for x in ("Height", "Slope"))
            and p95(fwd) <= p95(v[cap, "Greedy"]) + .02)


def outputs(site):
    days, months = audit(site)
    v = runs(site, days)
    covered = len(days) >= 150 and months >= 6
    metrics = ("L", "H", "sampled", "ac", "largest", "original")
    summary = [("cap", "method", "known", "months", "L_pass", "L_upper", "H_pass", "both",
                "clear", "lost", "opposite", "lost_days", "opposite_days",
                "worst_date", "speed", "bearing", "blur", "min_n", "median_n", "max_n",
                "max_rebuild", "max_fit", *(m+p for m in metrics for p in ("50", "95", "100")))]
    pairs = [("cap", "first", "second", "wins", "ties", "losses", "median_L_difference")]
    results = {}
    for cap in CAPS:
        results[cap] = decision(v, cap, covered)
        if not days:
            continue
        for name in NAMES:
            by_day = v[cap, name]
            pool = list(by_day.values())
            worst = max(days, key=lambda k: by_day[k]["sampled"])
            m = by_day[worst]
            values = [r["n"] for r in pool]
            motion = sum(r["L"] <= .1 for r in pool)
            count = lambda key: sum(r[key] for r in pool)
            dates = lambda key: sum(bool(r[key]) for r in pool)
            summary.append((
                cap, name, len(pool), months, motion, motion+len(DAYS)-len(days),
                sum(r["H"] <= .05 for r in pool), cases(by_day),
                count("clear"), count("lost"), count("opposite"), dates("lost"), dates("opposite"),
                worst, m["speed"], m["bearing"], m["sampledAt"],
                min(values), quantile(values), max(values),
                *(f"{max(r[key] for r in pool):.6g}" for key in ("rebuild", "fit")),
                *(x for name in metrics for x in describe([r[name] for r in pool]))))
        for a, b in combinations(NAMES, 2):
            win, tie, loss, middle = pair(v[cap, a], v[cap, b])
            pairs.append((cap, a, b, win, tie, loss, f"{middle:.7g}"))
    return results, {"summary": table_text(summary), "pairs": table_text(pairs)}


def verify(site, record=False):
    result, tables = outputs(site)
    for label, content in tables.items():
        dest = filename(site, label)
        if record:
            with dest.open("x", encoding="ascii", newline="\n") as f:
                f.write(content)
        assert dest.read_text(encoding="ascii") == content
    print(site, result)
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("station", choices=SITES)
    cli.add_argument("--record", action="store_true", help="save initial summaries once")
    args = cli.parse_args()
    verify(args.station, args.record)
