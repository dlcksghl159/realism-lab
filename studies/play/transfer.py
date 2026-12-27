"""Recast assembled meshes on calibration, nearby and outside-corridor views."""

from math import radians, dist, sin, cos
from random import Random
import gzip, json
import numpy as np
from geometry import SHOTS, Mesh, CACHE, read
from camera_test import WIDTH, HEIGHT, compare
from sweep import score

METHODS = ("uniform", "guarded", "count", "mixed")


def other():
    rng = Random(638899)
    for k, (eye, aim, mm) in SHOTS.items():
        d = dist(eye, aim)
        for j in range(8):

            def shift(v, f):
                return tuple(x + d * s * rng.uniform(-1, 1) for x, s in zip(v, f))

            yield (
                f"{k}-{j + 1}",
                (
                    shift(eye, (0.155, 0.085, 0.104)),
                    shift(aim, (0.055, 0.039, 0.024)),
                    mm * (1 + 0.132 * rng.uniform(-1, 1)),
                ),
            )


def stress():
    for a in (-75, -45, -15, 15, 45, 75):
        for h in (0.315, 0.618):
            eye = (0.74 * sin(radians(a)), h, 0.74 * cos(radians(a)))
            yield f"orbit{a}-{round(h * 1000)}", (eye, (0, 0.196, 0.035), 46)


def main():
    scenes = {k: Mesh.load(k).collider() for k in ("source", *METHODS)}
    groups = scenes["source"].mesh.info
    owner = np.array([m["rate"] in ("unit", "controls") for m in groups] + [False])
    names = [m["object"] for m in groups] + ["miss"]
    shots = dict(other())
    outside = dict(stress())
    out = CACHE / "rays"
    metadata = {**read("budgets.json"), **read("chosen.json")}
    budgets = {k: metadata[k] for k in METHODS}
    all_rows = {}
    losses = {k: np.zeros(2) for k in METHODS}
    for name, eye in {**shots, **outside, **SHOTS}.items():
        ref = scenes["source"].primary(*eye)
        rows = {}
        for k in METHODS:
            q = scenes[k].primary(*eye)
            assert np.isfinite(q[1]).all() and np.isfinite(q[2]).all()
            report, image = compare(ref, q, owner, names)
            if name in SHOTS:
                image.save(out / f"{name}-{k}.png", optimize=True)
                losses[k] += score({name: ref}, {name: q}, owner).sum(axis=0)
            rows[k] = report
        print(name, *[rows[k]["all"]["wrong"] for k in METHODS], flush=True)
        all_rows[name] = rows
    data = dict(
        size=[WIDTH, HEIGHT],
        views=shots,
        development=SHOTS,
        outside=outside,
        budgets=budgets,
        groups=groups,
        scores=all_rows,
        actual={k: v.tolist() for k, v in losses.items()},
    )
    payload = json.dumps(
        data, ensure_ascii=False, allow_nan=False, sort_keys=True, separators=(",", ":")
    ).encode("utf8")
    (out / "transfer.json.gz").write_bytes(gzip.compress(payload, mtime=0))


if __name__ == "__main__":
    main()
