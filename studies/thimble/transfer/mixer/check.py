"""Independently audit the Three.js recordings. Python 3.10+, standard library."""

from collections import Counter
import gzip
from itertools import product
import json
from math import acos, atan2, cos, dist, hypot, isfinite, sin
from pathlib import Path
from statistics import median
import struct
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
MODELS = ("sparse", "feet", "upper", "both", "cover-run", "launch", "Thimble")
NAMES = ("rest", "run")
POINTS = "joint head tip near far nearBack farBack nearToward farToward".split()
TICKS = range(24)
LIMIT = 0.05


def archive():
    header, raw = gzip.decompress((HERE / "rows.gz").read_bytes()).split(b"\n", 1)
    meta = json.loads(header)
    assert meta["three"] == "180" and [r["name"] for r in meta["files"]] == list(MODELS)
    p = meta["rows"] * 128
    points = list(struct.iter_unpack("<32f", raw[:p]))
    mids = list(struct.iter_unpack("<2f", raw[p : p + 3072]))
    paths = list(struct.iter_unpack("<8f", raw[p + 3072 :]))
    knees = list(
        struct.iter_unpack("<5f", gzip.decompress((HERE / "knees.gz").read_bytes()))
    )
    assert len(set(points)) == meta["rows"] and len(mids) == 384
    assert len(paths) == (48 + 1152) * 7 and len(knees) == 1152 * 10
    assert all(
        isfinite(x) for rec in (points, mids, paths, knees) for row in rec for x in row
    )
    assert len(set(f["sha256"] for f in meta["files"])) == 7
    return meta["files"], points, mids, paths, knees


def inventory(files):
    clips = [f["clips"] for f in files]
    for i, (rest, run) in enumerate(clips):
        assert (rest["name"], run["name"]) == ("Rest", "Run")
        assert run == clips[0][1]
        assert Counter(n for _, n in run["tracks"]) == {2: 1, 97: 24}
        expected = [97] * 14 + [2] * (0, 4, 7, 11, 11, 11, 11)[i]
        assert Counter(n for _, n in rest["tracks"]) == Counter(expected)
        if i >= 3:
            assert rest == clips[3][0]
    slots = [{k for k, _ in rest["tracks"]} for rest, _ in clips[:4]]
    assert slots[0] == slots[1] & slots[2] and slots[3] == slots[1] | slots[2]
    assert slots[1] - slots[0] == {
        f"Boot_{s}.{t}" for s, t in product(("Near", "Far"), ("position", "quaternion"))
    }
    assert "Chest.position" in slots[2] - slots[0]


def markers():
    poses = json.loads((HERE.parent.parent / "studio" / "poses.json").read_bytes())
    for dest, name in enumerate(NAMES):
        clock = sorted(
            [p for p in poses if p["action"] == name], key=lambda r: r["step"]
        )
        assert [p["step"] for p in clock] == list(TICKS)
        for p in clock:
            yield [v for pt in POINTS for v in p[pt]] + [3.75 * dest, 0, 4]


def errors(actual, target):
    return [dist(actual[k : k + 3], target[k : k + 3]) for k in range(0, 30, 3)]


def visits(files, points):
    source = list(markers())
    canonical = files[0]["observed"]["cold"]
    assert len(canonical) == 48
    fresh = [points[i] for i in canonical]
    max_error = max(max(errors(v, s)) for v, s in zip(fresh, source))
    assert max_error < 0.000016 and max(max(x[30:]) for x in fresh) < 0.000004
    print(f"Cold start, 336 visits. Worst position {max_error:.8f} mm")
    for fi, file in enumerate(files):
        assert file["observed"]["cold"] == canonical
        assert (
            abs(points[file["display"]][27] - (0, 0, 0, 0, 3.75, 2.45, 2.45)[fi]) < 1e-6
        )
        for job in ("stop", "disable", "handoff", "tick", "retire"):
            lane = file["observed"][job]
            assert len(lane) == 1152
            count = 0
            peak = [0.0] * 13
            for idx, row in enumerate(lane):
                dest, remainder = divmod(idx, 576)
                outgoing, incoming = divmod(remainder, 24)
                goal = dest * 24 + incoming
                v = points[row]
                offsets = errors(v, source[goal]) + list(v[30:])
                history = max(errors(v, fresh[goal]))
                old = job == "handoff" and dest == 0 and fi < 3
                assert (max(offsets) > LIMIT) == (history > LIMIT) == old
                if old:
                    peak = list(map(max, peak, offsets + [history]))
                    count += 1
                    boots = fresh[24 + outgoing] if fi != 1 else fresh[goal]
                    torso = fresh[24 + outgoing] if fi != 2 else fresh[goal]
                    assert v[9:27] == boots[9:27] and v[27:30] == torso[27:30]
                    assert (max(v[30:]) > LIMIT) == (fi != 1)
                else:
                    assert row == canonical[goal]
            if count:
                print(
                    f"{file['name']:7} disabled handoff {count}/576 to Rest",
                    "nose / sole / ankle / history (mm)",
                    *(
                        f"{x:.6f}"
                        for x in (peak[2], max(peak[3:5]), max(peak[10:12]), peak[12])
                    ),
                )
    return fresh


def gaps(samples):
    return max(max(v[-2:]) for v in samples)


def displacement(path):
    return max(
        dist(a[k : k + 3], b[k : k + 3]) for k in (0, 3) for a, b in zip(path, path[1:])
    )


def ramps(mids, paths, knees, fresh):
    for d, action in enumerate(NAMES):
        odd = mids[d * 192 + 1 : (d + 1) * 192 : 2]
        even = mids[d * 192 : (d + 1) * 192 : 2]
        assert gaps(even) < 0.000004 and gaps(odd) < LIMIT
        print(f"{action:4} key / half-key peak (mm) {gaps(even):.8f} {gaps(odd):.8f}")
        results = []
        for leave, arrive in product(TICKS, repeat=2):
            case = 576 * d + 24 * leave + arrive
            p = (48 + case) * 7
            ramp = paths[p : p + 7]
            outgoing = (1 - d) * 24 + leave
            incoming = d * 24 + arrive
            hard = [paths[outgoing * 7]] + paths[incoming * 7 + 1 : incoming * 7 + 7]
            assert hard[0] == ramp[0] == fresh[outgoing][9:15] + fresh[outgoing][30:]
            assert dist(ramp[-1], hard[-1]) < 0.000002
            assert gaps(hard) < 0.000004 and gaps(ramp) > LIMIT
            assert displacement(ramp) < displacement(hard)
            correction = max(row[3] for row in knees[case * 10 : case * 10 + 10])
            results.append(
                (gaps(ramp), displacement(hard), displacement(ramp), correction)
            )
        most = max(range(576), key=lambda i: results[i][0])
        assert divmod(most, 24) == ((11, 5) if not d else (5, 11))
        for label, v in zip(
            ("gap", "cut step", "fade step", "knee change"), zip(*results)
        ):
            print(
                f"  {label:12} min / median / max",
                *(f"{x:.6f}" for x in (min(v), median(v), max(v))),
            )
    for x, y, angle, change, gap in knees:
        span = hypot(x, y)
        assert 0.49 < span < 22.17 and gap < 1e-12 and change >= 0
        # Law of cosines, independently of the JS angle calculation.
        expected = atan2(x, -y) + acos(
            (11.33**2 + span**2 - 10.84**2) / (2 * 11.33 * span)
        )
        assert abs(angle - expected) < 3e-7
        assert (
            abs(hypot(x - 11.33 * sin(angle), y + 11.33 * cos(angle)) - 10.84)
            < 0.000002
        )
    spans = [hypot(x, y) for x, y, *_ in knees]
    print(f"Planar solves {len(knees)}. Span {min(spans):.6f} to {max(spans):.6f} mm")


def figure(paths, knees):
    svg = ElementTree.parse(HERE / "leg.svg")

    def pivots(name):
        values = svg.find(f".//*[@id='{name}']").get("points").split()
        return [tuple(map(float, t.split(","))) for t in values]

    case = 11 * 24 + 5
    x, y, angle, move, _ = knees[case * 10 + 4]
    hip, knee, tip = pivots("mixed")
    _, joint, socket = pivots("solved")
    assert dist(socket, (x, y)) < 0.001
    assert abs(dist(knee, joint) - move) < 0.001
    assert dist(joint, (11.33 * sin(angle), -11.33 * cos(angle))) < 0.001
    assert abs(dist(hip, knee) - 11.33) < 0.001
    assert abs(dist(knee, tip) - 10.84) < 0.001
    start = (48 + case) * 7
    assert abs(dist(tip, socket) - paths[start + 3][6]) < 0.001
    samples = svg.find(".//*[@id='curve']")
    assert len(samples) == 7
    for i, dot in enumerate(samples):
        assert int(dot.get("cx")) == 640 + 60 * i
        assert abs(float(dot.get("cy")) - (334 - 80 * paths[start + i][6])) < 0.001


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O for validation")
    files, points, mids, paths, knees = archive()
    inventory(files)
    fresh = visits(files, points)
    ramps(mids, paths, knees, fresh)
    figure(paths, knees)
