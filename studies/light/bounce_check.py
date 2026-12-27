"""Second reader and independent interpolation path for the mixed window test."""

import os
import argparse
import io
import zipfile
import json
from contextlib import ExitStack
import numpy as np

from data import CACHE, SNAPSHOT


def check(kind, live=False):
    report = json.loads((SNAPSHOT / f"bounce-{kind}.json").read_bytes())
    worst = 0.0
    with ExitStack() as stack:
        archives = [
            stack.enter_context(zipfile.ZipFile(SNAPSHOT / (stem + ".zip")))
            for stem in (
                "window-" + kind,
                "bounce-" + kind + "-key",
                "bounce-" + kind + "-other",
                "bounce-" + kind + "-targets",
            )
        ]

        def get(i, m):
            member = f"{i:02}/{m}.npy"
            (source,) = [z for z in archives if member in z.namelist()]
            values = np.load(io.BytesIO(source.read(member)), allow_pickle=False)
            if live:
                os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
                import cv2

                path = (
                    CACHE
                    / ("window" if source == archives[0] else "bounce")
                    / kind
                    / f"{i:02}"
                    / (m + ".exr")
                )
                raw = cv2.imdecode(
                    np.frombuffer(path.read_bytes(), dtype="u1"), cv2.IMREAD_UNCHANGED
                )
                assert raw is not None and raw.shape == (648, 1152, 3)
                original = np.maximum(raw[:, :, ::-1].astype(float), 0.0)
                reduced = (
                    np.add.reduceat(
                        np.add.reduceat(original, np.arange(0, 648, 4), axis=0),
                        np.arange(0, 1152, 4),
                        axis=1,
                    )
                    / 16
                )
                np.testing.assert_array_equal(values, reduced.astype("<f2"))
            return values.astype(float)

        library = np.stack([get(i, "scene") for i in range(16)])
        key = np.stack([get(i, "training") for i in range(16)])
        base = library.mean()
        for r in report["rows"]:
            i = r["id"]
            a, e = r["azimuth"], r["elevation"]
            weight = np.outer(
                np.maximum(1 - np.abs(np.arange(20, 57, 12) - e) / 12, 0.0),
                np.maximum(1 - np.abs(np.arange(-45, 28, 24) - a) / 24, 0.0),
            ).ravel()
            ids = np.flatnonzero(weight)
            np.testing.assert_allclose(
                np.column_stack((ids, weight[ids])), r["weights"], rtol=0, atol=1e-10
            )

            def mix(data):
                return np.sum(data[ids] * weight[ids, None, None, None], axis=0)

            whole = mix(library)
            residual = whole - mix(key)
            now = get(i, "current")
            target = get(i, "scene")
            order = np.argsort(-target.sum(2).ravel(), kind="stable")[:467]

            def measure(v, truth):
                nonlocal worst
                v = np.maximum(v, 0.0)
                d = (np.log1p(v * 20 / base) - np.log1p(target * 20 / base)) / np.log(2.0)
                delta = np.abs(d)
                luma = d.mean(axis=2)
                edges = np.concatenate([np.abs(np.diff(luma, axis=k)).ravel() for k in (0, 1)])
                values = [
                    delta.mean(),
                    np.abs(v - target).mean() / base,
                    delta.reshape(-1, 3)[order].mean(),
                    edges.mean(),
                ]
                diff = max(
                    abs(x - truth[k]) for x, k in zip(values, ("log", "linear", "bright", "edge"))
                )
                assert np.isfinite(diff) and diff < 2e-10
                worst = max(worst, float(diff))

            s = r["scores"]
            measure(get(i, "repeat"), r["repeat"])
            measure(whole, s["angle"])
            measure(now + residual, s["update"])
            measure(get(i, "low") + residual, s["cheap"])
            measure(now, s["direct"])
            measure(now + library.mean(axis=0) - key.mean(axis=0), s["fixed"])
            measure(get(i, "full"), s["full"])
    print(kind, len(report["rows"]), "directions. Max discrepancy", worst)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--live-cache", action="store_true")
    a = p.parse_args()
    check("sharp", a.live_cache)
    check("broad", a.live_cache)
