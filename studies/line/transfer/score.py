"""Reconcile the committed material, path, native and viewer measurements offline."""

from hashlib import sha256
import json
import math
from pathlib import Path
import struct

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[2] / "docs/bench"


def read(name, folder=HERE):
    return json.loads((folder / (name + ".json")).read_bytes())


def builds():
    m = read("models")
    files = {row["name"]: row for row in m["models"]}
    assert len(files) == len(m["models"]) == 23
    for key in ("bytes", "triangles"):
        assert m["total"][key] == sum(v[key] for v in files.values())
    for row in files.values():
        assert len(row["sha256"]) == len(row["importSha256"]) == 64
        assert all(not v for v in row["validator"].values())
    assert files["engine.glb"]["triangles"] == 140883
    assert files["engine.glb"]["primitives"] == 14
    assert files["engine-materials.glb"]["primitives"] == 75
    assert files["engine.glb"]["sha256"] == read("contacts")["inputs"]["large"]["sha256"]
    for preset, report in read("paint").items():
        assert files.keys() == report["models"].keys()
        for name, info in report["models"].items():
            assert info["faces"] == files[name]["triangles"]
            assert info["differentPairs"] == 0
            assert info["noMipSurfaces"] == files[name]["primitives"]
            assert info["reference"] == info["native"] == files[name]["vertices"]
            if preset == "initial" and name == "stand.glb":
                assert info["outside"] == 93424 and 0.020 < info["nearestMM"] < 0.0201
            else:
                assert info["outside"] == 0 and info["nearestMM"] < 0.003


def raster():
    for device, pairs in [
        ("device", [(118, 151), (1034066, 889029), (2, 5), (57723, 36858)]),
        ("software", [(100, 126), (1020988, 877387), (1, 3), (55047, 34985)]),
    ]:
        data = read(device)
        assert len(data["motions"]) == 13
        assert all(
            v["position"]["mm"] < 0.017 and v["meeting"]["mm"] < 0.017
            for v in data["motions"].values()
        )
        groups = {}
        cases = set()
        for row in data["pairs"]:
            key = (row["name"], row["label"], row["view"], row["mip"], row["fit"], row["sort"])
            name, _, variant = row["name"].partition("-")
            assert key not in cases and row["edge"] == 0
            assert row["control"] == data["motions"][name + "-factors"]["info"]["tags"]
            assert row["calls"] == data["motions"][row["name"]]["info"]["tags"]
            assert row["hits"] >= row["changed"] >= row["large"] >= 0
            cases.add(key)
            if not row["sort"]:
                continue
            if variant == "split" and not row["mip"]:
                assert row["large"] == 0
            k = (variant, row["mip"], row["fit"], row["view"])
            groups.setdefault(k, []).append(row)
        assert len(cases) == 576
        for (variant, mip, fit), expected in zip(
            [("", False, False), ("", True, False), ("", False, True), ("separate", True, False)],
            pairs,
            strict=True,
        ):
            for channel, out in zip(["metal", "lit"], expected, strict=True):
                rows = groups[variant, mip, fit, channel]
                assert len(rows) == 12 and sum(r["large"] for r in rows) == out
                assert sum(r["hits"] for r in rows) == (2091134 if device == "device" else 2091133)


def paths():
    data = read("paths")
    assert len({r["version"] for r in data["readers"]}) == 5
    ids = {r["id"] for r in data["readers"]}
    assert len(ids) == 1 and ids == data["groups"].keys()
    rows = next(iter(data["groups"].values()))
    for k, expected in [
        ("intact", (11214, 0, 0)),
        ("default", (4160, 380, 72)),
        ("strict", (5514, 186, 72)),
        ("subset", (3771, 0, 0)),
    ]:

        def total(key):
            return sum(g[key] for g in rows[k].values())

        assert total("count") == 954 and total("missing") == 0
        assert (total("keys"), total("failed"), total("missedPins")) == expected
    edits = read("contacts")["rows"]
    assert len(edits) == 32
    for k, row in edits.items():
        name, mode = row["asset"], row["edit"]["mode"]
        assert k == name + mode
        if mode in {"Pinned", "Both", "Wheels", "Intact"}:
            assert row["edit"]["missed"] == 0 and row["pass"]
        if name in {"large", "small"} and mode == "Both":
            assert row["keys"] == 618
    assert edits["liftDefault"]["edit"]["ticks"] == [0, 11, 20, 30, 41, 50, 60]
    assert edits["liftPosition"]["edit"]["ticks"] == [0, 10, 20, 30, 40, 50, 60]
    assert edits["liftDefault"]["position"]["mm"] > 3
    assert edits["liftPosition"]["position"]["mm"] < 0.000005


def playback():
    for group in (
        "base-godot",
        "base-blender",
        "other-godot",
        "other-blender",
        "contacts",
        "workshop",
    ):
        for v in read(group)["rows"].values():
            motion = max(v["position"]["mm"], v["meeting"]["mm"])
            assert v["pass"] == (
                motion <= 0.017 and v["storage"] <= 0.003 and max(v["wrap"], v["seek"]) <= 0.0001
            )
            assert abs(max(v["parts"].values()) - v["position"]["mm"]) <= 1e-9
            assert (
                v["position"]["mm"] - 1e-8 <= v["bound"] <= v["position"]["mm"] + v["storage"] + 1e-8
            )
            if "keys" in v:
                assert sum(v["trackKeys"]) == v["keys"]
    assert all(
        row["pass"] == (row["edit"]["mode"] != "Default")
        for row in read("workshop")["rows"].values()
    )
    source = read("sweep")
    assert source["timeCount"] == 737 and source["seeks"] == 10
    rows = source["models"]["engine"]
    assert [r["keys"] for r in rows] == [126, 238, 350, 434, 854, 1694, 630]
    assert [r["surface"] < 0.017 for r in rows] == [False] * 4 + [True] * 3
    takes = read("takes", SITE)
    times = takes["times"]
    assert (
        len(set(times)) == len(times) == 737
        and sorted(times) == times
        and (times[0], times[-1]) == (0, 1)
    )
    raw = (SITE / "poses.bin").read_bytes()
    assert len(raw) == takes["bytes"] and sha256(raw).hexdigest() == takes["sha256"]
    pool = [x[0] for x in struct.iter_unpack("<f", raw)]
    assert all(map(math.isfinite, pool))
    assert len(takes["takes"]) == 14
    for key, row in takes["takes"].items():
        kind, name = key.split("-")
        stats = read("contacts" if name.startswith("large") else "base-" + kind)
        expected = stats["rows"][name]
        assert row["build"] == stats["build"] and expected["pass"] == row["pass"]
        assert len(row["columns"]) == 13
        for ids in [row["measurements"], *row["columns"]]:
            for index in ids:
                if isinstance(index, list):
                    assert len(index) == 1 and math.isfinite(index[0])
                else:
                    assert 0 <= index <= len(pool) - len(times)
        for p, field in enumerate(("position", "meeting")):
            start = row["measurements"][2 * p]
            maximum = max(pool[start : start + len(times)])
            assert abs(maximum - expected[field]["mm"]) < 1e-7
            at = row["peaks"][p]
            assert abs(times[at] - expected[field]["time"]) < 1e-9
            assert pool[start + at] == maximum
    manifest = read("manifest", SITE)
    for name, row in manifest["files"].items():
        raw = (SITE / name).read_bytes()
        assert sha256(raw).hexdigest() == row["sha256"] and len(raw) == row["bytes"]
    assert sum(v["bytes"] for v in manifest["files"].values()) == manifest["total"]


if __name__ == "__main__":
    builds()
    paths()
    raster()
    playback()
    print(
        "Verified import reports, 954 paths, 23 model records, 1,152 image pairs and 14 playback choices"
    )
