"""Independent vectorized check of every café prediction, including the portable descriptor."""

import argparse
import io
import os
import json
import sys
import zipfile
import numpy as np

from data import CACHE, ROOT, SNAPSHOT

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from light_match import descriptor


def original(kind, i, name):
    os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
    import cv2

    path = CACHE / "window" / kind / f"{i:02}" / (name + ".exr")
    buf = np.frombuffer(path.read_bytes(), dtype=np.uint8)
    values = cv2.imdecode(buf, cv2.IMREAD_UNCHANGED)
    assert values is not None and values.dtype == np.float32
    rgb = np.maximum(values[:, :, ::-1].astype(np.float64), 0.0)
    probe = name in ("gray", "chrome")
    n = 12 if probe else 4
    # Separate summation order from the first reader.
    cols = np.add.reduceat(rgb, np.arange(0, rgb.shape[1], n), axis=1)
    rows = np.add.reduceat(cols, np.arange(0, rgb.shape[0], n), axis=0)
    return (rows / (n * n)).astype(np.float32 if probe else np.float16).astype(np.float64)


def check(kind, raw_check=False):
    scores = json.loads((SNAPSHOT / ("window-" + kind + ".json")).read_bytes())
    with zipfile.ZipFile(SNAPSHOT / ("window-" + kind + ".zip")) as z:

        def load(i, name):
            raw = z.read(f"{i:02}/{name}.npy")
            a = np.load(io.BytesIO(raw), allow_pickle=False).astype("f8")
            if raw_check:
                decoded = original(kind, i, name)
                np.testing.assert_array_equal(decoded, a)
                return decoded
            return a

        all_views = np.stack([load(i, "scene") for i in range(25)])
        repeats = np.stack([load(i, "repeat") for i in range(16, 25)])
        probes = np.stack([[descriptor(load(i, m)) for m in ("gray", "chrome")] for i in range(25)])
    sample = all_views[:16]
    scale = sample.mean()
    worst = 0.0

    def same(x, y):
        nonlocal worst
        diff = np.max(np.abs(np.asarray(x) - np.asarray(y)))
        assert np.isfinite(diff) and diff <= 2.0e-10, (kind, diff)
        worst = max(worst, float(diff))

    same(scale, scores["reference"])
    for row in scores["cases"]:
        i = row["id"]
        target = all_views[i]
        g = np.linalg.norm(probes[:16] - probes[i], axis=2) ** 2
        same(g, row["probe_squared"])
        top = np.argsort(-target.mean(axis=2).ravel(), kind="stable")[:467]

        def rgb(v):
            return np.log1p(v * 20.0 / scale) / np.log(2.0)

        def metrics(v):
            d = rgb(v) - rgb(target)
            a = np.abs(d)
            value = d.mean(axis=2)
            edges = np.concatenate([np.abs(np.diff(value, axis=axis)).ravel() for axis in (0, 1)])
            return dict(
                log=a.mean(),
                bright=a.reshape(-1, 3)[top].mean(),
                linear=np.abs(v - target).mean() / scale,
                edge=edges.mean(),
            )

        def validate(test, ref):
            for name, v in metrics(test).items():
                same(v, ref[name])

        validate(repeats[i - 16], row["repeat"])
        log = np.abs(rgb(sample) - rgb(target)).mean(axis=(1, 2, 3))
        same(log, row["single"])
        assert np.argmin(log) == row["oracle"]
        for key, values in row["methods"].items():
            distance = g[:, 0] if key == "gray" else g[:, 1] if key == "chrome" else g.mean(axis=1)
            order = np.argsort(distance, kind="stable")
            if key == "mean":
                ids = order
            elif key == "nearest":
                ids = order[:1]
            elif key == "angle":
                ids = [
                    j
                    for j in range(16)
                    if abs(-45 + 24 * (j % 4) - row["azimuth"]) == 12
                    and abs(20 + 12 * (j // 4) - row["elevation"]) == 6
                ]
            else:
                ids = order[:4]
            w = (
                np.ones(len(ids))
                if key in ("angle", "mean", "uniform", "nearest")
                else 1.0 / np.clip(distance[ids], 1.0e-8, None)
            )
            w = w / w.sum()
            same(np.column_stack([ids, w]), values["weights"])
            validate(np.sum(sample[ids] * w[:, None, None, None], axis=0), values)
    print(kind, len(scores["cases"]), "directions. Largest discrepancy from saved values", worst)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    check("sharp", a.live_cache)
    check("broad", a.live_cache)
