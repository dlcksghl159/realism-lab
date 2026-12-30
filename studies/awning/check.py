"""Reconstruct intervals independently of the JavaScript camera and verify the frozen observations."""

import argparse
import csv
import hashlib
from itertools import product, groupby
from math import atan2, cos, radians, remainder, sin, sqrt, tan, tau
import subprocess
import sys

from exact import HERE, ROOT, scene_points, main as intersections

WORDS = [format(i, "04b") for i in range(16)]
CAMERAS = ["blend", "reserve"]
TOWNS = ["long", "short"]


def records(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def inventory():
    for item in records("files"):
        path = ROOT / item["path"]
        data = path.read_bytes()
        if path.suffix != ".webp":
            data = data.replace(b"\r\n", b"\n")
        assert hashlib.sha256(data).hexdigest() == item["sha256"], path


def sample(flight, word, edit, expected):
    """Integrate from the end of the turn. A frustum inequality, no pixel division."""
    follow, anywhere, high, late = map(int, word)
    h = 10 if high else 2
    gain = 1 - 2 ** (-1 / 6)
    width = tan(radians(30))
    yaw = pitch = 0
    points = []
    chosen = -1

    def inside(p):
        a, b, c = p
        flat = a * sin(yaw) + c * cos(yaw)
        across = a * cos(yaw) - c * sin(yaw)
        depth = flat * cos(pitch) + b * sin(pitch)
        lift = b * cos(pitch) - flat * sin(pitch)
        return depth > 0 and abs(across) <= depth * width and abs(lift) * 16 <= depth * width * 9

    for tick in range(-6, 22):
        pos = [scene_points(flight, h, tick, i) for i in range(4)]
        kites = [[x - a, y - b, z - c] for (a, b, c), (x, y, z) in pos]
        if tick == 0:
            pool = [i for i, p in enumerate(kites) if anywhere or inside(p)]
            chosen = min(pool, key=lambda i: sum(v * v for v in kites[i]), default=-1)
            assert chosen == expected
        aims = []
        if chosen >= 0:
            aims.append(kites[chosen])
        if follow and (chosen < 0 or edit == "blend"):
            aims.append(list(map(sum, zip(*kites[:3]))))
        if aims and tick >= (6 if late else -6):
            az = [atan2(x, z) for x, y, z in aims]
            el = [atan2(y, sqrt(x * x + z * z)) for x, y, z in aims]
            direction = az[0] + remainder(az[-1] - az[0], tau) / 2
            yaw += gain * remainder(direction - yaw, tau)
            pitch += gain * remainder(sum(el) / len(el) - pitch, tau)
        if tick >= 0:
            points.append([inside(p) for p in kites])
    return points


def runs(ticks):
    events = []
    for _, group in groupby(enumerate(ticks), lambda r: r[1] - r[0]):
        batch = [n for _, n in group]
        events.append(f"{batch[0]}/{batch[-1]}/{len(batch)}")
    return ",".join(events) or "-"


def indexed(data, keys):
    result = {tuple(r[k] for k in keys): r for r in data}
    assert len(result) == len(data)
    return result


def audit():
    table = indexed(records("shots"), ["flight", "word", "camera", "town"])
    body = indexed(records("masks"), ["flight", "word", "camera", "id"])
    detail = indexed(records("intervals"), ["flight", "word", "camera", "town", "id"])
    names = ["crane", "vine", "tide"]
    earlier = indexed(
        [r for r in records("../presets/shots") if r["condition"] == "primary"],
        ["scene", "word", "edit"],
    )
    blocked = {
        (r["flight"], r["height"], int(r["tick"]), int(r["id"]), town)
        for r in records("rays")
        for town in TOWNS
        if int(r[town + "Face"]) >= 0
    }
    assert [len(x) for x in (table, body, detail, earlier)] == [192, 384, 768, 96]
    totals = {}
    observations = []
    for f, word, edit in product(range(3), WORDS, CAMERAS):
        key = (str(f), word, edit)
        ref = earlier[names[f], word, edit]
        height = "10" if word[2] == "1" else "2"
        mark = int(ref["target"])
        inside = sample(f, word, edit, mark)
        assert len(inside) == 22
        for town in TOWNS:
            pk = (*key, town)
            row = table[pk]
            assert row["hit"] == ref["hit"] and row["mark"] == ref["target"]
            assert row["without"] == ref["lost"]
            cover = [
                [v and (str(f), height, t, i, town) in blocked for i, v in enumerate(visible)]
                for t, visible in enumerate(inside)
            ]
            clear = [[v and not b for v, b in zip(a, c)] for a, c in zip(inside, cover)]
            assert row["blockedHit"] == str(int(ref["hit"] == "1" and cover[-1][mark]))
            for field, data in [("projected", inside), ("blocked", cover)]:
                assert sum(map(sum, data)) == int(row[field])
            for field, data in [("without", inside), ("withoutClear", clear)]:
                assert sum(not any(items[:3]) for items in data) == int(row[field])
            group = totals.setdefault((town, edit), [0] * 6)
            for j, n in enumerate(list(row.values())[5:]):
                group[j] += int(n)
            for i in range(4):
                r = detail[(*pk, str(i))]
                ticks = [t for t in range(22) if cover[t][i]]
                assert (r["runs"], int(r["blocked"])) == (runs(ticks), len(ticks))
                assert int(r["projected"]) == sum(moment[i] for moment in inside)
        for i in range(4):
            r = body[(*key, str(i))]
            assert int(r["chosen"]) == int(i == mark)
            area, both, long, short = [int(r[k]) for k in ["alone", "bodies", "long", "short"]]
            assert 0 <= long <= short <= both <= area <= 960 * 540
            if inside[-1][i]:
                assert area > 0
            observations.append(
                (
                    r,
                    inside[-1][i],
                    i == mark,
                    area,
                    both,
                    long,
                    short,
                    (str(f), height, 21, i, "long") in blocked,
                )
            )
    assert totals == {
        ("long", "blend"): [35, 4, 117, 117, 3069, 280],
        ("long", "reserve"): [48, 4, 224, 224, 2658, 212],
        ("short", "blend"): [35, 0, 117, 117, 3069, 0],
        ("short", "reserve"): [48, 0, 224, 224, 2658, 0],
    }
    assert sum(b - long for _, _, _, a, b, long, s, _ in observations) == 81894
    assert sum(a - b for _, _, _, a, b, long, s, _ in observations) == 728
    assert all(b == s for _, _, _, a, b, long, s, _ in observations)
    assert sum(2 * long < a for _, _, _, a, b, long, s, _ in observations) == 21
    assert sum(mark and 2 * long < a for _, _, mark, a, b, long, s, _ in observations) == 8
    print(
        "Unobstructed centers losing paper to scenery",
        sum(
            inside and not covered and b > long
            for _, inside, _, a, b, long, s, covered in observations
        ),
    )
    for scope, selection in [("in frame", 1), ("chosen", 2)]:
        subset = [r for r in observations if r[selection]]
        print(scope, len(subset), "blocked", sum(r[7] for r in subset))
        for step in [4, 5, 6]:
            peak = max(subset, key=lambda r: ((r[3] if step == 4 else r[4]) - r[step]) / r[3])
            print(step, list(peak[0].values()), "low", sum(r[step] * 2 < r[3] for r in subset))
    print("Reconstructed 192 views, 768 intervals and 384 body records.")


if __name__ == "__main__":
    if not __debug__:
        sys.exit("Run without -O")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--full", action="store_true")
    args = parser.parse_args()
    inventory()
    audit()
    import borders

    borders.verify(records, sample)
    if args.full:
        subprocess.run(["node", "studies/awning/lines.mjs"], cwd=ROOT, check=True)
        intersections()
