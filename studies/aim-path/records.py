"""Read the pinned public benchmark in memory and retain only selected movement trials."""
from __future__ import annotations

from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from math import isfinite
import re
from time import sleep
from urllib.request import Request, urlopen

from paths import LAYOUT, Trial

VERSION = "e759566c46ef9db3549aad2b732bf1b010bf9677"
REPO = "ntu-hci-lab/PartyAssist"
TREE = f"https://api.github.com/repos/{REPO}/git/trees/{VERSION}?recursive=1"
RAW = f"https://raw.githubusercontent.com/{REPO}/{VERSION}/"
ROOT = "deidentified_test_data/data/results/"
TRAIN = (1, 3, 5, 7)
TEST = (0, 2, 4, 6, 8)
TRAIN_DIGEST = "658c9cd7623f7e1c8f092ad314c1ea1ad1cf0db8f870f52451bd973795aca090"


def fetch(url):
    # Keep paths from failed requests out of console output.
    for attempt in range(3):
        try:
            req = Request(url, headers={"User-Agent": "aim-path-public-benchmark"})
            with urlopen(req, timeout=35) as reply:
                return reply.read()
        except OSError:
            if attempt == 2:
                raise RuntimeError("Public source unavailable. No substitution made.") from None
            sleep(2**attempt)


def listing():
    tree = json.loads(fetch(TREE))
    if tree["sha"] != VERSION or tree["truncated"]:
        raise ValueError("Unexpected source listing")
    pattern = re.compile(ROOT + r"participant_[0-9a-f]{8}/analog_move_001\.json")
    files = sorted((r["path"], r["sha"], r["size"]) for r in tree["tree"]
                   if r["type"] == "blob" and pattern.fullmatch(r["path"]))
    if len(files) != 80 or len({f[0] for f in files}) != 80:
        raise ValueError("Unexpected number of source folders")
    digest = hashlib.sha256("".join(f[1] for f in files[:32]).encode()).hexdigest()
    if digest != TRAIN_DIGEST:
        raise ValueError("Unexpected calibration partition")
    return files


def point(pair):
    x, y = pair
    if not all(type(v) in (int, float) and isfinite(v) for v in (x, y)):
        raise ValueError("coordinate")
    if not (0 <= x <= 1200 and 0 <= y <= 800):
        raise ValueError("canvas")
    return complex(x, y)


def decode(row, person):
    number = row["trial_number"]
    layout = LAYOUT[number]
    target = point((row["target_x"], row["target_y"]))
    r = row["target_radius"]
    if not (type(r) in (int, float) and isfinite(r) and abs(r - layout.radius) <= 0.001):
        raise ValueError("radius")
    if (row["sequence_index"] != (number-1) % 9 + 1 or row["position_index"] != layout.spoke
            or abs(target - layout.target) > 0.001):
        raise ValueError("schedule")
    coords = row["joystick_trajectory"]["coordinates"]
    buttons = row["press_locations"]["coordinates"]
    if (not isinstance(coords, list) or not isinstance(buttons, list)
            or len(coords) != row["trace_points_count"] or len(buttons) != row["press_points_count"]):
        raise ValueError("counts")
    path = tuple(map(point, coords))
    presses = tuple(map(point, buttons))
    if not presses or abs(presses[-1] - target) > r:
        raise ValueError("confirmation")
    disagree = bool(path) and abs(path[-1] - presses[-1]) > 0.001
    return Trial(person, number, target, r, path, sum(abs(p-target) > r for p in presses), disagree)


def select(rows, person, spokes):
    needed = {n for n, layout in LAYOUT.items() if layout.spoke in spokes}
    grouped = defaultdict(list)
    audit = Counter()
    for row in rows:
        n = row.get("trial_number")
        if type(n) is not int or n not in LAYOUT:
            audit["unknown_key"] += 1
        elif n in needed:
            grouped[n].append(row)
    trials = []
    for n in sorted(needed):
        copies = grouped[n]
        if not copies:
            audit["missing"] += 1
            continue
        if len(copies) > 1:
            audit["extra_copies"] += len(copies) - 1
            if any(row != copies[0] for row in copies[1:]):
                audit["conflicting"] += 1
                continue
            audit["identical"] += 1
        try:
            trial = decode(copies[0], person)
        except (KeyError, TypeError, ValueError, OverflowError) as exc:
            audit["invalid"] += 1
            reason = str(exc) if str(exc) in (
                "coordinate", "canvas", "radius", "schedule", "counts", "confirmation") else "schema"
            audit["invalid_" + reason] += 1
            continue
        audit["valid"] += 1
        audit["empty"] += not trial.path
        audit["disagree"] += trial.end_disagrees
        trials.append(trial)
    return trials, audit


def read_one(task):
    person, (path, sha, size), spokes = task
    body = fetch(RAW + path)
    if len(body) != size or hashlib.sha1(b"blob %d\0" % size + body).hexdigest() != sha:
        raise ValueError("Source identity mismatch")
    rows = json.loads(body)["metrics"]["trials"]
    return select(rows, person, spokes)


def load(files, spokes):
    trials, audit = [], Counter()
    tasks = [(i, item, spokes) for i, item in enumerate(files)]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for part, counts in pool.map(read_one, tasks):
            trials.extend(part)
            audit.update(counts)
    return trials, audit


def calibration():
    return load(listing()[:32], TRAIN)
