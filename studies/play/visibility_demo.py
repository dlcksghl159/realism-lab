"""Write a small practice kit or compare the portable scorer with all calibration rays."""

import argparse
import json
from zipfile import ZipFile, ZipInfo
import numpy as np
from geometry import Mesh, SHOTS, CACHE, read
from tier_fit import LIMIT, choices
from ray_scores import STUDY, read as snapshot
import visibility
from allocate import choose

DEMO = STUDY / "visibility-example.zip"
LENS = "Crystal / Clear glass"
KEYS = ["source", "tier-2", "tier-5", "tier-8"]


def capture(full):
    info = read("source.json")
    costs = read("tiers.json")
    W, H = (768, 432) if full else (192, 108)
    shots = list(SHOTS) if full else ["counter", "pressure", "breakfast"]
    doc = dict(
        scene="Bar 05",
        engine="Embree",
        depth="ray_m",
        glass="excluded",
        leaves="solid",
        camera=[
            dict(
                view=k,
                eye=SHOTS[k][0],
                target=SHOTS[k][1],
                mm=SHOTS[k][2],
                horizontal_gate_mm=36,
            )
            for k in shots
        ],
        groups=[r["object"] + " / " + r["material"] for r in info],
        width=W,
        height=H,
    )
    dest = CACHE / ("calibration" if full else "example")
    dest.mkdir(exist_ok=True)
    keys = ["source", *["tier-" + str(i) for i in range(14)]] if full else KEYS
    paths = []
    for key in keys:
        mesh = Mesh.load(key).collider()
        counts = costs["tier-14" if key == "source" else key]["counts"]
        ids = []
        depths = []
        for name in shots:
            group, t, _ = mesh.primary(*SHOTS[name], width=W, height=H)
            ids.append((group + 1).reshape(H, W))
            depths.append(np.where(group < 0, 0, t).reshape(H, W))
        path = dest / (key + ".npz")
        np.savez(
            path,
            id=np.asarray(ids, dtype="<u2"),
            depth=np.asarray(depths, dtype="<f4"),
            triangles=np.array(counts, dtype="<i4"),
        )
        path.with_suffix(".json").write_bytes(
            (json.dumps(doc, indent=1, ensure_ascii=False) + "\n").encode()
        )
        paths.append(path)
        print(key, path.stat().st_size, flush=True)
    summary, problem = visibility.measure(paths, budget=LIMIT, locked=[LENS])
    proposal = choose(problem)
    if full:
        options = snapshot(STUDY / "options.json.gz")
        for i, g in enumerate(problem["groups"]):
            if g["name"] == LENS:
                assert len(g["tiers"]) == 1
                continue
            for k, row in enumerate(g["tiers"][1:]):
                assert row["loss"] == options["costs"][k][i][0]
        expected = choices(info, options, "count")
        for k in ("spent", "loss", "minimum", "fractional_lower_bound"):
            assert expected[k] == proposal[k], k
        assert [x["triangles"] for x in expected["choices"]] == [
            x["triangles"] for x in proposal["choices"]
        ]
    else:
        with ZipFile(DEMO, "w") as z:
            for path in paths:
                for name in (path, path.with_suffix(".json")):
                    r = ZipInfo("example/" + name.name, date_time=(2026, 1, 1, 0, 0, 0))
                    r.create_system = 3
                    r.external_attr = 0o100644 << 16
                    z.writestr(r, name.read_bytes(), compress_type=8, compresslevel=9)
    print({k: v for k, v in proposal.items() if k != "choices"})
    print({k: v["loss"] for k, v in summary["variants"].items()})


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("--full", action="store_true")
    capture(a.parse_args().full)
