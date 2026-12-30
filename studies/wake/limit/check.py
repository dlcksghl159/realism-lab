"""Read-only controls. Python 3.10+, standard library. Node rechecks the full grid."""

import csv
import sys
from itertools import product
from math import cos, exp, isfinite, log, sin, sqrt
from pathlib import Path
from statistics import fmean
from xml.etree import ElementTree

sys.dont_write_bytecode = True

from figures import drawings  # noqa: E402
from replay import COMPLIANCE, DRAG, MASS, close, need, verify_pilot  # noqa: E402

HERE = Path(__file__).resolve().parent
PILOT = (90, 60, 60)
DEFAULT = (65, 0, 30)
RATES = (15, 24, 30, 60, 90)
KEYS = tuple(product((0, 45, 65, 89, 90), (0, 60), RATES))
SELECT = (DEFAULT, PILOT, (90, 60, 15), (90, 60, 90), (90, 0, 60), (0, 0, 60))
COUNTS = {
    "panel": 50,
    "scores": 150,
    "pilot": 480,
    "pose": 7,
    "ladder": 66,
    "inputs": 24,
    "display": 24,
    "common": 12,
    "control": 11,
    "turns": 6,
    "recheck": 5,
    "deep": 10,
    "grid": 10,
    "windows": 44,
}


def parse(s):
    if s in {"R", "F", "T", "A", "B", "LH", "LV", "CH", "CV", "strand", "RK4", "-"}:
        return s
    x = float(s)
    need(isfinite(x), "nonfinite cell")
    return int(x) if x.is_integer() else x


def tables():
    result = {}
    for name, count in COUNTS.items():
        with (HERE / (name + ".tsv")).open(encoding="utf-8", newline="") as f:
            rows = csv.DictReader(f, delimiter="\t")
            need(len(rows.fieldnames) == len(set(rows.fieldnames)), name)
            out = []
            for row in rows:
                need(None not in row, name)
                out.append({k: parse(v) for k, v in row.items()})
            need(len(out) == count, name)
            result[name] = out
    return result


def key(row):
    return row["s"], row["cross"], row["hz"]


def validate_panel(data):
    cases = {key(r): r for r in data["panel"]}
    need(tuple(cases) == KEYS, "panel order or coverage")
    scores = {(key(r), r["target"]): r for r in data["scores"]}
    need(set(scores) == set(product(KEYS, "RFT")), "missing score")
    for case, row in cases.items():
        baseline = scores[case, "R"]
        need(row["resolved"] and row["last"] < 0.05 and row["last_peak"] < 0.5, case)
        need(row["shortest_mm"] > 107 and row["pct_A"] > row["pct_B"] > 0, case)
        refine = case in SELECT or row["first"] > 0.05 or row["first_peak"] > 0.5
        need(row["rate"] == (11520 if refine else 5760), case)
        need(0 <= row["pass_36"] < 0.572 and 0 <= row["pass_144"] < 0.033, case)
        for ref in "RFT":
            r = scores[case, ref]
            need(r["ticks_A"] + r["ticks_B"] == 8 * case[2] and r["ties"] == 0, case)
            need(r["A"] > r["two"] > r["three"] > r["B"] > 0, (case, ref))
            for prefix in ("peak_", "line_", "xy_"):
                need(r[prefix + "A"] > r[prefix + "B"], (case, prefix))
            for m in ("A", "B"):
                need(r["peak_" + m] >= r[m] >= max(r["line_" + m], r["xy_" + m]), case)
            close((r["A"] ** 2 - r["B"] ** 2) / (2 * row["AB"]), r["margin"])
            close(r["towardA"] + r["margin"], baseline["margin"])
            shift = 0 if ref == "R" else row["R" + ref]
            need(abs(r["towardA"]) <= shift + 1e-7 and shift < baseline["margin"], case)
            for m in ("A", "B", "two", "three"):
                need(abs(r[m] - baseline[m]) <= shift + 1e-7, (case, ref, m))
        need(abs(row["RF"] - row["RT"]) <= row["FT"] <= row["RF"] + row["RT"], case)
    for ref, count, flips, budget, large in (
        ("R", 1, 0, 20, 0),
        ("F", 4, 5, 16, 17),
        ("T", 2, 3, 16, 32),
    ):
        group = [scores[k, ref] for k in KEYS]
        need(sum(r["ticks_A"] for r in group) == count, ref)
        need(sum(r["flips"] for r in group) == flips, ref)
        need(sum(r["B"] <= 14.4 for r in group) == budget, ref)
        need(sum(abs(r["B"] - scores[key(r), "R"]["B"]) >= 1 for r in group) == large, ref)
    switched = {(s, 60, hz) for s, hz in product((89, 90), (60, 90))}
    for ref, n in [("F", 25), ("T", 33)]:
        need(sum(abs(scores[k, ref]["A"] - scores[k, "R"]["A"]) >= 1 for k in KEYS) == n, ref)
        need(max(cases[k]["R" + ref] / scores[k, "R"]["margin"] for k in KEYS) < 0.656, ref)
    for ref, off_axis in [("F", 14.1730577), ("T", 13.1835423)]:
        close(sqrt(cases[PILOT]["R" + ref] ** 2 - scores[PILOT, ref]["towardA"] ** 2), off_axis)
    need(
        {k for k, r in cases.items() if r["step_36_72"] < r["step_72_144"]}
        == {(89, 60, 30), (89, 60, 60)},
        "step differences",
    )
    for ref in "FT":
        changes = {
            k for k in KEYS if (scores[k, ref]["B"] <= 14.4) != (scores[k, "R"]["B"] <= 14.4)
        }
        need(changes == switched, ref)
    need({k for k in KEYS if cases[k]["RT"] > scores[k, "R"]["B"]} == switched, "moved farther")
    need(sum(cases[k]["RF"] > scores[k, "R"]["B"] for k in KEYS) == 2, "144-step displacement")
    # Recover headline values directly from the 480 timestamped records.
    for pair in ("A_R", "B_R", "A_F", "B_F", "A_T", "B_T", "R_T", "F_T", "R_F"):
        a, b = pair.split("_")
        d = [r[pair] for r in data["pilot"]]
        ref = scores[PILOT, b]
        expected = ref[a] if a in "AB" else cases[PILOT][a + b]
        close(sqrt(fmean(x * x for x in d)), expected)
        if a in "AB":
            close(max(d), ref["peak_" + a])
    return cases, scores


def validate_detail(data, cases, scores):
    plans = (
        (1, 6),
        (2, 3),
        (3, 2),
        (6, 1),
        (36, 2),
        (36, 4),
        (72, 2),
        (144, 2),
        (144, 4),
        (288, 4),
        (576, 4),
    )
    for k in SELECT:
        steps = [r for r in data["ladder"] if key(r) == k]
        need(tuple((r["steps"], r["passes"]) for r in steps) == plans, k)
        for method, r in zip(("A", "two", "three", "B"), steps):
            close(scores[k, "R"][method], r["to_R"])
            close(scores[k, "T"][method], r["to_T"])
        close(steps[4]["to_T"], cases[k]["RT"])
        close(steps[8]["to_T"], cases[k]["FT"])
        close(steps[8]["to_R"], cases[k]["RF"])
        for r in steps:
            need(r["peak_T"] >= r["to_T"] and r["strain_pct"] >= 0, k)
            need((r["repeat"] == "-") == (r["steps"] >= 288), k)
        modes = {r["mode"]: r for r in data["inputs"] if key(r) == k}
        need(set(modes) == {"LH", "LV", "CH", "CV"}, k)
        for m, row in modes.items():
            need(row["last"] < 0.05 and row["last_peak"] < 0.5 and row["resolved"], (k, m))
            need(row["A"] > row["B"] and row["shortest_mm"] > 107, (k, m))
            close(row["margin"], (row["A"] ** 2 - row["B"] ** 2) / (2 * cases[k]["AB"]))
        close(modes["LH"]["to_LH"], 0)
        close(modes["CV"]["to_CV"], 0)
        close(modes["LH"]["to_CV"], modes["CV"]["to_LH"])
        for tag in ("A", "B", "margin", "ticks_A", "flips"):
            close(modes["LH"][tag], scores[k, "T"][tag])
    need(max(r["repeat"] for r in data["inputs"]) < 0.005, "third force loop")
    for row in data["common"]:
        need((row["rms"] == 0) == (row["mode"] == "CV"), "common grid")
        need(row["peak"] >= row["rms"], "common peak")
    for k in (DEFAULT, (90, 60, 90)):
        steps = [r for r in data["deep"] if key(r) == k]
        need([r["steps"] for r in steps] == [144, 288, 576, 1152, 2304], k)
        need((steps[1]["to_Q"] > steps[0]["to_Q"]) == (k != DEFAULT), "nonmonotone RMS")
        need(all(a["peak_Q"] > b["peak_Q"] for a, b in zip(steps, steps[1:])), "deep peaks")

    def pick(row, target):
        return row["A_" + target] < row["B_" + target]

    for row in data["turns"]:
        need(pick(row, "T") == pick(row, "U") == pick(row, "Q"), row)
        need(pick(row, "R") == pick(row, "saved"), row)
        close(row["microseconds"], round(1e6 * row["i"] / row["hz"]))
    for rec in data["recheck"]:
        k = key(rec)
        need(rec["rms"] < 0.00003 and rec["peak"] < 0.00025, k)
        subset = [r for r in data["turns"] if key(r) == k]
        for target in "FT":
            need(
                sum(pick(r, "R") != pick(r, target) for r in subset) == scores[k, target]["flips"],
                k,
            )
        need(rec["swaps"] == scores[k, "T"]["flips"], k)


def validate_grid(data):
    windows = data["windows"]
    groups = data["grid"]
    need([(r["cross"], r["hz"]) for r in groups] == list(product((0, 60), RATES)), "full grid")
    need(sum(r["ticks"] for r in groups) == 318864, "grid ticks")
    need(sum(r["ticks_A"] for r in groups) == 24, "grid A count")
    need(len(set(map(key, windows))) == 18, "grid settings with A wins")
    for g in groups:
        rates = (g["cross"], g["hz"])
        rows = [r for r in windows if key(r)[1:] == rates]
        need(g["settings"] == 91 and g["ticks"] == 8 * 91 * g["hz"], rates)
        need(g["min_gap"] > 12.96 and g["min_line"] > 13, "overall winner")
        need(g["ties"] == g["hidden"] == 0 and g["pieces"] == len(rows), rates)
        need(sum(r["before"] == "A" for r in rows) == g["ticks_A"], rates)
        need(sum(r["after"] == "A" for r in rows) == g["ticks_A"], rates)
        close(g["win_ms"], sum(r["ms"] for r in rows))
    for w in windows:
        s, cross, hz = key(w)
        need(0 <= s <= 90 and cross == 60 and hz in (60, 90), w)
        lo, hi = w["start"], w["end"]
        need(w["i"] - 1e-7 <= lo * hz < hi * hz <= w["i"] + 1 + 1e-7, w)
        close((hi - lo) * 1000, w["ms"])
        need(w["before"] == "A" or w["after"] == "A", w)
        need(w["B_mid"] - w["A_mid"] > 0.021 and w["A_saved"] < w["B_saved"], w)
        need(abs((lo + hi) * 5e5 - w["microseconds"]) < 0.501, w)


def validate_display(data):
    records = {(key(r), r["source"]): r for r in data["display"]}
    targets = {key(r): r for r in data["inputs"] if r["mode"] == "CV"}
    names = ("CV", "A", "B", "R")
    need(set(records) == set(product(SELECT, names)), "display rows")
    for k in SELECT:
        own = records[k, "CV"]
        close(own["tick"], 0)
        for name in names:
            r = records[k, name]
            if name in ("A", "B"):
                close(r["tick"], targets[k][name])
            for field in ("pin", "pin_peak", "cv_rms", "cv_peak"):
                close(r[field], own[field])
            need(0 < r["pin"] < r["pin_peak"] and 0 < r["edge"] and 0 < r["taper"], (k, name))
            need(r["cv_rms"] < 0.00017 and r["cv_peak"] < 0.0012, (k, name))
            # The dot product is measured directly on the sampled vectors.
            # Allow for each distance rounded to eight decimals in millimetres.
            close(r["full"] ** 2 - r["free"] ** 2 - r["pin"] ** 2, 2 * r["dot"], 1e-5)
            need(abs(r["dot"]) <= r["free"] * r["pin"] + 1e-6, (k, name))
            for policy in ("free", "full"):
                need(abs(r[policy] - r[policy + "_half"]) < 0.00011, (k, name))
                need(0 <= r[policy + "_peak"] - r[policy + "_peak_half"] < 0.054, (k, name))
                need(r[policy + "_peak"] >= r[policy], (k, name))
        for policy in ("tick", "free", "full"):
            need(records[k, "A"][policy] > records[k, "B"][policy] > records[k, "R"][policy], k)
        need((own["full"] < own["free"]) == (k == (90, 0, 60)), k)
    crossing = records[(90, 60, 15), "CV"]
    need(
        crossing["full"] > crossing["free"] and crossing["full_peak"] < crossing["free_peak"],
        "display tradeoff",
    )
    close(crossing["free"], 8.78000334)
    close(crossing["full"], 11.83285217)
    close(crossing["pin"], 9.07160870)
    close(crossing["edge"], 3.32102005)
    close(crossing["taper"], 3.23256594)
    close(crossing["free_peak"], 68.17123312)
    close(crossing["full_peak"], 65.20974599)


def validate_control(rows):
    # Work in displacement from the static equilibrium.
    k = 1 / (MASS * COMPLIANCE)
    d = DRAG / 2
    w = sqrt(k - d * d)
    exact = [
        0.02 * exp(-d * t) * (cos(w * t) + d * sin(w * t) / w)
        for t in (i / 60 for i in range(1, 13))
    ]
    for r in rows:
        need(r["still"] < 1e-5, "loaded equilibrium")
        if r["model"] == "RK4":
            need(r["peak"] < 0.003, "oscillator refinement")
            continue
        dt = 1 / r["steps_s"]
        fade = exp(-DRAG * dt)
        x, v = 0.02, 0
        errors = []
        for expected in exact:
            for _ in range(r["steps_s"] // 60):
                new_x = (x + dt * fade * v) / (1 + k * dt * dt)
                v = (new_x - x) / dt
                x = new_x
            errors.append(1000 * abs(x - expected))
        close(r["rms"], sqrt(fmean(e * e for e in errors)))
        close(r["peak"], max(errors))
        close(r["decay"], d + log(1 + k * dt * dt) / (2 * dt))
    close(rows[0]["rms"], rows[1]["rms"])
    need(rows[2]["rms"] > rows[1]["rms"], "single spring ordering")


def main():
    data = tables()
    cases, scores = validate_panel(data)
    validate_detail(data, cases, scores)
    validate_grid(data)
    validate_display(data)
    validate_control(data["control"])
    for name, svg in drawings(data).items():
        need(svg == (HERE / name).read_text(encoding="utf-8"), name)
        root = ElementTree.fromstring(svg)
        need(root.findtext("{*}title") and root.findtext("{*}desc"), name)
        need(not root.findall(".//{*}image") and not root.findall(".//{*}script"), name)
    mast, rms, peak = verify_pilot(data["pilot"], data["pose"])
    print(f"Wake OK. {len(data)} tables, 50 panel settings and 910 UI summaries checked.")
    print(f"Pilot in mm. Mast peak {mast:.7f}, independent 3/8 RMS {rms:.7f}, peak {peak:.7f}.")


if __name__ == "__main__":
    main()
