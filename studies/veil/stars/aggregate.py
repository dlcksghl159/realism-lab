"""Create only aggregate distance comparisons from the authors' pinned public files.

No project credentials or packages are needed. Run with --verify to read the
public CSVs in memory. The offline check does not call the download function.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import re
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from itertools import product
from pathlib import Path
from statistics import fmean, median
from urllib.error import URLError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
SOURCE = "ambikabansal/Virtual-Environments"
COMMIT = "c9a4acd6acf976178a270b2bbef4b616498a1772"
DIGEST = "1ba63eeca35471c554c84a8b48f77b4f204882077b17ed6a7c1f48a99b72c975"
TASKS = ("stop", "adjust")
LEVELS = ("L", "M", "D")
PAIRS = ("DL", "ML", "DM")  # first minus second
METRICS = ("magnitude", "signed", "gain_error")
SPEEDS = (1, 5, 10)
DISTANCES = (10, 15, 20, 25, 30, 40)
TOL = 1e-12


def require(ok, why):
    if not ok:
        raise ValueError(why)


def fetch(url, limit):
    for attempt in range(3):
        try:
            with urlopen(url, timeout=30) as f:
                require(f.status == 200 and f.url.startswith("https://"), "Unexpected response")
                raw = f.read(limit + 1)
                require(len(raw) <= limit, "Response over size limit")
                return raw
        except (URLError, TimeoutError, ConnectionError):
            if attempt == 2:
                raise


def download():
    api = f"https://api.github.com/repos/{SOURCE}/git/trees/{COMMIT}?recursive=1"
    tree = json.loads(fetch(api, 500000))
    require(not tree["truncated"], "Incomplete file list")
    paths = sorted(item["path"] for item in tree["tree"]
                   if item["type"] == "blob" and re.fullmatch(r"Data_Density/P[0-9]+\.csv", item["path"]))
    require(len(paths) == 17, "Expected 17 public files")
    prefix = f"https://raw.githubusercontent.com/{SOURCE}/{COMMIT}/"
    with ThreadPoolExecutor(max_workers=4) as pool:
        files = list(pool.map(lambda path: fetch(prefix + path, 10000), paths))
    hashes = sorted(hashlib.sha256(b).digest() for b in files)
    require(len(set(hashes)) == 17, "Duplicate file")
    require(hashlib.sha256(b"".join(hashes)).hexdigest() == DIGEST, "Different source bytes")
    return files


def cells(data):
    values = {}
    counts = Counter()
    for number, raw in enumerate(data):
        bucket = defaultdict(list)
        for row in csv.reader(io.StringIO(raw.decode("utf-8-sig"))):
            if not row:
                continue
            counts["rows"] += 1
            require(len(row) == 5, "Unexpected schema")
            density, speed, value, distance, task = (s.strip() for s in row)
            require(task in ("1", "2"), "Task labels changed")
            task = TASKS[int(task) - 1]
            counts["rows_" + task] += 1
            if density == "N":
                counts["other_" + task] += 1
                continue
            if density not in LEVELS:
                counts["unknown_code"] += 1
                continue
            speed, value, distance = int(speed), float(value), int(distance)
            require(speed in SPEEDS and distance in DISTANCES, "Unrecognized design cell")
            bucket[number, task, density, speed, distance].append(value)
        for k, group in bucket.items():
            if len(group) != 1:
                counts["duplicate_rows"] += len(group)
            elif not math.isfinite(group[0]) or group[0] <= 0:
                counts["invalid"] += 1
            else:
                values[k] = group[0]
    return values, counts


def quartile(data, q):
    ordered = sorted(data)
    t = q * (len(ordered) - 1)
    i = int(t)
    return ordered[i] + (t - i) * (ordered[math.ceil(t)] - ordered[i])


def exclusions(values):
    by_condition = defaultdict(list)
    kept = {}
    fast = {k for k, x in values.items() if x / k[3] < 0.5}
    for k, x in values.items():
        if k not in fast:
            by_condition[k[1:]].append(x)
    for k, x in values.items():
        if k in fast:
            continue
        group = by_condition[k[1:]]
        a, b = quartile(group, .25), quartile(group, .75)
        margin = (b - a) * 1.5
        if a - margin <= x <= b + margin:
            kept[k] = x
    return kept, fast


def complete(values, levels):
    ids = {key[0] for key in values}
    return sorted(i for i in ids if all((i, task, level, s, d) in values
                  for task, level, s, d in product(TASKS, levels, SPEEDS, DISTANCES)))


def measure(task, x, distance, metric):
    g = distance / x if task == "stop" else x / distance
    if metric == "magnitude":
        return abs(math.log(g))
    if metric == "signed":
        return math.log(g)
    if metric == "gain_error":
        return abs(g - 1)
    raise ValueError("Unrecognized measure")


def contrasts(data, ids, task, speed, pair, metric):
    first, second = pair
    result = {}
    for i in ids:
        row = {}
        for d in DISTANCES:
            a = data.get((i, task, first, speed, d))
            b = data.get((i, task, second, speed, d))
            if a is not None and b is not None:
                row[d] = measure(task, a, d, metric) - measure(task, b, d, metric)
        if row:
            result[i] = row
    return result


def direction(v):
    return -1 if v < -TOL else 1 if v > TOL else 0


def averages(delta, omit=None):
    return {i: fmean(x for d, x in vals.items() if d != omit)
            for i, vals in delta.items() if any(d != omit for d in vals)}


def stats(delta):
    means = averages(delta)
    require(len(means) >= 2, "Insufficient files to summarize this cell")
    counts = Counter(map(direction, means.values()))
    minus_file = [fmean(v for i, v in means.items() if i != j) for j in means]
    minus_distance = [fmean(averages(delta, d).values()) for d in DISTANCES]
    return (len(means), sum(map(len, delta.values())), counts[-1], counts[0], counts[1],
            fmean(means.values()), median(means.values()), min(minus_file), max(minus_file),
            min(minus_distance), max(minus_distance))


def compare_ends(slow, fast):
    # Use identical distances from each file at both speeds when comparing signs.
    diff, crossings = {}, Counter()
    for i, entries in slow.items():
        common = sorted(entries.keys() & fast.get(i, {}).keys())
        if not common:
            continue
        diff[i] = {d: fast[i][d] - entries[d] for d in common}
        a = direction(fmean(entries[d] for d in common))
        b = direction(fmean(fast[i][d] for d in common))
        crossings[a, b] += 1
    turns = [crossings[a, b] for a, b in product((-1, 0, 1), repeat=2)]
    return (*stats(diff), *turns)


def tsv(rows):
    def cell(x):
        return f"{x:.9f}" if isinstance(x, float) else str(x)

    return "".join("\t".join(map(cell, row)) + "\n" for row in rows)


def output(files):
    values, counts = cells(files)
    adjusted, fast = exclusions(values)
    ids = sorted({k[0] for k in values})
    both = complete(values, "DL")
    three = complete(values, LEVELS)
    require(len(ids) == len(files) == 17, "Each file should have a density cell")
    basics = [(k, counts[k]) for k in
              "rows rows_stop rows_adjust other_stop other_adjust unknown_code duplicate_rows invalid".split()]
    basics += [("files", len(files)), ("usable", len(values)),
               ("absent", len(files) * 108 - len(values)), ("complete_DL", len(both)),
               ("complete_DML", len(three)), ("low_ratio", len(fast)),
               ("outside_fences", len(values) - len(adjusted) - len(fast)), ("after_both", len(adjusted))]
    coverage = [("task", "level", "speed", "slots", "usable", "low_ratio", "outside_fences", "kept")]
    for task, level, speed in product(TASKS, LEVELS, SPEEDS):
        keys = [k for k in values if k[1:4] == (task, level, speed)]
        a = sum(k in fast for k in keys)
        b = sum(k in adjusted for k in keys)
        coverage.append((task, level, speed, 6 * len(files), len(keys), a, len(keys) - a - b, b))
    labels = "files pairs negative tie positive mean median min_file max_file min_dist max_dist".split()
    effects = [("sample", "metric", "task", "pair", "speed", *labels)]
    transitions = [("sample", "metric", "task", "pair", *labels,
                    "nn", "nz", "np", "zn", "zz", "zp", "pn", "pz", "pp")]
    for sample, metric, task, pair in product(("complete", "available", "filtered"), METRICS, TASKS, PAIRS):
        group = ids
        if sample == "complete":
            group = both if pair == "DL" else three
        source = adjusted if sample == "filtered" else values
        by_speed = {s: contrasts(source, group, task, s, pair, metric) for s in SPEEDS}
        for speed in SPEEDS:
            effects.append((sample, metric, task, pair, speed, *stats(by_speed[speed])))
        transitions.append((sample, metric, task, pair, *compare_ends(by_speed[1], by_speed[10])))
    return {"coverage.tsv": tsv(coverage), "ledger.tsv": tsv([("group", "count"), *basics]),
            "effects.tsv": tsv(effects), "switches.tsv": tsv(transitions)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--verify", action="store_true", help="Download the pinned measurements and compare aggregates")
    mode.add_argument("--write", action="store_true", help="Download the pinned measurements and write aggregates")
    args = parser.parse_args()
    out = output(download())
    for name, text in out.items():
        path = ROOT / name
        if args.write:
            path.write_text(text, encoding="utf-8", newline="\n")
        require(path.read_text(encoding="utf-8") == text, f"Recheck {name}")
    print(out["ledger.tsv"])
    print("Recomputed 162 effects and 54 comparisons of fast and slow.")


if __name__ == "__main__":
    main()
