"""An interval-based reference, independent of the event loop and rendering code."""
import argparse
import csv
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASES = "free tap four five long release ready repeat again neutral-free neutral reverse-free reverse half-free half".split()
MODES = "block coast fresh hold queue".split()
STEPS = range(1, 57)
RUNS = [("free", "fresh"), ("long", "block"), ("reverse", "coast"), ("repeat", "fresh"),
        ("again", "fresh"), ("long", "hold"), ("release", "queue")]


TRANSFERS = "long between repeat release tap-timer tap-keep between-timer between-keep".split()
PAIRS = [("long", "fresh"), ("between", "fresh"), ("long", "level"), ("between", "level"),
         ("between", "hold"), ("tap-timer", "fresh"), ("tap-keep", "fresh"), ("between-keep", "hold")]


def require(ok, label):
    if not ok:
        raise AssertionError(label)


def holds(case):
    if case.endswith("free"):
        return []
    case = case.removesuffix("-keep").removesuffix("-timer")
    if case == "between":
        return [(10, 32), (32, 34)]
    if case == "again":
        return [(10, 15), (37, 39)]
    duration = {"tap": 1, "four": 4, "five": 5, "release": 22}.get(case, 24)
    return [(10, 10 + duration)]


def steer(case, t):
    if 14 <= t < 18:
        return {"neutral": 0, "reverse": -8, "half": 4}.get(case.split("-")[0], 8)
    return 8


def delivered(case, t):
    out = "R+" if t == 1 else ""
    if case == "reverse":
        out += {14: "R-L+", 18: "L-R+"}.get(t, "")
    if case == "repeat" and t in (15, 32):
        out += "B*"
    for lo, hi in holds(case):
        out += "B+" if t == lo else "B-" if t == hi else ""
    return out or "-"


def replay(case, mode):
    windows = holds(case)
    if mode == "level":
        # Consecutive equal samples merge adjacent presses. The independent
        # delivery record below still contains the actual intervening release.
        levels = {t for lo, hi in windows for t in range(lo, hi)}
        windows = list(zip(sorted(t for t in levels if t-1 not in levels),
                           sorted(t+1 for t in levels if t+1 not in levels)))
    ready = 10 if case == "ready" else 32
    # A press is a half-open interval. Select the first eligible interval.
    # In the deliberately sticky queue the right endpoint does not limit eligibility.
    activation = owner = 0
    for press_id, (lo, hi) in enumerate(windows, 1):
        candidate = max(ready, lo)
        if lo >= ready or mode == "queue" or (mode == "hold" and candidate < hi):
            activation, owner = candidate, press_id
            break
    rejected = [lo for i, (lo, _) in enumerate(windows, 1) if (i, lo) != (owner, activation)]
    hidden = set(range(10, 18)) if case.endswith(("-keep", "-timer")) else set()
    flags = set()
    for denied in rejected:
        candidates = [t for t in STEPS if t >= denied and t not in hidden]
        if case.endswith("-timer"):
            candidates = [t for t in candidates if t < denied + 6]
        flags.update(candidates[:6])
    rows = {}
    for t in STEPS:
        first = next((i for i, (lo, _) in enumerate(windows, 1) if lo == t), 0)
        last = next((i for i, (_, hi) in enumerate(windows, 1) if hi == t), 0)
        held = next((i for i, (lo, hi) in enumerate(windows, 1) if lo <= t < hi), 0)
        speed = steer(case, t)
        move = speed
        if held and windows[held - 1][0] in rejected:
            previous = steer(case, windows[held - 1][0] - 1)
            move = {"block": 0, "coast": previous}.get(mode, speed)
        bonus = 12 if activation and activation <= t < activation + 6 else 0
        rows[t] = dict(press=first, release=last, held=held, denied=first if t in rejected else 0,
                       consumed=owner if activation == t else 0, axis=speed / 8, move=move, bonus=bonus,
                       draw_step=9 if t in hidden else t, pixel_flag=int(t in flags))
        rows[t]["red"] = 176 + sum(r["move"] + r["bonus"] for r in rows.values())
        rows[t]["white"] = 176 + sum(steer(case, j) for j in rows)
        shown = rows[rows[t]["draw_step"]]
        rows[t]["pixel_red"] = shown["red"]
        rows[t]["pixel_white"] = shown["white"]
    errors = [t for t, f in rows.items() if f["move"] != steer(case, t)]
    loss = sum(steer(case, t) - rows[t]["move"] for t in range(1, 41))
    path = sum(abs(steer(case, t)) - abs(rows[t]["move"]) for t in range(1, 41))
    first = next((t for t in errors if steer(case, t)), 0)
    back = next((t for t in STEPS if t > first and steer(case, t) and t not in errors), 0)
    summary = dict(steering_gap=loss, path_loss=path, wrong=len(errors),
                   resume_ms=(back-first)*50 if first else 0,
                   peak_x=max(abs(r["red"] - r["white"]) for r in rows.values()),
                   white40=rows[40]["white"], red40=rows[40]["red"], **{"pass": int(rows[40]["red"] >= 464)},
                   activation=activation, owner=owner,
                   still_held=int(rows[activation]["held"] == owner) if activation else "-",
                   first_flag=min(flags, default=0), flag_frames=len(flags))
    return summary, rows


def table(filename):
    with (HERE / filename).open(encoding="utf-8", newline="") as file:
        return list(csv.DictReader(file, delimiter="\t"))


def match(observed, expected, key):
    require(observed.keys() == expected.keys(), (key, observed.keys() ^ expected.keys()))
    for name, target in expected.items():
        actual = observed[name]
        ok = actual == target if isinstance(target, str) else float(actual) == target
        require(ok, (key, name, actual, target))


def verify(batch, cases, rules, runs):
    scores = table(batch + ".tsv")
    require(len(scores) == len(cases) * len(rules), "Unexpected comparison count")
    for record, key in zip(scores, ((c, r) for c in cases for r in rules)):
        summary, _ = replay(*key)
        match(record, {"input": key[0], "rule": key[1], **summary}, key)
    traces = table(batch + "-keys.tsv")
    require(len(traces) == len(runs) * len(STEPS), "Unexpected key sample count")
    records = iter(traces)
    for case, mode in runs:
        _, steps = replay(case, mode)
        for t, values in steps.items():
            match(next(records), {"input": case, "rule": mode, "t": t, "events": delivered(case, t),
                                  **values}, (case, mode, t))
    print(batch, len(scores), "comparisons,", len(traces), "keyboard and pixel samples")


def score():
    # The chosen command contract is a separate target, never inferred from a player's keys.
    lines = ["batch\trule\tcontract\tn\texact\tunexpected\tmissing\tsteering_fail\tno_flag"]
    for batch in ("course", "transfer"):
        records = table(batch + ".tsv")
        for rule in dict.fromkeys(r["rule"] for r in records):
            cases = [r for r in records if r["rule"] == rule]
            for contract in ("fresh", "hold"):
                exact = unexpected = missing = steering_fail = no_flag = 0
                for record in cases:
                    name = record["input"]
                    ready = 10 if name == "ready" else 32
                    target = (0, 0)
                    for i, (lo, hi) in enumerate(holds(name), 1):
                        if lo >= ready or (contract == "hold" and hi > ready):
                            target = max(ready, lo), i
                            break
                    actual = int(record["activation"]), int(record["owner"])
                    exact += actual == target
                    unexpected += actual != target and actual[0] > 0
                    missing += actual != target and target[0] > 0
                    steering_fail += int(record["wrong"]) > 0
                    no_flag += bool(holds(name)) and ready > 10 and record["flag_frames"] == "0"
                fields = batch, rule, contract, len(cases), exact, unexpected, missing, steering_fail, no_flag
                lines.append("\t".join(map(str, fields)))
    return "\n".join(lines) + "\n"


def check_catalog():
    html = (HERE / "index.html").read_text(encoding="utf-8")
    labels = json.loads(re.search(r'<script type="application/json" id="words">(.*?)</script>', html, re.S)[1])
    editions = ["en", "ko", "ja", "zh-Hans", "zh-Hant", "es", "pt-BR", "de", "fr"]
    require(list(labels) == re.findall(r'<option value="([^"]+)" lang=', html) == editions, "Language menu")
    require(html.count("default-src 'none';") == 1, "Offline policy and hosted transform")
    require('<select id="language">' in html and html.count("<canvas ") == 1, "One game and selector")

    def shape(entry):
        if isinstance(entry, dict):
            return {key: shape(value) for key, value in entry.items()}
        if isinstance(entry, list):
            return [shape(value) for value in entry]
        require(isinstance(entry, str) and entry.strip(), "Missing translation")
        return sorted(re.findall(r"\{[^}]+\}", entry))

    for name, label in labels.items():
        require(shape(label) == shape(labels["en"]), name + " translation shape")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--scores", action="store_true", help="print the contract table")
    if cli.parse_args().scores:
        print(score(), end="")
        raise SystemExit
    verify("course", CASES, MODES, RUNS)
    verify("transfer", TRANSFERS, ["fresh", "level", "hold"], PAIRS)
    plain = replay("long", "fresh")[1]
    between = replay("between", "fresh")[1]
    require(all(bool(plain[t]["held"]) == bool(between[t]["held"]) for t in STEPS),
            "The paired level histories are no longer identical")
    require((plain[32]["consumed"], between[32]["consumed"]) == (0, 2),
            "The delivered histories must require distinct new-press decisions")
    require(replay("long", "level") == replay("between", "level"),
            "The sampler should be unable to tell these histories apart")
    require(score() == (HERE / "contracts.tsv").read_text(encoding="utf-8"), "Contract scores")
    check_catalog()
    print("Two separate activation contracts and nine language dictionaries")
