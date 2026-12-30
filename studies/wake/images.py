"""Check the region scores, the missing notch and the cost decision in Wake."""

import csv
import hashlib
from collections import Counter
from itertools import product
from pathlib import Path

import timing

HERE = Path(__file__).resolve().parent
START = "glint crest turn silk high cross".split()
LATER = "keen broad crab brake reed back".split()
VIEWS = START + LATER + [f"{s}-{i:02d}" for s in ("cloth", "ride") for i in range(12)]
AREAS = {
    "rgb": "pixels",
    "edgeRGB": "silhouette",
    "lampRGB": "lamp",
    "lineRGB": "waterline",
}


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def raw(name):
    with (HERE / (name + ".tsv")).open(encoding="utf8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def raster(name, wide):
    rows = raw(name)
    views = VIEWS if wide else START
    changes = timing.SETS["edges" if wide else "budget"]
    d = {}
    check(
        [(r["change"], r["view"]) for r in rows] == list(product(changes, views)), name
    )
    for r in rows:
        key = r.pop("change")
        shot = r.pop("view")
        row = {k: int(v) if v != "-" else None for k, v in r.items()}
        d[key, shot] = row
        check(row["pixels"] == 552 * 362, (name, shot))
        for score, area in AREAS.items():
            check(
                0 < row[area] <= row["pixels"] and 0 <= row[score] <= row[area] * 765,
                (name, shot, area),
            )
            check(row[area] == d["full", shot][area], shot)
            if key == "full":
                check(row[score] == 0, shot)
        a, b, n = (row[k] for k in ("testHull", "referenceHull", "switched"))
        check(
            abs(a - b) <= n <= a + b
            and (a + b - n) % 2 == 0
            and b == d["full", shot]["testHull"],
            shot,
        )
        if wide and key != "full":
            check(
                (a, n) == (d["small", shot]["testHull"], d["small", shot]["switched"]),
                shot,
            )
        if wide:
            m = row["changeRGB"]
            if shot.startswith(("cloth-", "ride-")) and not shot.endswith("00"):
                last = d[key, shot.split("-")[0] + f"-{int(shot[-2:]) - 1:02d}"]["rgb"]
                check(abs(last - row["rgb"]) <= m <= last + row["rgb"], (key, shot))
            else:
                check(m is None, shot)
    return d


def pool(d, mode, area, views):
    key = AREAS.get(area, "pixels")
    rows = [d[mode, v] for v in views]
    return sum(r[area] for r in rows) / (3 * sum(r[key] for r in rows))


def images():
    for stage in ("", "new-", "cut-"):
        one = raster(stage + "appearance", False)
        two = raster(stage + "edges", True)
        for k in ("small", "full"):
            for v in START:
                check(
                    all(val == two[k, v][n] for n, val in one[k, v].items()),
                    (stage, k, v),
                )
        if not stage:
            check(
                [round(pool(one, "noAA", k, START), 2) for k in ("rgb", "edgeRGB")]
                == [0.71, 8.24],
                stage,
            )
            check(round(pool(one, "lensOff", "lampRGB", START), 2) == 11.38, stage)
        for views in (START, LATER):
            for area in ("lampRGB", "edgeRGB"):
                for method in ("glow", "film5", "edges"):
                    check(
                        pool(two, method, area, views)
                        < pool(two, "small", area, views),
                        (stage, method, area),
                    )
        if stage == "new-":
            old = {"frames": one, "edges": two}
    check(sum(two["small", v]["switched"] for v in LATER) == 459, "held mask")
    for views, expect in [
        (VIEWS[13:24], [6.44, 6.16, 5.91, 5.73]),
        (VIEWS[25:], [4.47, 4.27, 4.07, 3.92]),
    ]:
        check(
            [
                round(pool(two, k, "changeRGB", views), 2)
                for k in ("small", "glow", "film5", "edges")
            ]
            == expect,
            views,
        )
    return old, {"frames": one, "edges": two}


def notch(old, new):
    rows = raw("notch")
    check(
        Counter((r["series"], r["method"], r["scene"]) for r in rows)
        == Counter((s, k, v) for s in new for k, v in new[s]),
        "notch pairs",
    )
    changed = lost = full = 0
    for r in rows:
        s, k, v = r["series"], r["method"], r["scene"]
        n = int(r["colorPixels"])
        total = int(r["colorAbs"])
        p = int(r["peak"])
        a = int(r["lost"])
        check(int(r["gained"]) == int(r["lampChanges"]) == 0, r)
        check(old[s][k, v]["testHull"] - new[s][k, v]["testHull"] == a, r)
        check(0 <= int(r["bandChanges"]) <= a, r)
        check(
            0 <= n <= 552 * 362
            and n <= total <= 3 * p * n
            and 0 <= p <= min(255, total),
            r,
        )
        if k in ("small", "film5", "edges", "glow", "unlitShadow"):
            check(not n, r)
        changed += bool(n)
        lost += bool(a)
        if s == "edges" and k == "full":
            full += bool(n)
            if v == "silk":
                check((n, a) == (21, 100), r)
    check((len(rows), changed, lost, full) == (234, 65, 195, 30), "summary")
    lamps = raw("receiver")
    check(
        [(r["scene"], r["view"]) for r in lamps]
        == list(product(VIEWS + ["held", "oblique", "edge"], ("light", "eye"))),
        "receiver",
    )
    for v in lamps:
        check(0 <= int(v["after"]) <= int(v["before"]) <= 1024**2, v)
        check(
            int(v["lost"]) == int(v["before"]) - int(v["after"])
            and int(v["gained"]) == 0,
            v,
        )
    vals = [int(v["lost"]) for v in lamps]
    check(
        (min(vals[:72:2]), max(vals[:72:2]), vals[6], vals[-4:])
        == (389, 496, 484, [218, 199, 0, 224]),
        "receiver loss",
    )


if __name__ == "__main__":
    notch(*images())
    groups = timing.parsed(HERE / "timing.tsv")
    check(
        timing.table(timing.STATS, timing.describe(groups))
        == (HERE / "timing-summary.tsv").read_text(encoding="utf8"),
        "timings",
    )
    for phase, key, median, pairs in timing.ratios(groups):
        check(
            all((r < 1.25) == (key != "edges") for r in (median, *pairs)), (phase, key)
        )
    for file, digest in [
        (
            "timing.tsv",
            "ee50841b0f1a668d14e3daa278aee2df1d9c2bd0aa4bc1107b7c73390dfccc22",
        ),
        (
            "tail.png",
            "3d946054dbcd1fd80600ececf6f342e8c076c8f984767f0f7904bd33573f9c92",
        ),
        (
            "detail.png",
            "1489654256ddc30cc5001b4632164fca557ae33eb435a2688d38c10303d8ce46",
        ),
    ]:
        data = (HERE / file).read_bytes()
        if file.endswith(".tsv"):
            data = data.replace(b"\r\n", b"\n")
        check(hashlib.sha256(data).hexdigest() == digest, file)
    print(
        "Wake renderer. 702 comparisons, 234 corrected outlines, 78 receivers and 540 timing batches."
    )
