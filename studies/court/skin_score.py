"""Rebuild import measurements with NumPy or check the published summaries with Python alone."""

import hashlib
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
folder = here.parents[1] / ".local/court/kit"
rates = [30, 60, 120, 240]
controls = [f"rate-{n}" for n in rates] + ["exchange"]
log = here / "skin-imports.json"


def load(key):
    return json.loads((folder / (key + ".json")).read_bytes())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def measure():
    import numpy as np

    clip = load("playback")
    actors = clip.pop("actors")
    times = np.array(clip.pop("times"))
    pts = [(actor["name"], m) for actor in actors for m in actor["probes"]]
    times2 = len(times) - len(clip["back"])
    assert np.all(np.diff(times[:times2]) > 0)
    assert list(times[times2:]) == clip["back"]
    clip.update(seeks=len(times), unique=times2, markers=len(pts))
    files = {}
    for tag in controls:
        asset = load(tag)
        path = folder / (tag + ".glb")
        assert digest(path) == asset["sha256"] and path.stat().st_size == asset["bytes"]
        files[tag] = {
            k: asset[k] for k in ("bytes", "sha256", "validator", "triangles", "vertices", "actions")
        }
    t = times
    assert digest(folder / "reference.bin") == clip["reference"]
    data = {
        "clip": clip,
        "files": files,
        "godot": load("imports"),
        "blender": load("exchange-blender"),
        "motion": (folder / "exchange-moves.res").stat().st_size,
        "results": {},
    }

    def xyz(path):
        return np.fromfile(path, "<f4").astype(float).reshape(len(t), len(pts), 3)

    reference = xyz(folder / "reference.bin")
    limit = np.array([m["tolerance"] * 1000 for _, m in pts])
    sword = np.array([m["source"] == "sword" for _, m in pts])
    groups = {"sword": sword, "boots": (limit == 1) & ~sword, "other": limit == 2}
    assert [test.sum() for test in groups.values()] == [6, 12, 24]
    for tag in (
        [k + "-three" for k in controls]
        + ["exchange-godot-" + str(r[1]) for r in data["godot"]["runs"]]
        + ["exchange-blender"]
    ):
        path = folder / (tag + ".bin")
        points = xyz(path)
        distance = np.linalg.norm(points - reference, axis=-1) * 1000
        assert np.isfinite(distance).all()
        bad = distance > limit
        result = {
            "sha256": digest(path),
            "failed": int(bad.sum()),
            "seeks": int(bad.any(axis=1).sum()),
            "end": round(float(distance[t > 600].max()), 6),
            "contacts": [round(float(distance[t == i].max()), 6) for i in clip["snaps"]],
            "ticks": round(float(distance[t % 1 == 0].max()), 6),
            "repeat": float(
                np.max(np.abs(points[times2:] - points[np.searchsorted(t[:times2], t[times2:])]))
            ),
        }
        for key, mask in groups.items():
            a = distance[:, mask]
            i, j = np.unravel_index(a.argmax(), a.shape)
            actor, m = pts[np.flatnonzero(mask)[j]]
            result[key] = {
                "peak": round(float(a[i, j]), 6),
                "p95": round(float(np.quantile(a, 0.95)), 6),
                "at": round(float(t[i]), 6),
                "actor": actor,
                "name": m["name"],
                "failed": int(bad[:, mask].sum()),
            }
        data["results"][tag] = result
    data["solo"] = standalone(pts[:21])
    log.write_bytes((json.dumps(data, separators=(",", ":")) + "\n").encode())


def standalone(pts):
    import numpy as np

    book = load("solo")
    steps = book["runs"]
    count = book["total"]
    names = [x["name"] for x in steps[:9]]
    order = [(x["name"], t) for x in steps for t in x["times"]]
    assert len(order) == count and len(set(names)) == 9
    assert {(s["index"], d["index"]) for s, d in zip(steps[9::2], steps[10::2])} == {
        (i, j) for i in range(9) for j in range(9)
    }

    def xyz(key):
        return np.fromfile(folder / (key + ".bin"), "<f4").astype(float).reshape(count, len(pts), 3)

    ref = xyz("solo-ref")
    assert digest(folder / "solo-ref.bin") == book["reference"]
    boot = [j for j, (_, p) in enumerate(pts) if p["source"] in ("footR", "footL")]
    assert len(boot) == 6
    limits = np.array([p["tolerance"] * 1000 for _, p in pts])
    data = {
        "seeks": count,
        "checks": count * len(pts),
        "reference": book["reference"],
        "trials": len(steps[9::2]),
        "files": {},
        "godot": load("imports-solo"),
        "results": {},
    }
    for key in ("heron", "ember"):
        obj = load(key)
        assert digest(folder / (key + ".glb")) == obj["sha256"]
        data["files"][key] = obj
        obj["animationBytes"] = (folder / (key + "-moves.res")).stat().st_size
        obj["blender"] = load(key + "-blender")
        for engine in ("three", "godot-0", "blender"):
            tag = key + "-" + engine
            imported = xyz(tag)
            diff = np.linalg.norm(imported - ref, axis=2) * 1000
            assert np.isfinite(diff).all()
            transitions = diff[-405:].reshape(81, 5, 21)

            def maximum(a):
                return round(float(np.max(a)), 6)

            at, j = np.unravel_index(diff.argmax(), diff.shape)
            name, t = order[at]
            result = {
                "sha256": digest(folder / (tag + ".bin")),
                "failed": int((diff > limits).sum()),
                "strict": maximum(diff[:, limits == 1]),
                "other": maximum(diff[:, limits == 2]),
                "worst": [name, t, pts[j][1]["name"]],
                "drift": maximum(
                    np.linalg.norm(imported[:, boot] - imported[0, boot], axis=2) * 1000
                ),
                "restart": maximum(transitions[:, [1, 4]]),
                "switch": maximum(transitions[:, 1:]),
                "peak": {},
            }
            offset = 0
            for run in steps[:9]:
                n = len(run["times"])
                result["peak"][run["name"]] = maximum(diff[offset : offset + n])
                offset += n
            assert offset == len(diff) - 405
            data["results"][tag] = result
    return data


def check():
    data = json.loads(log.read_bytes())
    clip = data["clip"]
    assert clip["markers"] == 42 and clip["seeks"] == 10762 and clip["unique"] == 10753
    assert clip["snaps"] == [183, 211, 527, 766, 794]
    assert clip["sha256"] == data["files"]["exchange"]["sha256"]
    for key in controls:
        asset = data["files"][key]
        assert not any(asset["validator"].values())
        assert (asset["triangles"], asset["vertices"]) == (374612, 251474)
        (action,) = asset["actions"]
        assert action["name"] == "Duel"
        assert all(r["tracks"] == 40 for r in action["summary"])
        assert action["bytes"] == 616 * sum(r["samples"] for r in action["summary"])
    assert asset["bytes"] == 13020796 and action["bytes"] == 956032
    assert data["godot"]["runs"][-1][4] == 62080
    assert data["blender"]["actions"]["Duel"]["keys"] == 237456
    assert len(data["results"]) == 14
    for name, result in data["results"].items():
        groups = [result[k] for k in ["sword", "boots", "other"]]
        peak = [v["peak"] for v in groups]
        assert sum(v["failed"] for v in groups) == result["failed"]
        assert 0 <= result["seeks"] <= min(clip["seeks"], result["failed"])
        assert len(result["contacts"]) == 5 and max(result["contacts"]) <= result["ticks"]
        if name in ("exchange-three", "exchange-godot-0", "exchange-blender"):
            assert peak[0] < 0.59 and peak[1] < 1 and peak[2] < 0.95
            assert result["end"] < 0.91 and max(result["contacts"]) < 0.004
            assert result["repeat"] == 0
        passed = name in (
            "exchange-three",
            "exchange-godot-0",
            "exchange-blender",
            "exchange-godot-960",
            "exchange-godot-1920",
        )
        assert passed == (result["failed"] == 0)
        print(name, *peak, result["failed"], result["seeks"], result["repeat"])
    standalone_data = data["solo"]
    assert standalone_data["trials"] == 81 and standalone_data["checks"] == 323484
    assert len(standalone_data["results"]) == 6
    for item in standalone_data["files"].values():
        assert not any(item["validator"].values()) and item["vertices"] == 125737
        assert len(item["clips"]) == len(item["blender"]["actions"]) == 9
        assert all(c["seam"] < 1e-10 for c in item["clips"])
        assert sum(c["summary"][0]["samples"] for c in item["clips"]) == 1299
    for tag, r in standalone_data["results"].items():
        assert r["failed"] == 0 and r["strict"] < 0.58 and r["other"] < 1.23
        assert r["drift"] < 0.04 and r["restart"] < 0.001 and r["switch"] < 0.4
        assert len(r["peak"]) == 9 and r["worst"][0] == "Riposte"
        print(tag, r["strict"], r["other"], r["drift"], r["restart"])
    light = json.loads((here / "skin-light.json").read_bytes())
    for key, failed in [("seek", 5), ("sweep", 37)]:
        seq = light["files"][key]
        n = len(seq["times"]) - len(set(seq["times"]))
        for mode in ("late", "ready", "unlit", "noHeight"):
            rows = seq["values"][mode]
            assert len(rows) == n
            assert sum(r[3] > 0 for r in rows) == (failed if mode == "late" else 0)
            if mode != "late":
                assert max(r[2] for r in rows) == 0


if __name__ == "__main__":
    if "--write" in sys.argv:
        measure()
    check()
