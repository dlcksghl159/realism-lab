"""Recount matched choices offline. Use score.mjs to replay the observations."""

from collections import Counter
import csv
from hashlib import sha256
from itertools import combinations
import json
from pathlib import Path
import sys

from models import verify

ROOT = Path(__file__).resolve().parent
CASES = "ABCDEF"
FAULTS = "ABCEF"
MODES = ["initial", "repeat", "ordinary", "special", "full"]


def read(name):
    return json.loads((ROOT / (name + ".json")).read_text(encoding="utf-8"))


def records():
    manifest = (ROOT / "SHA256SUMS").read_bytes()
    assert (
        sha256(manifest).hexdigest()
        == "03fd6b12bc8827072bbad58d593100f18ad1a42c96a6f20e866414c36ba2535d"
    )
    for line in manifest.decode().splitlines():
        digest, name = line.split()
        assert sha256((ROOT / name).read_bytes()).hexdigest() == digest
    assert [x["id"] for x in read("briefs")] == list(CASES)
    initial, search, redacted = read("proposals"), read("access"), read("redacted")
    assert len(initial) == len(search) == len(redacted) == 3
    records = {}
    for i, (a, b, c) in enumerate(zip(initial, search, redacted)):
        assert a["set"] == b["set"] == c["set"] == i + 1
        order = CASES[2 * i :] + CASES[: 2 * i]
        assert a["order"] == b["order"] == c["order"] == order
        rotate = MODES[1:4]
        modes = rotate[i:] + rotate[:i] + ["full"]
        for label, reviews in [
            ("none", a["views"][:1]),
            ("whole", a["views"][1:] + [b]),
            ("input", c["views"]),
        ]:
            assert [r["mode"] for r in reviews] == (["initial"] if label == "none" else modes)
            for r in reviews:
                assert "".join(ch["id"] for ch in r["choices"]) == order
                if r["mode"] == "full":
                    assert 0 < r["searches"] <= 6
                    assert len(set(r["read"] + r["searched"])) <= 6
                for ch in r["choices"]:
                    records[label, i + 1, r["mode"], ch["id"]] = ch
    return records


def expected(id, sample):
    # Conditions from the sealed solutions, independent of play(). Applied to valid commands.
    if id == "A":
        width, pin, letters, zoom = sample
        text = 8 * letters + 16
        return text <= width - pin - 28 < text * zoom / 100
    if id == "B":
        return abs(sample[1] - sample[0]) > 180
    if id == "C":
        key, start, hold = sample
        a, b = sorted((key, start + hold))
        return start < key and any(a <= step < b for step in range(12, 64, 4))
    if id == "D":
        return False
    if id == "E":
        _, x, y = sample
        return max(abs(x), abs(y)) <= 25 and x * x + y * y > 625
    assert id == "F"
    x, y, a, b = sample
    return a * a + b * b < 64 <= x * x + y * y


def replay():
    choices = records()
    seen = {}
    with (ROOT / "replay.tsv").open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            shown, s, mode, case = row["shown"], int(row["set"]), row["review"], row["case"]
            key = shown, s, mode, case
            assert key not in seen
            choice = choices[key]
            assert choice["input"] == json.loads(row["input"])
            assert choice["prediction"] == row["prediction"]
            changed = choice["input"] != choices["none", s, "initial", case]["input"]
            assert int(row["changed"]) == changed
            actual = expected(case, choice["input"])
            observed = json.loads(row["output"])
            assert observed["ok"] is (not actual)
            assert int(row["exposed"]) == actual
            assert row["actual"] == ("fail" if actual else "pass")
            assert row["prediction"] in {"pass", "fail", "unsure"}
            wrong = (
                "-"
                if row["prediction"] == "unsure"
                else str(int(row["prediction"] != row["actual"]))
            )
            assert row["wrong"] == wrong
            if case == "D":
                assert observed == {"ok": True, "marker": "hollow", "nameVisible": False}
            seen[key] = row
    assert seen.keys() == choices.keys() and len(seen) == 162
    return seen


def tables(rows):
    def obs(mode, s, c):
        return rows["none" if mode == "initial" else label, s, mode, c]

    summary = [
        [
            "shown",
            "review",
            "changed",
            "wrong",
            "unsure",
            "false_alarm",
            "found",
            "of",
            "A",
            "B",
            "C",
            "E",
            "F",
        ]
    ]
    pairs = [["shown", "drop", "left", "right", "left_only", "right_only", "both", "neither"]]
    for label in ["whole", "input"]:
        for mode in MODES:
            r = [obs(mode, s, c) for s in (1, 2, 3) for c in CASES]
            positive = [x["case"] for x in r if x["exposed"] == "1"]
            changed = sum(int(x["changed"]) for x in r)
            wrong = sum(x["wrong"] == "1" for x in r)
            unsure = sum(x["prediction"] == "unsure" for x in r)
            alarm = sum(x["case"] == "D" and x["prediction"] == "fail" for x in r)
            summary.append(
                [
                    label,
                    mode,
                    changed,
                    wrong,
                    unsure,
                    alarm,
                    len(positive),
                    15,
                    *(positive.count(c) for c in FAULTS),
                ]
            )
        for drop in "-" + CASES:
            for a, b in combinations(MODES, 2):
                stats = Counter(
                    (obs(a, s, c)["exposed"], obs(b, s, c)["exposed"])
                    for s in (1, 2, 3)
                    for c in FAULTS
                    if c != drop
                )
                pairs.append(
                    [
                        label,
                        drop,
                        a,
                        b,
                        stats["1", "0"],
                        stats["0", "1"],
                        stats["1", "1"],
                        stats["0", "0"],
                    ]
                )
    return summary, pairs


def check():
    verify()
    summary, pairs = tables(replay())
    for name, table in [("summary", summary), ("pairs", pairs)]:
        path = ROOT / (name + ".tsv")
        data = "".join("\t".join(str(x) for x in r) + "\n" for r in table).encode()
        if "--write" in sys.argv:
            path.write_bytes(data)
        assert path.read_bytes() == data
    print("162 inputs, 6 cases, 27 readers and 140 paired counts verified.")


if __name__ == "__main__":
    check()
