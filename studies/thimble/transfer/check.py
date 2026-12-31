"""Check recorded trials, figures of merit and the public toy offline. Python 3.10+."""
from argparse import ArgumentParser
from pathlib import Path
from collections import Counter
from itertools import product
import csv
import gzip
import json
import math

from records import FIELDS, FILES, EDITOR, HERE, VERSIONS, fixture, inspect, tsv


def inputs(files):
    assert set(files) == set(FILES)
    shipped = HERE.parents[2] / "docs/thimble/Thimble.glb"
    assert files["Thimble"] == fixture(shipped)
    assert len({obj["sha"] for obj in files.values()}) == 7
    assert len({obj["form"] for obj in files.values()}) == 1
    assert len({files[k]["binary"] for k in FILES[3:6]}) == 1
    assert len({files[k]["pose"] for k in FILES[:4]}) == 1
    assert len({files[k]["pose"] for k in FILES[3:6]}) == 3
    assert files["launch"]["pose"] == files["Thimble"]["pose"]
    for name, count in zip(FILES, [14, 18, 21, 25, 25, 25, 25], strict=True):
        data = files[name]
        assert len(data["Rest"]) == count
        assert data["Run"] == files["Thimble"]["Run"]
        assert data["Rest"].items() <= files["Thimble"]["Rest"].items()
    low = set(files["feet"]["Rest"]) - set(files["sparse"]["Rest"])
    assert low == {"Boot " + side + "." + kind for side, kind in
                   product(["Near", "Far"], ["translation", "rotation"])}
    assert set(files["upper"]["Rest"]) | low == set(files["both"]["Rest"])


def raw(data):
    assert len(data["batches"]) == 147
    poses = data["poses"]
    assert all(len(row) == 32 and all(map(math.isfinite, row)) and min(row[-2:]) >= 0 for row in poses)
    seen = set()
    for batch in data["batches"]:
        h = batch["header"]
        assert h["engine"].endswith("-stable (official)")
        assert len(batch["rows"]) == 1200
        seen.update(batch["rows"])
        for action in ("Run", "Rest"):
            assert all(node.startswith("Motion/") and channel in [1, 2, 3] and n > 0
                       for node, channel, n in h[action])
    assert seen == set(range(len(poses)))


def conclusions(rows):
    index = {}
    for row in rows:
        key = tuple(row[:7])
        assert key not in index
        index[key] = row[7:]
    expected = set()

    def trial(route, name, counts, version="4.8", hz=60, remove=True, method="seek"):
        values = []
        for action, answer in zip(["Rest", "Run"], counts, strict=True):
            key = version, route, name, hz, int(remove), method, action
            expected.add(key)
            entry = index[key]
            assert tuple(entry[2:5]) == answer, (key, entry, answer)
            assert all(n >= 0 for n in entry[7:])
            if not any(answer):
                assert entry[7] <= 0.05
            values.append(entry)
        return values

    ok = (0, 0, 0)
    prior = (0, 576, 576)
    wrong = (24, 576, 0)
    both = (24, 576, 576)
    for version, remove in product(VERSIONS, [False, True]):
        for name, idle in zip(FILES[:-1], [both, wrong, prior, ok, ok, ok], strict=True):
            if remove and name in FILES[:4]:
                idle = both
            running = wrong if remove and name == "cover-run" else ok
            a, b = trial("runtime", name, [idle, running], version, remove=remove)
            if name == "sparse":
                assert 20.75 < a[7] < 20.76 and 19.56 < max(a[-2:]) < 19.57
                assert round(a[8], 2) == 20.75 and a[-3] == 4
            if name == "feet" and not remove:
                assert abs(a[7] - 4) < .0001 and a[8] < .0001
            if running == wrong:
                assert abs(b[7] - math.hypot(3.75, 4)) < .0001
        for rate, bad in [(30, 12), (59, 19), (60, 0), (120, 0), (240, 0)]:
            a, b = trial("runtime", "Thimble", [ok, (bad, bad*24, 0)], version, rate, remove)
            assert a[:1] == b[:1] == [25]
            if rate == 30:
                assert .785 < b[7] < .786
            if rate == 59:
                assert .195 < b[7] < .196
            if not bad:
                assert max(a[7], b[7]) < .0001
        if remove:
            for name, bad in [("sparse", both), ("Thimble", ok)]:
                trial("runtime", name, [bad, ok], version, method="advance")

    n = lambda count: (count, 24*count, 0)
    editor = [(30, 23, 22, 791), (30, 0, 12, 1550), (60, 23, 22, 1259),
              (60, 0, 0, 3050), (60, 0, 8, 1625), (60, 0, 4, 1790)]
    for label, (rate, idle, run, keys) in zip(EDITOR[:6], editor, strict=True):
        a, b = trial(label, "Thimble", [n(idle), n(run)], hz=rate, method="editor")
        assert a[0] == b[0] == 25 and a[1]+b[1] == keys
    for tag in EDITOR[-3:]:
        a, b = trial(tag, "sparse", [ok if tag == "partial" else both, ok],
                     remove=tag != "given_all", method="editor")
        assert a[0] == (25 if tag == "partial" else 14)
    for name, remove in product(["sparse", "both", "Thimble"], [True, False]):
        fail = name == "sparse" or (name == "both" and remove)
        trial("again", name, [wrong if fail else ok, ok], remove=remove, method="restore")
    for mode, answer in (("chest", prior), ("restore_chest", ok), ("reset", prior),
                         ("deterministic", wrong)):
        trial("again", "sparse", [answer, ok], method=mode)
    for name in FILES:
        a, b = trial("fill", name, [ok, ok], method="fill")
        assert a[0] == b[0] == 60 and max(a[7], b[7]) < .0001
    a, _ = trial("fill", "sparse", [wrong, ok], method="late")
    assert a[7] > 20
    assert set(index) == expected


def earlier(path):
    with (path / "beetle.tsv").open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    actions = ["Across", "Walk", "Creep", "Wake"]
    assert Counter((r["model"], r["prior"], r["next"], r["phase"]) for r in rows) == Counter(
        product(["Field", "Table", "Macro"], actions, actions, ["0.37000000", "1.00000000"]))
    assert all(r["marks"] == "31" and r["parent_same"] == "True"
               and 0 <= float(r["peak_mm"]) < .00018 for r in rows)
    assert len(json.loads((HERE / "beetle-marks.json").read_bytes())) == 31


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--data", type=Path, default=HERE)
    path = cli.parse_args().data
    with gzip.open(path / "observations.json.gz") as f:
        observations = json.load(f)
    inputs(observations["files"])
    raw(observations)
    rows = list(inspect(observations))
    assert tsv(FIELDS, rows) == (path / "markers.tsv").read_bytes()
    conclusions(rows)
    earlier(path)
    print("Thimble. 7 files, 147 batches, 176,400 visits and 96 earlier switches.")


if __name__ == "__main__":
    main()
