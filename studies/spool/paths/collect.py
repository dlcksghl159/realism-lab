"""Summarize public pointing and dragging trials in memory. No per-person exports."""
import argparse
from bisect import bisect_left
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import json
import math
from pathlib import Path
import re
import tarfile
import urllib.request


REV = "376fbd0640d99f1ae89d6384a42d51966e4a04f5"
ORIGIN = "https://codeload.github.com/leahkf/mouseandtouchinput/tar.gz/" + REV
INDEX = ("https://api.github.com/repos/leahkf/mouseandtouchinput/git/trees/" +
         REV + "?recursive=1")
CUTS = (0, 2, 4, 5, 6, 8, 9, 12, 16, 24, 32, 48, 64, 96, 128)
LABELS = tuple(map(str, CUTS)) + ("more",)
MATCH = re.compile(
    r"^alldata/[^/]+/UserId=(\d+)_ExperimentId=(\d+)_DeviceType=(DESKTOP|TOUCH)"
    r"_TaskId=\d+_TaskName=(Pointing|Dragging)_BlockIndex=(\d+)_Time=\d+\.json$"
)
FIELDS = ["device", "task", "block"]
VALID = "included"


def xy(p):
    x, y = p["X"], p["Y"]
    if not (math.isfinite(x) and math.isfinite(y)):
        raise ValueError("Expected finite coordinates")
    return x, y


def contacts(trial, touch):
    """Group one primary contact at a time. A cross-boundary press is ambiguous."""
    events = trial["touchEvents" if touch else "mouseEvents"]
    strokes = []
    active = None
    last = -math.inf
    for event in events:
        kind = event["e"]
        if touch:
            if kind not in ("touchstart", "touchmove", "touchend"):
                return "touch_other"
            fingers = event["fingers"]
            if len(fingers) != 1 or fingers[0]["isActiveTouch"] is not True:
                return "touch_multiple"
            key = fingers[0]["id"]
            point = fingers[0]["pt"]
        else:
            if kind == "mouseclick":
                continue
            if kind not in ("mousedown", "mousemove", "mouseup"):
                if active is None:
                    continue
                return "mouse_other"
            if kind == "mousemove" and active is None:
                continue
            if kind != "mousemove" and event["btn"] != 1:
                return "button"
            key = 1
            point = event["p"]
        t = event["t"]
        if not math.isfinite(t) or t < last:
            return "ordering"
        last = t
        if kind in ("touchstart", "mousedown"):
            if active is not None:
                return "nested"
            active = key
            strokes.append([t, []])
        if active is None or active != key:
            return "unpaired"
        strokes[-1][1].append(xy(point))
        if kind in ("touchend", "mouseup"):
            active = None
    return "unpaired" if active is not None else strokes


def measure(trial, device, task):
    if trial["restarts"]:
        return "restarted"
    stamps = [v["t"] for v in trial["taskEvents"] if v["e"] == "startAreaActive"]
    if len(stamps) != 1:
        return "activation_count"
    pairs = contacts(trial, device == "TOUCH")
    if isinstance(pairs, str):
        return pairs
    pointing = task == "Pointing"
    if len(pairs) != (2 if pointing else 1):
        return "contact_count"
    if pointing:
        if not pairs[0][0] <= stamps[0] <= pairs[1][0]:
            return "activation_time"
    elif stamps[0] != pairs[0][0]:
        return "activation_time"
    path = pairs[-1][1]
    down = path[0]
    end = math.dist(down, path[-1])
    peak = max(math.dist(down, point) for point in path)
    if not (0 <= end <= peak < math.inf):
        raise ValueError("Unrepresentable path")
    clean = trial["success"] is True and not trial["errors"] and not trial["isOutlier"]
    return "clean" if clean else "other", end, peak, len(path)


def stream(tar, expected):
    """Read the archive without unpacking it. Validate selected files at the pinned tree."""
    total = 0
    seen = set()
    with gzip.GzipFile(fileobj=tar) as unzipped, tarfile.open(
            mode="r|", fileobj=unzipped, bufsize=512*1024) as folder:
        for entry in folder:
            if not entry.isfile():
                continue
            path = entry.name.partition("/")[2]
            if path not in expected:
                continue
            size, digest = expected[path]
            if size != entry.size or size > 8_000_000 or path in seen:
                raise ValueError("Unexpected file or repeated log")
            seen.add(path)
            data = folder.extractfile(entry).read()
            tag = b"blob %d\0" % len(data)
            if hashlib.sha1(tag+data).hexdigest() != digest:
                raise ValueError("Log does not match the pinned repository")
            log = json.loads(data)
            total += 1
            if total % 250 == 0:
                print(total, "blocks read", flush=True)
            yield MATCH.fullmatch(path).groups(), log
    if seen != expected.keys():
        raise ValueError(f"Missing {len(expected)-len(seen)} logs")


def manifest():
    with urllib.request.urlopen(INDEX, timeout=60) as data:
        index = json.load(data)
    if index["truncated"] or index["sha"] != REV:
        raise ValueError("Incomplete tree")
    result = {}
    for entry in index["tree"]:
        path = entry["path"]
        if not path.startswith("alldata/") or not path.endswith(".json"):
            continue
        if "TaskName=Pointing" in path or "TaskName=Dragging" in path:
            if not MATCH.fullmatch(path):
                raise ValueError("Unexpected log name")
            result[path] = entry["size"], entry["sha"]
    if len(result) != 3137:
        raise ValueError(f"Expected 3137 logs, found {len(result)}")
    return result


def summarize(logs):
    files = Counter()
    counts = Counter()
    bins = Counter()
    coverage = defaultdict(set)
    stability = Counter()
    for (person, session, device, task, index), block in logs:
        unit = person, session
        group = device, task, int(index)
        if block["taskName"] != task or block["blockIndex"] != int(index):
            raise ValueError("Log and file disagree")
        skip = block["practice"] or block["skipped"] or index not in ("0", "1")
        files[(*group, "skipped" if skip else "read")] += 1
        for trial in block["trials"]:
            if skip:
                counts[(*group, "skipped")] += 1
                continue
            try:
                result = measure(trial, device, task)
            except (KeyError, IndexError, ValueError, TypeError):
                result = "invalid_fields"
            if isinstance(result, str):
                counts[(*group, result)] += 1
                continue
            counts[(*group, VALID)] += 1
            quality, end, peak, points = result
            a, b = bisect_left(CUTS, end), bisect_left(CUTS, peak)
            bins[(*group, quality, a, b)] += 1
            coverage[group].add(unit)
            if points >= 3:
                stability[(*group, "interior")] += 1
            if end != peak:
                stability[(*group, "end_shorter")] += 1
    paired = []
    for device in ("DESKTOP", "TOUCH"):
        for task in ("Pointing", "Dragging"):
            start, last = (coverage[(device, task, i)] for i in range(2))
            paired.append((device, task, len(start), len(last), len(start & last)))
    return {
        "coverage": (["device", "task", "first", "second", "both"], paired),
        "logs": (FIELDS+["status", "logs"], [(*k, files[k]) for k in sorted(files)]),
        "trials": (FIELDS+["status", "trials"], [(*k, counts[k]) for k in sorted(counts)]),
        "middle": (FIELDS+["observation", "trials"],
                   [(*k, stability[k]) for k in sorted(stability)]),
        "distances": (FIELDS+["kind", "end", "peak", "trials"],
                      [(*k[:-2], LABELS[k[-2]], LABELS[k[-1]], bins[k]) for k in sorted(bins)]),
    }


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path, help="New directory for the five aggregate tables")
    parser.add_argument("--archive", type=Path, help="Read the pinned .tar.gz from disk instead")
    args = parser.parse_args()
    if args.out.exists():
        raise FileExistsError(args.out)
    index = manifest()
    print("Reading", len(index), "blocks", flush=True)
    with (args.archive.open("rb") if args.archive else urllib.request.urlopen(
            ORIGIN, timeout=300)) as src:
        result = summarize(stream(src, index))
    args.out.mkdir(parents=True)
    for name, (headers, rows) in result.items():
        with (args.out / f"{name}.tsv").open("x", encoding="utf8", newline="") as dest:
            output = csv.writer(dest, delimiter="\t", lineterminator="\n")
            output.writerow(headers)
            output.writerows(rows)
        print(name, len(rows))


if __name__ == "__main__":
    run()
