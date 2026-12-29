"""Materialize a common observation clock, then check the emitter snapshots."""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np

from audit import Original, compare, edge
from carry import dump
from fitting import Cache
from read_glb import GLB, normalize

GROUPS = ("left", "right", "legs", "tail", "blink")


def clock(src):
    # Interleave with the source bake. Include the same pose when scrubbing back.
    f = src.frame
    edge = np.flatnonzero((f[:, 16] * 29).round() > 0)
    feet = np.flatnonzero((f[:, 19] > 0) & (f[:, 19] < 1))
    wings = np.asarray(src.data["wings"])
    select = np.unique(
        np.r_[np.arange(0, len(f), 113), wings[::11], edge[::5], feet[::4]]
    )
    return np.r_[select, select[::-23]]


def read(src, path, idx):
    width = 4 + 2 * sum(src.parts[k]["count"] for k in GROUPS)
    data = np.memmap(path, dtype="<f", mode="r").reshape(len(idx), width, 3)
    head = np.tile(np.eye(4), (len(src.t), 1, 1))
    # Keep the first instance. Check duplicates independently.
    first, rep, rev = np.unique(idx, return_index=True, return_inverse=True)
    e = 0.0
    for i in np.flatnonzero(rep[rev] != np.arange(len(idx))):
        e = max(e, float(np.max(np.abs(data[i] - data[rep[rev[i]]]))))
    print(path.name, "reverse seek max component delta", e, flush=True)
    head[first, :3, :] = np.transpose(data[rep, :4, :], (0, 2, 1))
    table = np.full(len(src.t), -1, dtype=int)
    table[first] = rep
    offset = 4
    slices = {}
    for k in GROUPS:
        size = src.parts[k]["count"]
        slices[k] = (
            data[:, offset : offset + size],
            data[:, offset + size : offset + 2 * size],
        )
        offset += 2 * size

    def get(part, ix):
        pick = table[ix]
        assert np.all(pick >= 0)
        x, n = slices[part]
        result = x[pick].astype(float) * 1000, normalize(n[pick].astype(float))
        assert np.all(np.isfinite(result))
        return result

    return first, {"Head": head}, get, e


def report(folder, origin, path, variant, reader):
    src = origin.cache
    idx, world, vs, repeat = read(src, path, clock(src))
    file = GLB(folder / (variant + ".glb")).pose(src.t)
    rows = []

    def measure(part, sel, actual, reference, transfer):
        for label, expected in [("source", reference), ("file", transfer)]:
            results = compare(origin, sel, expected, actual)[0]
            row = dict(rig=variant, reader=reader, part=part, ref=label, **results)
            rows.append(row)
            if label == "source":
                print(
                    part,
                    *(
                        round(results[k], 4)
                        for k in ("rms_mm", "max_mm", "deg95", "degMax", "pxMax")
                    ),
                )

    for name in ["eye", "bill"]:
        measure(
            name,
            idx,
            lambda ix: origin.marker(name, ix, world),
            lambda ix: origin.marker(name, ix),
            lambda ix: origin.marker(name, ix, file.world),
        )
    for part in GROUPS:
        key = src.parts[part]["name"]

        def actual(ix):
            return vs(part, ix)

        def reference(ix):
            return origin.vertices(part, ix)

        def transfer(ix):
            return file.vertices(key, ix)

        sel = idx
        if part in ["left", "right"]:
            sel = np.intersect1d(idx, src.data["wings"])
        if part == "blink":
            sel = idx[origin.column[idx] > 0]
        measure(part, sel, actual, reference, transfer)
        if part == "blink":
            measure(
                "edge",
                sel,
                lambda ix: edge(actual(ix)),
                lambda ix: origin.vertices("blink", ix, True),
                lambda ix: edge(transfer(ix)),
            )
            off = idx[origin.column[idx] == 0]
            measure("hidden", off, actual, reference, transfer)
        if part == "legs":
            low = src.attr("legs", "position")[:, 1] <= 1.87
            fixed = idx[np.all(src.frame[idx][:, [17, 19, 20]] == 0, axis=1)]

            def toes(fn):
                return lambda ix: tuple(x[:, low] for x in fn(ix))

            measure("planted", fixed, toes(actual), toes(reference), toes(transfer))
    return rows, dict(rig=variant, reader=reader, max_component=repeat)


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("--out", type=Path)
    p.add_argument("--variants", nargs="+", default=["solo", "joint"])
    p.add_argument(
        "--readers",
        nargs="+",
        default=["blend", "gd-30", "gd-120", "gd-960", "gd-1920"],
    )
    cli = p.parse_args()
    src = Cache(cli.folder / "audit")
    if not cli.out:
        ticks = src.t[clock(src)]
        (cli.folder / "times.txt").write_bytes(
            "".join(f"{v:.15g}\n" for v in ticks).encode()
        )
        print(len(ticks), "samples", len(set(ticks)), "unique")
        return
    rows = []
    repeats = []
    origin = Original(src)
    cli.out.mkdir(exist_ok=True, parents=True)
    for key in cli.variants:
        for reader in cli.readers:
            tag, _, rate = reader.partition("-")
            path = cli.folder / ("-".join(x for x in (tag, key, rate) if x) + ".bin")
            data, check = report(cli.folder, origin, path, key, reader)
            rows.extend(data)
            repeats.append(check)
            dump(rows, cli.out / "readers.csv")
            dump(repeats, cli.out / "reverse.csv")


if __name__ == "__main__":
    main()
