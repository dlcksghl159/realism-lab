"""Replay selection and all held-out window errors using just the reduced arrays and Python."""

import argparse
import ast
from array import array
import hashlib
import json
import math
import operator
from statistics import fmean, median
import struct
import sys
import zipfile

from data import SNAPSHOT, NAMES, ROOT

sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
from light_match import choose

WIDTH = 288
HEIGHT = 162
COUNT = WIDTH * HEIGHT
STATES = tuple(range(16))
QUERIES = tuple(range(16, 25))
METRICS = ("log", "linear", "bright", "edge")
MODES = (*NAMES, "angle")


def decode(buf, probe):
    """Support only the two fixed, non-object NPY layouts used by this dataset."""
    assert buf[:8] == b"\x93NUMPY\x01\x00"
    end = 10 + struct.unpack_from("<H", buf, 8)[0]
    assert end < 256
    d = ast.literal_eval(buf[10:end].decode("ascii").strip())
    shape = (16, 16, 3) if probe else (HEIGHT, WIDTH, 3)
    assert d == {"descr": "<f4" if probe else "<f2", "fortran_order": False, "shape": shape}
    values = struct.unpack("<" + str(math.prod(shape)) + ("f" if probe else "e"), buf[end:])
    assert all(0.0 <= v < math.inf for v in values)
    return array("d", values)


def features(probe):
    selected = []
    for y in range(16):
        for x in range(16):
            if (x + 0.5 - 8) ** 2 + (y + 0.5 - 8) ** 2 <= (0.9 * 8) ** 2:
                k = (y * 16 + x) * 3
                selected.extend(probe[k : k + 3])
    total = math.fsum(selected)
    assert total > 0.0
    return [math.sqrt(v / total) for v in selected]


def distances(inputs, i):
    def d(a, b):
        return math.fsum((x - y) ** 2 for x, y in zip(a, b))

    return {j: (d(inputs[i][0], inputs[j][0]), d(inputs[i][1], inputs[j][1])) for j in STATES}


def coordinates(index):
    if index < 16:
        return -45 + 24 * (index % 4), 20 + 12 * (index // 4)
    return -33 + 24 * ((index - 16) % 3), 26 + 12 * ((index - 16) // 3)


def angles(index):
    first = (index - 16) // 3 * 4 + (index - 16) % 3
    return [(first + j, 0.25) for j in (0, 1, 4, 5)]


def blend(pictures, weights):
    result = array("d", [0.0]) * len(pictures[0])
    for j, w in weights:
        result = array("d", (a + w * b for a, b in zip(result, pictures[j])))
    return result


def log_rgb(x, scale):
    return [math.log2(1 + v / scale) for v in x]


def gray(values):
    return [(r + g + b) / 3 for r, g, b in zip(values[::3], values[1::3], values[2::3])]


def edge_error(diff):
    """The difference operator is linear, so take differences of the signed residual."""
    luma = gray(diff)
    horizontal = sum(abs(a - b) for k, (a, b) in enumerate(zip(luma[1:], luma)) if (k + 1) % WIDTH)
    vertical = sum(map(abs, map(operator.sub, luma[WIDTH:], luma)))
    return (horizontal + vertical) / (2 * COUNT - WIDTH - HEIGHT)


def test(i, pictures, repeat, logs, meters, scale):
    ref = logs[i]
    target = pictures[i]
    gray_ref = gray(target)
    high = sorted(range(COUNT), key=lambda x: -gray_ref[x])[:467]
    select = [k * 3 + c for k in high for c in range(3)]

    def scores(pic, logged=None):
        if logged is None:
            logged = log_rgb(pic, scale)
        diff = list(map(operator.sub, logged, ref))
        return dict(
            log=sum(map(abs, diff)) / len(ref),
            linear=sum(map(abs, map(operator.sub, pic, target))) / (len(ref) * 20 * scale),
            bright=sum(abs(diff[k]) for k in select) / len(select),
            edge=edge_error(diff),
        )

    single = [sum(map(abs, map(operator.sub, logs[j], ref))) / len(ref) for j in STATES]
    best = min(STATES, key=lambda j: single[j])
    inputs = distances(meters, i)

    def assay(method):
        w = angles(i) if method == "angle" else choose(inputs, method)
        if len(w) == 1:
            j = w[0][0]
            result = scores(pictures[j], logs[j])
            assert result["log"] == single[j]
        else:
            result = scores(blend(pictures, w))
        return dict(weights=w, **result)

    methods = {m: assay(m) for m in MODES}
    az, el = coordinates(i)
    return dict(
        id=i,
        azimuth=az,
        elevation=el,
        probe_squared=[inputs[k] for k in STATES],
        single=single,
        oracle=best,
        repeat=scores(repeat[i]),
        methods=methods,
    )


def rounded(x):
    if isinstance(x, dict):
        return {k: rounded(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [rounded(q) for q in x]
    if isinstance(x, float):
        return round(x, 11)
    return x


def report(kind):
    path = SNAPSHOT / ("window-" + kind + ".zip")
    with zipfile.ZipFile(path) as z:
        assert len(z.namelist()) == 84 and all(t.file_size < 300000 for t in z.infolist())

        def read(i, m):
            return decode(z.read(f"{i:02}/{m}.npy"), m in ("gray", "chrome"))

        meters = [(features(read(i, "gray")), features(read(i, "chrome"))) for i in range(25)]
        pictures = [read(i, "scene") for i in range(25)]
        repeat = {i: read(i, "repeat") for i in QUERIES}
    R = fmean(fmean(pictures[j]) for j in STATES)
    logs = [log_rgb(p, 0.05 * R) for p in pictures]
    rows = [test(i, pictures, repeat, logs, meters, 0.05 * R) for i in QUERIES]

    def advantage(r, m="log", method="blend"):
        modes = r["methods"]
        return 1 - modes[method][m] / modes["nearest"][m]

    gains = {m: median(advantage(r, m) for r in rows) for m in METRICS}
    wins = sum(advantage(r) > 0.0 for r in rows)
    meets = (
        wins >= 7 and gains["log"] >= 0.1 and gains["edge"] >= -0.05 and gains["bright"] >= -0.05
    )
    unresolved = [
        r["id"]
        for r in rows
        if abs(r["methods"]["nearest"]["log"] - r["methods"]["blend"]["log"]) <= r["repeat"]["log"]
    ]
    table = {k: {m: median(r["methods"][k][m] for r in rows) for m in METRICS} for k in MODES}
    return rounded(
        dict(
            kind=kind,
            reference=R,
            sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
            wins=wins,
            meets=meets,
            unresolved=unresolved,
            best=max(rows, key=advantage)["id"],
            worst=min(rows, key=advantage)["id"],
            median_gain=gains,
            medians=table,
            repeat={m: median(r["repeat"][m] for r in rows) for m in METRICS},
            best_single=median(r["single"][r["oracle"]] for r in rows),
            cases=rows,
        )
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    a = p.parse_args()
    for kind in ("sharp", "broad"):
        scores = report(kind)
        ref = SNAPSHOT / f"window-{kind}.json"
        if a.write:
            ref.write_bytes((json.dumps(scores, indent=2) + "\n").encode())
        assert scores == json.loads(ref.read_bytes())
        print(kind, scores["meets"], scores["wins"], scores["median_gain"], scores["unresolved"])
