"""Score two independent motion panels and expose precision and time separately."""

from collections import Counter
from statistics import median
import argparse
import json
from swing_cases import COUNT, HERE, SPANS, load, function, fixtures, reference
from arc_score import summary

PANELS = ("moving", "fresh")
MODES = ("sample", "swing", "follow", "godot", "scalar", "vector")
FRAME_MS = 240


def witnesses(cases, rows):
    truth = []
    audit = []
    for i, (item, row) in enumerate(zip(cases, rows, strict=True)):
        tag, low, high, n = row
        if tag == "uncertain":
            # Post-hoc check. Search stopped after proving all intervals before
            # low clear. One later pose can still witness an overlap in tolerance.
            gap, _ = function(item)
            t = low + 5e-8
            if t > 1 or gap(t) >= 0:
                raise ValueError("Unresolved reference")
            audit.append(
                dict(index=i, from_phase=low, additional_phase=t, gap_nm=round(gap(t) * 1e9, 4))
            )
            tag, high = "hit", t
        if tag == "hit":
            if not 0 <= low <= high <= 1 or high - low > 1e-7:
                raise ValueError("Reference width")
            f, _ = function(item)
            if f(high) > 1e-11:
                raise ValueError("Removed contact")
        elif tag != "clear" or (low, high) != (None, None):
            raise ValueError("Unexpected reference")
        if n < 2:
            raise ValueError("Missing samples")
        truth.append([tag, low, high])
    return truth, audit


def assess(truth, results, discrete=False):
    ids = dict(false_hit=[], miss=[], uncertain=[], timing=[], disjoint=[])
    hits = clear = initial = imprecise = 0
    flags = Counter()
    work = []
    errors = []
    windows = []
    for i, (ref, row) in enumerate(zip(truth, results, strict=True)):
        tag, a, b = ref
        if discrete:
            when = row[6]
            state, lo, hi, n, precise, why = (
                "hit" if when is not None else "clear",
                when,
                when,
                row[7],
                True,
                None,
            )
        else:
            state, lo, hi, n, precise, why = row[:6]
        if type(n) is not int or not 1 <= n <= 96 or why not in ("precision", "budget", None):
            raise ValueError("Invalid limits")
        if type(precise) is not bool:
            raise ValueError("Precision flag")
        if state == "clear":
            if lo is not None or hi is not None or not precise:
                raise ValueError("Invalid exclusion")
        elif state not in ("hit", "uncertain") or not 0 <= lo <= hi <= 1:
            raise ValueError("Invalid time")
        elif state == "hit" and precise and hi - lo > 1e-5:
            raise ValueError("Precision claim")
        if why:
            flags[why] += 1
        if not precise:
            imprecise += 1
        initial += int(b == 0)
        work.append(n)
        if state == "uncertain":
            ids["uncertain"].append(i)
        elif tag != state:
            ids["miss" if tag == "hit" else "false_hit"].append(i)
        elif tag == "clear":
            clear += 1
        else:
            hits += 1
            err = abs(hi - b) * FRAME_MS
            if err > 0.05:
                ids["timing"].append(i)
            if not discrete:
                if hi < a or lo > b:
                    ids["disjoint"].append(i)
                windows.append((hi - lo) * FRAME_MS)
            errors.append((err, i))
    return dict(
        hits=hits,
        clear=clear,
        starts_in_contact=initial,
        **{k: len(v) for k, v in ids.items()},
        first={k: v[0] for k, v in ids.items() if v},
        limits=dict(flags),
        wide=imprecise,
        absolute_ms=summary([x[0] for x in errors]),
        worst=max(errors)[1] if errors else None,
        window_ms=summary(windows),
        work=summary(work),
    )


def compare_work(first, second):
    step = [a[3] - b[3] for a, b in zip(first, second, strict=True)]
    return dict(fewer=sum(x > 0 for x in step), more=sum(x < 0 for x in step), saved=sum(step))


def panel(prefix):
    def get(name):
        return load(HERE / (prefix + "-" + name + ".json.gz"))

    cases = get("cases")
    seed = 192929 if prefix == "moving" else 192931
    if len(cases) != COUNT or cases != list(fixtures(seed)):
        raise ValueError("Panel changed")
    original = get("truth")
    for i in range(0, COUNT, 71):
        if original[i] != reference(cases[i]):
            raise ValueError("Different reference replay")
    answer, audit = witnesses(cases, original)
    # Treat the rounded answers as a separate fixture.
    from digits import quantize

    rounded, extra = witnesses([quantize(x) for x in cases], get("rounded"))
    if extra:
        raise ValueError("Unexpected rounded follow-up")
    versions = set()
    trials = {}
    for mode in MODES[1:]:
        result = get(mode)
        if isinstance(result, dict):
            versions.add(result["version"])
            result = result["rows"]
        trials[mode] = result
    if len(versions) != 1:
        raise ValueError("Inconsistent engines")
    if any(x[6:] != y[6:] for x, y in zip(trials["swing"], trials["follow"], strict=True)):
        raise ValueError("Discrete replay changed")
    trials["sample"] = trials["swing"]
    result = dict(
        verification=audit, engine=versions.pop(), work=compare_work(trials["swing"], trials["follow"])
    )
    result["rounded_changed"] = sum(x[0] != y[0] for x, y in zip(answer, rounded, strict=True))
    result["rounded_max_ms"] = max(
        abs(x[2] - y[2]) * FRAME_MS for x, y in zip(answer, rounded) if x[0] == y[0] == "hit"
    )
    result["original"] = {key: assess(answer, y, key == "sample") for key, y in trials.items()}
    result["rounded"] = {key: assess(rounded, trials[key]) for key in ("godot", "vector")}
    result["by_family"] = {}
    for i, family in enumerate(SPANS):
        result["by_family"][family] = {
            key: assess(answer[i::4], y[i::4], key == "sample") for key, y in trials.items()
        }
    return result, trials


def cost(path, panels, orders, modes, passes):
    obj = json.loads((HERE / path).read_bytes())
    if obj.get("passes", 1) != passes:
        raise ValueError("Passes")
    times = {mode: [] for mode in modes.values()}
    totals = {}
    for key, mode in modes.items():
        rows = panels[0][mode] + panels[1][mode]
        totals[key] = (sum(r[0] == "hit" for r in rows) * passes, sum(r[3] for r in rows) * passes)
    for order, group in zip(orders, obj["rows"], strict=True):
        for expected, entry in zip(order, group, strict=True):
            key, t, hits, poses = entry
            if expected != key or totals[key] != (hits, poses) or t <= 0:
                raise ValueError("Different timing run")
            times[modes[key]].append(t)
    return {k: round(median(v) / (COUNT * 2 * passes), 5) for k, v in times.items()}


def score():
    result = {}
    panels = []
    for k in PANELS:
        result[k], raw = panel(k)
        panels.append(raw)
    result["node_us"] = cost("cost.json", panels, ["AB", "BA"] * 4, dict(A="swing", B="follow"), 3)
    result["godot_us"] = cost(
        "expense.json",
        panels,
        ["NSV", "SVN", "VNS", "VSN", "SNV", "NVS"],
        dict(N="godot", V="vector", S="scalar"),
        1,
    )
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    res = score()
    p = HERE / "space.json"
    if args.write:
        p.write_bytes((json.dumps(res, indent=2) + "\n").encode())
    elif res != json.loads(p.read_bytes()):
        raise SystemExit("Comparison differs")
    for tag in PANELS:
        print(tag, res[tag]["work"], res[tag]["verification"])
        for key, row in res[tag]["original"].items():
            print(
                key,
                [row[k] for k in ["hits", "miss", "false_hit", "timing", "disjoint", "wide", "worst"]],
            )
    print(res["node_us"], res["godot_us"])
