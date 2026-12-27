"""Follow-up with 48 jittered cameras and a pair of absolute-error budgets."""

import random, json, gzip
from math import dist
from geometry import SHOTS, CACHE, read, Mesh
from camera_test import WIDTH, HEIGHT, compare

POLICIES = ("uniform", "priority", "metric", "guarded")


def cameras():
    rng = random.Random(583002)
    for k, (eye, aim, mm) in SHOTS.items():
        d = dist(eye, aim)
        for j in range(6):

            def move(x, amount):
                return tuple(v + d * f * rng.uniform(-1, 1) for v, f in zip(x, amount))

            yield (
                f"{k}-{j + 1}",
                (
                    move(eye, (0.122, 0.071, 0.083)),
                    move(aim, (0.045, 0.033, 0.021)),
                    mm * (1 + 0.116 * rng.uniform(-1, 1)),
                ),
            )


def main():
    import numpy as np

    scenes = {k: Mesh.load(k).collider() for k in ("source", *POLICIES)}
    identity = np.array(
        [m["rate"] in ("unit", "controls") for m in scenes["source"].mesh.info]
        + [False]
    )
    names = [m["object"] for m in scenes["source"].mesh.info] + ["miss"]
    shots = dict(cameras())
    out = CACHE / "rays"
    out.mkdir(exist_ok=True, parents=True)
    budgets = read("budgets.json")
    for k in POLICIES:
        assert len(budgets[k]["counts"]) == len(names) - 1
    all_rows = {}
    for name, eye in {**shots, **SHOTS}.items():
        ref = scenes["source"].primary(*eye)
        rows = {}
        for k in POLICIES:
            q = scenes[k].primary(*eye)
            assert np.isfinite(q[1]).all() and np.isfinite(q[2]).all()
            report, image = compare(ref, q, identity, names)
            if name in SHOTS:
                image.save(out / f"{name}-{k}.png", optimize=True)
            rows[k] = report
        print(name, *[rows[k]["all"]["wrong"] for k in POLICIES], flush=True)
        all_rows[name] = rows
    data = dict(
        size=[WIDTH, HEIGHT],
        views=shots,
        development=SHOTS,
        budgets=budgets,
        groups=read("source.json"),
        scores=all_rows,
    )
    payload = json.dumps(
        data, ensure_ascii=False, allow_nan=False, sort_keys=True, separators=(",", ":")
    ).encode("utf8")
    (out / "distance.json.gz").write_bytes(gzip.compress(payload, mtime=0))


if __name__ == "__main__":
    main()
