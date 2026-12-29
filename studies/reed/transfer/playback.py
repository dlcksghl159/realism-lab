"""Compare the CPU and Forward+ runs from player/record.gd at the existing sample times."""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np

import samples
from audit import Original, compare
from carry import dump
from fitting import Cache
from read_glb import GLB, normalize

MODES = ("native", "keys", "direct", "paired")
SIDES = ("left", "right")


def points(path, ticks, width):
    ids, first, index = np.unique(ticks, return_index=True, return_inverse=True)
    data = np.memmap(path, "<f", "r").reshape(len(ticks), 6144, 6)
    if not np.isfinite(data).all() or data[:, 2 * width :].any():
        raise ValueError(f"{path.name}: invalid GPU addresses, coverage or values")
    pin = data[:, : 2 * width].reshape(len(ticks), 2, width, 6)
    if np.max(np.abs(np.linalg.norm(pin[:, :, :, 3:], axis=-1) - 1)) > 1e-5:
        raise ValueError(f"{path.name}: non-unit normals")
    error = max(
        float(np.max(np.abs(pin[i] - pin[first[j]])))
        for i, j in enumerate(index)
        if i != first[j]
    )

    def get(part, ix):
        rows = np.searchsorted(ids, ix)
        assert (ids[rows] == ix).all()
        a = pin[first[rows], SIDES.index(part)].astype(float)
        return a[:, :, :3] * 1000, normalize(a[:, :, 3:])

    return get, error


def run(folder, out, prefix):
    source = Cache(folder / "audit")
    origin = Original(source)
    binary = GLB(folder / "match.glb").pose(source.t)
    # Check the plausible cause on positions only. The reader does not
    # reproduce the importer's target normals or attribute quantization.
    early = GLB(folder / "match.glb").pose(source.t, match_ahead=1e-5)
    for w in early.weights.values():
        w[abs(w) <= 1e-4] = 0
    ticks = samples.clock(source)
    times = np.loadtxt(folder / "times.txt")
    np.testing.assert_allclose(times, source.t[ticks], rtol=0, atol=1e-12)
    poses = np.intersect1d(ticks, source.data["wings"])
    assert len(poses) == 227 and len(np.unique(ticks)) == 245 and len(ticks) == 256
    rows, seeks = [], []
    previous = None

    for mode in MODES:
        cpu_path = folder / f"{prefix}cpu-match-{mode}.bin"
        gpu_path = folder / f"{prefix}gpu-match-{mode}.bin"
        cpu_rows, check = samples.report(folder, origin, cpu_path, "match", mode)
        cpu = samples.read(source, cpu_path, ticks)[2]
        gpu, reverse = points(gpu_path, ticks, source.parts["left"]["count"])
        seeks.append(dict(mode=mode, cpu=check["max_component"], gpu=reverse))
        for row in cpu_rows:
            del row["rig"]
            rows.append(dict(pass_name="bake", **row))

        def measure(part, label, reference):
            info = compare(origin, poses, reference, lambda ix: gpu(part, ix))[0]
            rows.append(
                dict(pass_name="gpu", reader=mode, part=part, ref=label, **info)
            )
            if label == "source":
                print(
                    "GPU",
                    part,
                    mode,
                    *(
                        round(info[k], 6)
                        for k in ("max_mm", "deg95", "degMax", "over90")
                    ),
                )

        for part in SIDES:
            key = source.parts[part]["name"]
            measure(part, "source", lambda ix: origin.vertices(part, ix))
            measure(part, "file", lambda ix: binary.vertices(key, ix))
            measure(part, "bake", lambda ix: cpu(part, ix))
            if mode == "keys":
                measure(part, "early", lambda ix: early.vertices(key, ix))
                for stat in ("deg95", "degMax", "over90"):
                    rows[-1][stat] = ""
            if mode == "paired":
                measure(part, "direct", lambda ix: previous(part, ix))
                # Re-evaluate the independent reader with the small-weight cutoff
                # used in this version of the Forward+ compute shader.
                original = binary.weights[key]
                binary.weights[key] = np.where(abs(original) > 1e-4, original, 0)
                measure(part, "cutoff", lambda ix: binary.vertices(key, ix))
                binary.weights[key] = original
        previous = gpu
    out.mkdir(exist_ok=True, parents=True)
    dump(rows, out / "playback.csv")
    dump(seeks, out / "repeat.csv")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path)
    cli.add_argument("out", type=Path)
    cli.add_argument("--prefix", default="wing")
    args = cli.parse_args()
    run(args.folder, args.out, args.prefix)
