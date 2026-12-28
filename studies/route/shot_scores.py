"""Recompute paired camera decisions and verify the locked sources, using only the standard library."""

from itertools import product
import gzip
import hashlib
import json
from pathlib import Path
from statistics import median

from judge import score

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
EPS = 1e-7


def digest(path):
    data = path.read_bytes()
    if path.suffix != ".bin":
        data = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()


def locked(stage):
    record = json.loads((HERE / (stage + "-lock.json")).read_bytes())
    for k, sha in record["files"].items():
        # The camera studies locked their Python probes in this directory.
        # The installed NPC sampler also has a file called sight.py.
        folders = (HERE,) if k.endswith(".py") else (
            HERE,
            ROOT / "web/route",
            ROOT / "docs/route/hall",
            ROOT / "skills/realism-lab/scripts",
        )
        paths = [folder / k for folder in folders if (folder / k).is_file()]
        assert len(paths) == 1 and digest(paths[0]) == sha, (stage, k)
    return record


def totals(rows, k):
    return sum(x[k] for x in rows)


def forward(z, result):
    original = z["control"]
    future = z["preview"]
    for r in [original, future]:
        assert len(r["lines"]) == totals(r["shots"], "line") and len(
            r["grid"]
        ) == totals(r["shots"], "samples")
        poses = set(k // 35 for k in r["grid"])
        assert len(poses) == totals(r["shots"], "near")
        for x in r["shots"]:
            marks = set(range(x["first"], x["first"] + x["count"]))
            assert len(marks & poses) == x["near"]
            assert len(marks & set(r["lines"])) == x["line"]
        for k in ("lines", "grid"):
            assert set(r[k]) <= set(original[k])
    tests = []
    for orbit in [False, True]:
        old, new = [
            [
                x
                for x in result["records"]
                if x["method"] == method and x["orbit"] == orbit
            ]
            for method in ("standard", "preview")
        ]
        assert len(old) == len(new) == 48
        expected = list(
            product(
                [0.5625, 1.25, 1.91, 2.39],
                ["jump", "bridge", "recover"],
                [36, 48, 72, 100],
            )
        )
        for rows in (old, new):
            assert [(r["aspect"], r["path"], r["rate"]) for r in rows] == expected
            assert totals(rows, "count") == 29872
        a, b = [median(x["peak"] for x in v) for v in (old, new)]
        mean = totals(new, "shorter") / totals(new, "count")
        assert b <= 0.75 * a and max(x["peak"] for x in new) <= max(
            x["peak"] for x in old
        )
        assert mean < 0.16 and not any(
            x["unsafe"] or x["held"] or x["yaw"] for x in new
        )
        tests.append(
            dict(
                median_before=a,
                median_after=b,
                loss=mean,
                worse=sum(y["peak"] > x["peak"] + EPS for x, y in zip(old, new)),
            )
        )
    return tests


def recompute(trial, modes, aspects, rates, methods):
    for method in methods:
        sel = [x for x in trial["shots"] if x["method"] == method]
        assert [(r["mode"], r["aspect"], r["path"], r["rate"]) for r in sel] == list(
            product(modes, aspects, ["jump", "bridge", "recover"], rates)
        )
        for mode in modes:
            here = [x for x in sel if x["mode"] == mode]
            (summary,) = [
                x for x in trial["stats"] if x["mode"] == mode and x["method"] == method
            ]
            for k in ["held", "hidden", "unsafe", "line", "near", "samples"]:
                assert totals(here, k) == summary[k]
            for k in ["peak", "eye", "heading"]:
                assert max(x[k] for x in here) == summary[k]
            assert median(x["peak"] for x in here) == summary["median"]
            assert totals(here, "count") == summary["n"]
            assert abs(totals(here, "extra") / summary["n"] - summary["mean"]) < 1e-10
            assert min(x["shortest"] for x in here) == summary["shortest"]
            assert max(x["maxLoss"] for x in here) == summary["max"]
            assert not (summary["heading"] or summary["held"] or summary["unsafe"])
            if method in ("covered", "margin", "instant"):
                assert not (summary["line"] or summary["near"] or summary["samples"])


def verify():
    z = json.loads(gzip.decompress((HERE / "shots.json.gz").read_bytes()))
    forecast = locked("travel")
    assert forecast["files"] == z["forecast"]["files"] == z["development"]["files"]
    assert forecast["config"] == z["forecast"]["config"] == z["development"]["config"]
    print("Forecast", forward(z, z["forecast"]))
    cover = locked("cover")
    assert digest(ROOT / "web/route/dispatch.js") == cover["dispatch"]
    assert cover["proof"] == z["proof"]
    assert cover["files"] == z["challenge"]["files"] == z["repeat"]["files"]
    recompute(
        z["repeat"],
        ["drive", "swing"],
        [0.5625, 1.25, 1.91, 2.39],
        [36, 48, 72, 100],
        ["authored", "covered", "instant"],
    )
    recompute(
        z["challenge"],
        ["drive", "pan", "return"],
        [0.48, 1.144, 1.61, 2.14],
        [25, 55, 85, 119],
        ["authored", "covered"],
    )
    for r in z["challenge"]["stats"]:
        assert r["n"] == 33136 and r["mean"] <= 0.05
        print(
            "Challenge",
            r["mode"],
            r["method"],
            r["near"],
            r["line"],
            round(r["mean"], 5),
        )
    turn = locked("margin")
    assert (
        turn["files"] == z["turns"]["files"]
        and turn["selected"] == z["turns"]["selected"]
    )
    recompute(
        z["turns"],
        ["drive", "circle", "back", "scan", "stops"],
        [0.535, 0.89, 1.76, 2.21],
        [27, 43, 78, 112],
        ["base", "margin"],
    )
    decision = score(z["turns"])
    assert decision == z["decision"]
    assert decision["passed"]
    print("Turns", decision["manual"])
    return z


if __name__ == "__main__":
    verify()
