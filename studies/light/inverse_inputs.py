"""Collect the three related trajectories without changing the production cache."""

import hashlib
import json
import zipfile

import numpy as np
from crema_reference import Foam, DT, TIMES, put, trace, selected, clock, ROOT, SNAPSHOT
from advect import invert, Donors

FLOWS = {"movie": (1.0, 1.0), "reverse": (-1.0, 1.0), "strong": (1.4, 1.25)}
METHODS = ("bilinear", "bfecc", "inverse")


def setup(strength, orbit):
    f = Foam(512)
    f.spots = [(x, y, r, w * strength, t * orbit) for x, y, r, w, t in f.spots]
    return f


def residual(x, y, dx, dy, qx, qy):
    lookup = Donors(qx, qy)
    return 256 * np.hypot(qx - lookup.fetch(dx) - x, qy - lookup.fetch(dy) - y)


def go():
    ROOT.mkdir(exist_ok=True, parents=True)
    target = SNAPSHOT / "inverse.zip"
    results = {}
    with zipfile.ZipFile(target, "w") as z, zipfile.ZipFile(SNAPSHOT / "crema.zip") as first:
        for name, case in FLOWS.items():
            f = setup(*case)
            j, k = selected(f)
            x, y = f.x, f.y
            solvers = {m: setup(*case) for m in METHODS}
            for i in range(-60, 540):
                for s, obj in solvers.items():
                    dx, dy = obj.step(clock(i), DT, s)
                if i not in TIMES:
                    continue
                answer, error = trace(f, i, x[j, k], y[j, k])
                fields = [solvers[m].dye[j, k].astype(float) for m in METHODS]
                qx, qy = invert(x, y, dx, dy)
                original = residual(x, y, dx, dy, x + dx, y + dy)[j, k]
                final = residual(x, y, dx, dy, qx, qy)[j, k]
                data = np.stack((answer, *fields, original, final), axis=-1).astype("<f8")
                assert np.isfinite(data).all() and error < 2e-12
                if name == "movie":
                    previous = np.frombuffer(first.read(f"512/{i}.f64"), dtype="<f8").reshape(-1, 4)
                    np.testing.assert_array_equal(previous[:, [0, 1, 3]], data[:, :3])
                    if i == 240:
                        display = np.rint(solvers["inverse"].display() * 65535).astype("<u2")
                        np.save(ROOT / "inverse.npy", display, allow_pickle=False)
                        results["display"] = hashlib.sha256(display.tobytes()).hexdigest()
                put(z, f"{name}/{i}.f64", data)
                print("INVERSE", name, i, flush=True)
    results["sha256"] = hashlib.sha256(target.read_bytes()).hexdigest()
    (SNAPSHOT / "inverse-check.json").write_bytes((json.dumps(results, indent=2) + "\n").encode())
    print(results)


if __name__ == "__main__":
    go()
