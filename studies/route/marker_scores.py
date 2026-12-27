"""Recompute coverage, abstentions and motion from paired screen rectangles."""

import argparse
import gzip
from hashlib import sha256
from itertools import product
import json
import math
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
LOCK = HERE / "marker-lock.json"
ROOT = HERE.parents[1]
CACHE = ROOT / ".local/route"
PILOT = ((360, 650), (832, 372), (1360, 765))
SIZES = ((320, 568), (393, 852), (700, 350), (906, 412), (1248, 702), (1706, 960))
SOURCES = """studies/route/marker-plan.md studies/route/marker_scores.py studies/route/wayfinding.js studies/route/signs.mjs
studies/route/driver.mjs studies/route/margin.mjs skills/realism-lab/scripts/marker.mjs
skills/realism-lab/scripts/boom.mjs skills/realism-lab/scripts/cover.mjs skills/realism-lab/scripts/lead.mjs
skills/realism-lab/scripts/ticks.mjs skills/realism-lab/scripts/motor.mjs docs/route/hall/depot.bin
docs/fonts/barlow.woff2 docs/fonts/instrument.woff2""".split()
SOURCES += [
    "web/route/" + k + ".js"
    for k in "marker panel stage run shift courier depot floor chase protect envelope cue".split()
]
SOURCES += ["web/route/index.html", "web/route/route.css"]


def sheet():
    def digest(s):
        file = ROOT / s
        raw = file.read_bytes()
        if file.suffix not in (".bin", ".woff2"):
            raw = raw.replace(b"\r\n", b"\n")
        return sha256(raw).hexdigest()

    return dict(files={s: digest(s) for s in sorted(SOURCES)})


def rect(a):
    assert len(a) == 4 and all(math.isfinite(k) for k in a)
    assert a[0] < a[2] and a[1] < a[3]


def hit(p, q):
    return max(p[0], q[0]) < min(p[2], q[2]) and max(p[1], q[1]) < min(p[3], q[3])


def center(p):
    return ((p[0] + p[2]) / 2, (p[1] + p[3]) / 2)


def quant(values, p):
    return sorted(values)[math.ceil(len(values) * p) - 1]


def evaluate(shots):
    rows = sum(len(s["rows"]) for s in shots)
    assert rows > 0
    move = []
    result = dict(eligible=rows)
    for index, key in ((4, "old"), (5, "new")):
        steps = []
        counts = dict(player=0, hud=0, off=0, hidden=0)
        extreme = []
        interrupted = []
        runs = []
        for s in shots:
            w, h = s["w"], s["h"]
            scale = min(w, h)
            before = -1
            prev = gap = None
            length = 0
            for row in s["rows"]:
                frame, label, box, controls, old, new = row
                assert type(frame) is int and before < frame <= math.ceil(
                    s["steps"] / 4
                )
                assert label and len(controls) >= 3 and old
                if before != frame - 1 or (length and gap and gap[1] != label):
                    if length:
                        runs.append(length)
                    length = 0
                    gap = None
                before = frame
                if box:
                    rect(box)
                for a in controls:
                    rect(a)
                mark = row[index]
                if mark is None:
                    counts["hidden"] += 1
                    if length == 0:
                        gap = prev
                    length += 1
                    prev = None
                    continue
                assert len(mark) == 2
                for p in mark:
                    rect(p)
                if box and any(hit(p, box) for p in mark):
                    counts["player"] += 1
                if any(hit(p, q) for p in mark for q in controls):
                    counts["hud"] += 1
                if any(p[0] < 0 or p[1] < 0 or p[2] > w or p[3] > h for p in mark):
                    counts["off"] += 1
                xy = center(mark[0])
                if length:
                    if gap and gap[1] == label:
                        interrupted.append(
                            [
                                math.dist(xy, gap[2]) / scale,
                                length,
                                w,
                                s["path"],
                                s["look"],
                                frame,
                                label,
                            ]
                        )
                    runs.append(length)
                    length = 0
                    gap = None
                if index == 5:
                    move.append(math.dist(xy, center(old[0])))
                if prev and prev[0] == frame - 1 and prev[1] == label:
                    step = math.dist(xy, prev[2]) / scale
                    steps.append(step)
                    if not extreme or step > extreme[0]:
                        extreme = [step, w, s["path"], s["look"], frame, label]
                prev = (frame, label, xy)
            if length:
                runs.append(length)
        assert sum(runs) == counts["hidden"]
        result[key] = dict(
            gaps=len(runs),
            longest=max(runs, default=0),
            returnSame=len(interrupted),
            farReturns=sum(x[0] > 0.25 for x in interrupted),
            worstReturn=max(interrupted, default=None),
            **counts,
            visible=1 - counts["hidden"] / rows,
            transitions=len(steps),
            p95=quant(steps, 0.95),
            large=sum(v > 0.25 for v in steps),
            maximum=extreme,
        )
    result["offset"] = dict(
        median=median(move),
        mean=sum(move) / len(move),
        p95=quant(move, 0.95),
        maximum=max(move),
    )
    return result


def score(doc, pilot=False):
    sizes = PILOT if pilot else SIZES
    looks = ("normal", "pilot") if pilot else ("normal", "sweep", "back")
    paths = ("jump", "bridge", "recover")
    shots = doc["shots"]
    assert doc["browser"] and [
        (x["w"], x["h"], x["look"], x["path"]) for x in shots
    ] == [(*size, k, p) for size, k, p in product(sizes, looks, paths)]
    for x in shots:
        assert x["device"] == ("touch" if x["w"] < 1000 else "keyboard")
        assert len(x["rows"]) >= 100
    for path in paths:
        match = [x for x in shots if x["path"] == path]
        assert len({x["steps"] for x in match}) == 1
        assert all(
            [r[:2] for r in x["rows"]] == [r[:2] for r in match[0]["rows"]]
            for x in match
        )
    by = {str(w): evaluate([x for x in shots if x["w"] == w]) for w, h in sizes}
    all_ = evaluate(shots)
    a, b = all_["old"], all_["new"]
    tests = dict(
        overlap=a["player"] > 0
        and b["player"] <= 0.1 * a["player"]
        and all(x["new"]["player"] <= x["old"]["player"] for x in by.values()),
        controls=b["hud"] == 0 and b["off"] == 0,
        visible=b["visible"] >= 0.95
        and min(x["new"]["visible"] for x in by.values()) >= 0.90,
        stability=b["p95"] <= a["p95"] + 0.05,
    )
    return dict(
        shots=len(shots),
        tests=tests,
        passed=all(tests.values()),
        overall=all_,
        sizes=by,
    )


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--record", action="store_true", help="Freeze a new set before the test"
    )
    p.add_argument("--check", action="store_true")
    p.add_argument("--pilot", action="store_true")
    p.add_argument("--local", action="store_true")
    p.add_argument("--details", action="store_true")
    args = p.parse_args()
    meta = sheet()
    if args.record:
        with LOCK.open("xb") as f:
            f.write((json.dumps(meta, indent=2) + "\n").encode())
    if not args.pilot:
        if meta != json.loads(LOCK.read_bytes()):
            raise ValueError("Marker study code changed")
        print("Marker sources verified", len(meta["files"]))
    if args.check or args.record:
        return
    base = CACHE if args.local or args.pilot else HERE
    file = "markers-pilot.json.gz" if args.pilot else "markers.json.gz"
    doc = json.loads(gzip.decompress((base / file).read_bytes()))
    result = score(doc, args.pilot)
    if args.details:
        print(json.dumps(result, indent=1))
    else:
        print(result["overall"])
        for size, r in result["sizes"].items():
            print(
                size,
                r["eligible"],
                r["old"]["player"],
                r["new"]["player"],
                r["new"]["hidden"],
                r["new"]["hud"],
                r["new"]["off"],
                round(r["new"]["visible"], 4),
            )
        print(result["tests"], result["passed"])


if __name__ == "__main__":
    main()
