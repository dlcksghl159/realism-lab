"""Offline audit of Wake's archived delivery and player measurements."""

import base64
from collections import Counter
import csv
import hashlib
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MEDIA = ROOT / "docs/media/wake"
NAMES = ("water", "cloth", "camera", "marker")
ENGINES = ("chromium", "firefox", "webkit")
LOCALES = ("en", "ko")
CUTS = (240, 600, 960, 1320, 1680)
HOLDS = {k + m for k in CUTS[:4] for m in (270, 315, 359)}
PILOT = {
    0,
    1,
    33,
    41,
    70,
    88,
    112,
    136,
    152,
    192,
    225,
    239,
    240,
    306,
    410,
    509,
    600,
    678,
    742,
    869,
    960,
    1003,
    1106,
    1229,
    1320,
    1410,
    1490,
    1589,
    1680,
    1767,
    1824,
    1881,
    1919,
} | HOLDS
EXTRA = {1324, 1331, 1359, 1373, 1416, 1421, 1441, 1453, 1477, 1515, 1531, 1563, 1576}


def check(truth, item):
    if not truth:
        raise ValueError(item)


def read(name):
    with (HERE / f"{name}.tsv").open(encoding="utf8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    check(rows and all(None not in row and all(row.values()) for row in rows), name)
    return rows


def shots():
    views = read("framing")
    check(len(views) == 10, "projection rows")
    by = {(r["test"], r["configuration"], r["side"]): r for r in views}
    pilot = [by["cloth", "first", side] for side in "AB"]
    check(sum(int(r["meshPosesClipped"]) for r in pilot) == 1387, "old edit")
    for name, side in product(NAMES, "AB"):
        r = by[name, "print", side]
        check(
            (int(r["images"]), int(r["moving"]), int(r["held"])) == (360, 270, 90), name
        )
        check(int(r["poses"]) == (360 if name == "camera" else 1440), name)
        check(float(r["probeMinPx"]) >= 30, name)
        if name in ("cloth", "camera"):
            check(int(r["meshPosesClipped"]) == 0 and float(r["meshMinPx"]) > 53, name)
        if name == "cloth":
            check(float(r["meshMinPx"]) >= 78.72, side)
        if side == "A":
            b = by[name, "print", "B"]
            check(
                r["time"] == b["time"] and float(b["rmsMM"]) < float(r["rmsMM"]), name
            )


def streams():
    for name, n in [("first-print", 45), ("second-print", 58), ("files", 311)]:
        rows = read(name)
        check([r["locale"] for r in rows] == list(LOCALES), name)
        for r in rows:
            check(
                [
                    r[k]
                    for k in "codec width height frames rate keys lastPts timebase".split()
                ]
                == ["h264", "1920", "1080", "1920", "60", "17", "491264", "1/15360"],
                name,
            )
            check(int(r["samples"]) == n, name)
            if name != "files":
                continue
            path = MEDIA / ("wake.ko.mp4" if r["locale"] == "ko" else "wake.mp4")
            data = path.read_bytes()
            check(len(data) == int(r["bytes"]) < 30_000_000, path)
            check(hashlib.sha256(data).hexdigest() == r["sha256"], path)
            check(
                data[4:8] == b"ftyp"
                and 0 < data.find(b"moov") < 128 < data.find(b"mdat"),
                path,
            )
            check(b"avc1" in data and b"vide" in data, path)
    for file in ["poster", "dusk"] + [n + tag for n in NAMES for tag in ("", "-en")]:
        data = (MEDIA / (file + ".webp")).read_bytes()
        check(data[:4] == b"RIFF" and data[8:12] == b"WEBP", file)
    check((MEDIA / "cover.jpg").read_bytes().startswith(b"\xff\xd8"), "cover")


def delivery():
    for name, moving, flagged, peak in [
        ("pilot", set(), 12, 11.5517),
        ("second", EXTRA, 26, 4.1244),
        ("decode", set(range(1320, 1590)), 0, 3.2643),
    ]:
        rows = read(name)
        expect = {(f, "full", "-") for f in PILOT | moving}
        expect.update(product(HOLDS, ["guide", "callout", "readout"], "AB"))
        expect.update(product(moving, ["moving"], "AB"))
        actual = Counter(
            (r["locale"], (int(r["frame"]), r["feature"], r["side"])) for r in rows
        )
        check(actual == Counter(product(LOCALES, expect)), name)
        errors = [r for r in rows if float(r["channelMax"]) > 6]
        check(len(errors) == flagged, name)
        for r in errors:
            check(
                r["scene"] == "marker"
                and r["feature"] == ("guide" if name == "pilot" else "moving"),
                r,
            )
        for r in rows:
            check(0 <= float(r["mean"]) <= float(r["channelMax"]) <= int(r["max"]), r)
            check(0 <= int(r["p95"]) <= int(r["p99"]) <= int(r["max"]) <= 255, r)
            check(r["shiftX"] == r["shiftY"] == "0", r)
        check(
            max(
                float(r["channelMax"])
                for r in rows
                if r["feature"] == "guide" and r["scene"] == "marker"
            )
            == peak,
            name,
        )
        if moving:
            pairs = [
                (int(r["frame"]), float(r["channelMax"]))
                for r in rows
                if r["feature"] == "moving"
            ]
            shared = [x for f, x in pairs if f in EXTRA]
            check(
                len(shared) == 52
                and max(shared) == (8.0756 if name == "second" else 5.1454),
                name,
            )
            if name == "decode":
                rest = [x for f, x in pairs if f not in EXTRA]
                check(len(rest) == 1028 and max(rest) == 5.3308, name)
                check(max(int(r["max"]) for r in rows) == 148, name)
    for name, levels in [
        ("chroma", [0, 32, 48, 64, 80]),
        ("ink", [50, 25, 0, -50]),
        ("tone", [0, -50]),
    ]:
        rows = read(name)
        key = "disk" if name == "chroma" else "chroma"
        d = {
            (int(r[key]), int(r["frame"]), r["side"], r["space"], r["crf"]): r
            for r in rows
        }
        treatments = [
            ("444", "-"),
            ("420", "-"),
            ("420", "16"),
            ("420", "19"),
            ("420", "21"),
        ]
        check(len(d) == len(rows) == len(levels) * 60, name)
        for i, f, s, (space, crf) in product(
            levels, [510, 1410, 1490, 1548, 1589, 1635], "AB", treatments
        ):
            r = d[i, f, s, space, crf]
            check(r["dx"] == r["dy"] == "0", name)
            if f == 510:
                check(r["edited"] == r["artDelta"] == "0", name)
        if name == "chroma":
            check(
                [d[0, 1635, "B", c, "-"]["worst"] for c in ("444", "420")]
                == ["0.4929", "10.9902"],
                name,
            )
        passing = [
            i
            for i in levels
            if all(float(d[i, 1635, s, "420", "19"]["worst"]) < 6 for s in "AB")
        ]
        check(passing == ([] if name == "chroma" else [-50]), name)


def ink():
    ref = (ROOT / "web/wake/ink.txt").read_bytes().strip()
    check(
        hashlib.sha256(ref).hexdigest()
        == "59e97b0e2301d9c6002e2f99ef9bb7a154689cd9f092db76ce16923d9dfe6b35",
        "stencil",
    )
    raw = base64.b64decode(ref, validate=True)
    check(
        len(raw) == 868 * 63 and sum(raw[::63]) == 1440 and min(raw[::63]) > 0,
        "ink count",
    )
    for name, unknown in [("stencil-pilot", 76), ("stencil", 0)]:
        rows = read(name)
        check(sum(int(r["mistakes"]) for r in rows) == 0, name)
        check(sum(int(r["unknown"]) for r in rows) == unknown, name)
        for interval, n in (("numbers", 40320), ("titles", 672)):
            check(
                sum(int(r["checks"]) for r in rows if r["interval"] == interval) == n,
                name,
            )


def seek():
    for prefix, offset, ids in [
        ("seek", "0", [144, 0, 101]),
        ("seek", "0.125", [0, 0, 140]),
        ("later", "0.5", [None, None, 10]),
        ("later", "0.875", [None, None, 60]),
    ]:
        for engine, count in zip(ENGINES, ids):
            if count is None:
                continue
            d = [r for r in read(prefix + "-" + engine) if r["inside"] == offset]
            expected = Counter(
                (s, str(n + i))
                for s in ("up", "down")
                for n in [277, 637, 1357]
                for i in range(36)
            )
            check(Counter((r["pass"], r["frame"]) for r in d) == expected, engine)
            check(sum(r["nearest"] != r["frame"] for r in d) == count, engine)
            unread = [r for r in d if float(r["mae"]) > 35]
            check(
                len(unread) == int(engine == "webkit" and offset in ("0", "0.5")),
                engine,
            )
            check(
                all(
                    float(r["clock"]) < 1 and r["nearest"] != r["frame"] for r in unread
                ),
                engine,
            )
            if engine == "chromium" and offset == "0":
                check(
                    all(0 <= int(r["frame"]) - int(r["nearest"]) <= 1 for r in d),
                    engine,
                )
    bad = read("blank-webkit")
    check(len(bad) == 96 and all(float(r["mae"]) > 45 for r in bad), "invalid samples")
    english = [5, 7, 13, 20, 28, 35, 89, 93, 106, 153, 177, 181, 210, 229, 243, 258]
    korean = [4, 8, 15, 16, 21, 22, 42, 69, 117, 123, 150, 169, 200, 227, 238, 264]
    button = [6, 11, 18, 23, 29, 37, 45, 53, 70, 100, 143, 187, 199, 228, 238, 262]
    for prefix, steps, misses, links in [
        ("follow", english, 64, 64),
        ("fitted", english, 3, 3),
        ("korean", korean, 20, 21),
        ("settled-fitted", english, 0, 0),
        ("settled-korean", korean, 1, 1),
        ("activate-fitted", button, 0, 0),
        ("activate-korean", button, 3, 0),
    ]:
        for engine in ENGINES:
            key = prefix + "-" + engine
            rows = read(key)
            expected = [
                (q, str(n + i))
                for n, q in [(240, "water"), (600, "cloth"), (1320, "marker")]
                for i in steps
            ]
            check(
                [(r["shot"], r["frame"]) for r in rows] == expected + expected[::-1],
                key,
            )
            check(
                sum(r["frame"] != r["nearest"] for r in rows)
                == (misses if engine == "webkit" else 0),
                key,
            )
            check(
                sum(r["link"] != r["nearest"] for r in rows)
                == (links if engine == "webkit" else 0),
                key,
            )
            for r in rows:
                check(
                    r["browser"] == engine
                    and abs(int(r["nearest"]) - int(r["frame"])) <= 3,
                    key,
                )
                check(float(r["margin"]) > 0 and 0 < float(r["mae"]) < 28, key)
                if steps is button:
                    check(r["side"] == "ab"[int(r["frame"]) % 2], key)
                    check(r["waiting"] == r["frame"] and r["nearest"] == r["link"], key)
    for engine in ENGINES:
        for prefix, misses in [("cuts", 2), ("settled-cuts", 1)]:
            name = prefix + "-" + engine
            rows = read(name)
            check(
                Counter(
                    (
                        r["edition"],
                        r["pass"],
                        int(r["cut"]),
                        int(r["wanted"]) - int(r["cut"]),
                    )
                    for r in rows
                )
                == Counter(product(LOCALES, ["up", "down"], CUTS, range(-3, 3))),
                name,
            )
            errors = []
            for r in rows:
                check(
                    r["matchesCursor"] == "1"
                    and float(r["other"]) - float(r["error"]) > 18,
                    name,
                )
                cursor = int(r["cursor"])
                check(
                    r["test"]
                    == (
                        NAMES[(cursor - 240) // 360]
                        if 240 <= cursor < 1680
                        else "water"
                    ),
                    name,
                )
                if (cursor < int(r["cut"])) != (r["picture"] == "pre"):
                    errors.append(r)
            check(len(errors) == (misses if engine == "webkit" else 0), name)
            if prefix == "settled-cuts" and errors:
                check(
                    errors[0]["wanted"] == "1318" and errors[0]["edition"] == "ko", name
                )


def fingerprints():
    # Catch edits to archived observations that leave the summary unchanged.
    h = hashlib.sha256()
    for f in sorted(HERE.glob("*.tsv")):
        h.update(f.name.encode() + b"\0" + f.read_bytes().replace(b"\r\n", b"\n"))
    check(
        h.hexdigest()
        == "30b75229d1226b3e5466d46a4c48bfedaaad8c342895bdca05d5a97471c0f736",
        "film tables",
    )
    plate = (HERE / "plate.png").read_bytes()
    check(
        hashlib.sha256(plate).hexdigest()
        == "471f48af9e631430e9773f574a3e836b565141720ec4361e99ba398b83dde3b4",
        "plate",
    )


if __name__ == "__main__":
    shots()
    streams()
    delivery()
    ink()
    seek()
    fingerprints()
    print(
        "Wake film. Two streams, three prints, 660 color checks, paused clocks and 576 link activations."
    )
