"""Replay current light + cached residual estimates with a standard Python interpreter."""

from array import array
import argparse
from contextlib import ExitStack
import hashlib
import json
import operator
from statistics import fmean, median
import zipfile

from data import SNAPSHOT
from lighting_grid import SIZES, TRAIN, QUERY, CENTER, FRESH, REGIONS, point, weights
from window_scores import METRICS, COUNT, decode, edge_error, gray, log_rgb, rounded

MODES = ("angle", "update", "cheap", "direct", "fixed", "full")
CONTRASTS = ("angle", "cheap", "direct", "fixed", "full")


def combine(images, w):
    assert len(w) == 4
    (i, x), (j, y), (k, z), (m, t) = w
    return array(
        "d",
        (
            x * a + y * b + z * c + t * d
            for a, b, c, d in zip(images[i], images[j], images[k], images[m])
        ),
    )


def add(current, residual):
    return array("d", (max(0.0, a + b) for a, b in zip(current, residual)))


def score(item, scale):
    # Sort the same half-float target with a stable index tiebreak.
    ref = log_rgb(item, scale)
    intensity = gray(item)
    high = sorted(range(COUNT), key=lambda x: -intensity[x])[:467]
    positions = [3 * i + c for i in high for c in (0, 1, 2)]

    def measure(image):
        assert len(image) == len(item)
        delta = list(map(operator.sub, log_rgb(image, scale), ref))
        return dict(
            log=sum(map(abs, delta)) / len(item),
            edge=edge_error(delta),
            linear=sum(map(abs, map(operator.sub, image, item))) / (len(item) * scale * 20),
            bright=sum(abs(delta[k]) for k in positions) / len(positions),
        )

    return measure


def summarize(rows):
    def group(method):
        def gain(r, k):
            return 1.0 - r["scores"]["update"][k] / r["scores"][method][k]

        wins = {k: sum(gain(r, k) > 0 for r in rows) for k in METRICS}
        deltas = {k: median(gain(r, k) for r in rows) for k in METRICS}
        within = [
            r["id"]
            for r in rows
            if abs(r["scores"]["update"]["log"] - r["scores"][method]["log"]) <= r["repeat"]["log"]
        ]
        return dict(
            wins=wins,
            gain=deltas,
            unresolved=within,
            best=max(rows, key=lambda r: gain(r, "log"))["id"],
            worst=min(rows, key=lambda r: gain(r, "log"))["id"],
        )

    comparisons = {m: group(m) for m in CONTRASTS}
    scores = {m: {k: median(r["scores"][m][k] for r in rows) for k in METRICS} for m in MODES}
    meets = None
    if len(rows) == 18:
        base = comparisons["angle"]
        change = base["gain"]
        meets = (
            base["wins"]["log"] >= 14
            and change["log"] >= 0.15
            and change["edge"] >= 0.10
            and change["bright"] >= -0.05
        )
    return dict(n=len(rows), meets=meets, comparisons=comparisons, scores=scores)


def assay(i, read, plates, residual, mean, scale):
    w = weights(i)
    average = combine(residual, w)
    now = read(i, "current")
    tests = dict(
        angle=combine(plates, w),
        update=add(now, average),
        cheap=add(read(i, "low"), average),
        direct=now,
        fixed=add(now, mean),
        full=read(i, "full"),
    )
    measure = score(read(i, "scene"), scale)
    a, e = point(i)
    return dict(
        id=i,
        azimuth=a,
        elevation=e,
        weights=w,
        scores={m: measure(pic) for m, pic in tests.items()},
        repeat=measure(read(i, "repeat")),
    )


def run(kind):
    previous = json.loads((SNAPSHOT / f"window-{kind}.json").read_bytes())
    files = {"window": SNAPSHOT / f"window-{kind}.zip"}
    files.update({k: SNAPSHOT / f"bounce-{kind}-{k}.zip" for k in REGIONS})
    hashes = {k: hashlib.sha256(v.read_bytes()).hexdigest() for k, v in files.items()}
    assert hashes["window"] == previous["sha256"]
    with ExitStack() as stack:
        handles = {k: stack.enter_context(zipfile.ZipFile(v)) for k, v in files.items()}
        lookup = {}
        for name, group in REGIONS.items():
            handle = handles[name]
            assert len(handle.namelist()) == sum(len(t) for t in group.values())
            assert all(i.file_size < 300000 for i in handle.infolist())
            for mode, indices in group.items():
                for i in indices:
                    lookup[i, mode] = name

        def read(i, m):
            file = handles[lookup.get((i, m), "window")]
            return decode(file.read(f"{i:02}/{m}.npy"), False)

        plates = [read(j, "scene") for j in TRAIN]
        residual = [
            array("d", map(operator.sub, x, read(j, "training"))) for j, x in enumerate(plates)
        ]
        mean = array("d", (sum(vals) / len(plates) for vals in zip(*residual)))
        scale = 0.05 * fmean(fmean(x) for x in plates)
        rows = [assay(i, read, plates, residual, mean, scale) for i in QUERY]
    for a, b in zip(rows, previous["cases"]):
        assert a["id"] == b["id"] and a["id"] in CENTER
        for k in METRICS:
            assert abs(a["scores"]["angle"][k] - b["methods"]["angle"][k]) < 1e-10
            assert abs(a["repeat"][k] - b["repeat"][k]) < 1e-10
    return rounded(
        dict(
            kind=kind,
            hashes=hashes,
            scale=scale,
            rows=rows,
            center=summarize([r for r in rows if r["id"] in CENTER]),
            fresh=summarize([r for r in rows if r["id"] in FRESH]),
        )
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    a = p.parse_args()
    for kind in SIZES:
        v = run(kind)
        path = SNAPSHOT / f"bounce-{kind}.json"
        if a.write:
            path.write_bytes((json.dumps(v, indent=2) + "\n").encode())
        assert json.loads(path.read_bytes()) == v
        print(kind, v["fresh"]["meets"], v["fresh"]["comparisons"]["angle"])
