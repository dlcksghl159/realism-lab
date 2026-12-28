"""Check the stored choices, then measure continuity. Uses only the Python standard library."""

from collections import Counter, defaultdict
from gzip import compress, decompress
from itertools import product
import argparse
import json
from math import atan2, ceil, degrees, hypot
from pathlib import Path
from statistics import median
import subprocess

from apertures import reference

HERE = Path(__file__).resolve().parent
RULES = ("short", 20, 50, 100, 200, 400, "first")
AMPLITUDES = (0, 4, 16, 64, 160)
PROFILES = ("idle", "cross", "door")
EAR = (2000, 5000)


def timeline(n, script, amp, phase, lookup):
    pulse = (-4, 2, -3, 1, 4, -2, 3, -1)
    for tick in range(120):
        z = {
            "idle": 5000,
            "cross": max(4400, min(5600, 3800 + 20 * tick)),
            "door": 4400,
        }[script]
        z += amp * pulse[(tick + phase) % 8] // 4
        open_now = ("L", "R", "", "LR")[tick // 30] if script == "door" else "LR"
        options = {k: lookup[z][k] for k in open_now}
        yield options


def check_paths(n, paths):
    lookup = {}
    for z, pair in paths.items():
        lookup[int(z)] = {}
        for key, r in zip("LR", pair, strict=True):
            total, seq = reference(key + "W" * (n - 1), EAR, (2000 + 4000 * n, int(z)))
            assert (
                key == r["key"] and abs(total - r["length"]) < 1e-6 and total <= 40000
            )
            assert list(seq[0][1]) == r["point"]
            u, v = r["point"]
            w = u - EAR[0]
            h = v - EAR[1]
            lookup[int(z)][key] = (total, (w / hypot(w, h), h / hypot(w, h)))
    return lookup


def wall(options, unit):
    z = 5000 + 1820 * unit[1] / unit[0]
    return int(
        not (
            ("L" in options and 1000 - 1e-6 <= z <= 2500 + 1e-6)
            or ("R" in options and 7500 - 1e-6 <= z <= 9000 + 1e-6)
        )
    )


def check(script, frames, rule, decisions):
    held = "-"
    filtered = None
    count = Counter(
        clips=1,
        frames=0,
        switches=0,
        wrong=0,
        invalid=0,
        muted=0,
        late=0,
        wall=0,
        failed=0,
    )
    extra = []
    delays = []
    for t, (options, key) in enumerate(zip(frames, decisions, strict=True)):
        if not options:
            count["invalid"] += int(key != "-")
            held = "-"
            filtered = None
            continue
        count["frames"] += 1
        count["invalid"] += int(key != "-" and key not in options)
        count["muted"] += int(key == "-")
        best = min(options, key=lambda k: (options[k][0], k))
        chosen = best
        if (
            rule != "short"
            and held in options
            and (rule == "first" or options[held][0] - options[best][0] <= rule)
        ):
            chosen = held
        assert chosen == key, (t, held, rule, chosen, key, options)
        if script == "door":
            count["late"] += int(key != best)
        if held != "-" and key != held:
            count["switches"] += 1
        if script == "cross" and t != 60:
            count["wrong"] += int(key != ("L" if t < 60 else "R"))
        extra.append(options[key][0] - options[best][0])
        bearing = options[key][1]
        count["wall"] += wall(options, bearing)
        if rule == "short":
            if filtered is None:
                filtered = bearing
            else:
                x, y = (0.85 * a + 0.15 * b for a, b in zip(filtered, bearing))
                filtered = (x / hypot(x, y), y / hypot(x, y))
            count["smoothed_wall"] += wall(options, filtered)
            # Secondary check. A tangent can miss by a fraction of a degree.
            shown = degrees(atan2(filtered[1], filtered[0]))
            error = min(
                abs(shown - degrees(atan2(b, a))) for _, (a, b) in options.values()
            )
            count["outside_5"] += int(error > 5)
            count["outside_15"] += int(error > 15)
        held = key
    if script == "cross":
        if decisions[-1] != "R":
            count["failed"] += 1
        else:
            delays.append(decisions.rfind("L") + 1 - 61)
    assert count["invalid"] == count["muted"] == count["late"] == count["wall"] == 0
    return count, extra, delays


def stats(seq):
    if not seq:
        return None
    return [
        round(x, 6)
        for x in (median(seq), sorted(seq)[ceil(0.95 * len(seq)) - 1], max(seq))
    ]


def combine(results):
    total = Counter()
    offsets = []
    time = []
    for c, d, t in results:
        total.update(c)
        offsets.extend(d)
        time.extend(t)
    return {**total, "extra": stats(offsets), "delay": stats(time)}


def evaluate(data):
    assert data["rules"] == list(RULES)
    bins = defaultdict(list)
    for i, capture in enumerate(data["capture"], 1):
        assert capture["n"] == i
        lookup = check_paths(i, capture["paths"])
        for expected, (script, amp, phase, out) in zip(
            product(PROFILES, AMPLITUDES, range(8)), capture["runs"], strict=True
        ):
            assert expected == (script, amp, phase)
            frames = list(timeline(i, script, amp, phase, lookup))
            for rule, s in zip(RULES, out, strict=True):
                result = check(script, frames, rule, s)
                for group in ("all", "n" + str(i) + "/" + str(amp)):
                    bins[group + "/" + script + "/" + str(rule)].append(result)
                if i == 1 and amp <= 16:
                    subset = "fit"
                elif amp <= 16:
                    subset = "other"
                else:
                    subset = "higher"
                bins[subset + "/" + script + "/" + str(rule)].append(result)
    assert len(data["capture"]) == 4
    results = {k: combine(v) for k, v in bins.items()}
    selected = next(
        (k for k in RULES[1:-1] if not results[f"fit/idle/{k}"]["switches"]), None
    )
    return {"selected": selected, "scores": results}


if __name__ == "__main__":
    if not __debug__:
        raise ValueError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    m = p.add_mutually_exclusive_group()
    m.add_argument("--write", action="store_true")
    m.add_argument("--archive", action="store_true")
    args = p.parse_args()
    raw = HERE / "continuous.json.gz"
    file = HERE / "continuity.json"
    buf = (
        decompress(raw.read_bytes())
        if args.archive
        else subprocess.check_output(["node", str(HERE / "continuous.mjs")])
    )
    report = evaluate(json.loads(buf))
    text = (
        json.dumps(report, allow_nan=False, sort_keys=True, indent=2) + "\n"
    ).encode()
    if args.write:
        raw.write_bytes(compress(buf, mtime=0))
        file.write_bytes(text)
    assert buf == decompress(raw.read_bytes()) and text == file.read_bytes()
    pick = report["selected"]
    print("selected", pick)
    for group in ("fit", "other", "higher", "all"):
        for k in RULES if group == "all" else ["short", pick]:
            a, b = (
                report["scores"][f"{group}/{case}/{k}"] for case in ("idle", "cross")
            )
            print(
                group,
                k,
                a["switches"],
                b["switches"],
                b["wrong"],
                b["failed"],
                b["delay"],
                b["extra"],
                a.get("smoothed_wall"),
                b.get("smoothed_wall"),
            )
