"""Measure rendered differences and balanced timing blocks, never from the same run."""

from argparse import ArgumentParser
from csv import DictReader
from pathlib import Path

import numpy as np
from PIL import Image

from carry import dump


def frames(folder):
    shots = sorted(folder.glob("native-*.png"))
    assert len(shots) == 16
    for path in shots:
        k = int(path.stem.split("-")[-1])

        def rgb(mode):
            with Image.open(folder / f"{mode}-{k}.png") as im:
                assert im.size == (1280, 800)
                return np.array(im.convert("RGB"), dtype=np.int16)

        middle = rgb("direct")
        for name, raw in [("clock", rgb("native")), ("normal", rgb("paired"))]:
            maximum = abs(raw - middle).max(axis=-1)
            squares = maximum.reshape(10, 80, 16, 80).mean(axis=(1, 3))
            y, x = np.unravel_index(squares.argmax(), squares.shape)
            yield dict(
                frame=k,
                change=name,
                mean=float(maximum.mean()),
                peak=int(maximum.max()),
                above_15=int((maximum > 15).sum()),
                tile_x=x * 80,
                tile_y=y * 80,
                tile_mean=float(squares.max()),
            )


def summary(items):
    a = np.asarray(items, dtype=float)
    assert np.isfinite(a).all() and a.min() > 0
    return dict(
        n=len(a),
        median=float(np.median(a)),
        p95=float(np.percentile(a, 95)),
        maximum=float(a.max()),
    )


def timing(folder, out):
    with (folder / "timing.csv").open(encoding="utf8") as f:
        rows = list(DictReader(f))
    groups = sorted({r["mode"] for r in rows})
    assert groups == ["direct", "keys", "native", "paired"]
    assert len(rows) == 4 * 8 * 240
    by_block = []
    measures = ("seek_us", "interval_us", "view_cpu_ms", "view_gpu_ms")
    for mode in groups:
        sample = [r for r in rows if r["mode"] == mode]
        for slot in range(4):
            assert sum(int(r["slot"]) == slot for r in sample) == 480
        for block in range(8):
            subset = [r for r in sample if int(r["block"]) == block]
            assert [int(r["frame"]) for r in subset] == list(range(240))
            assert len({r["slot"] for r in subset}) == 1
            for key in measures:
                by_block.append(
                    dict(
                        block=block,
                        slot=int(subset[0]["slot"]),
                        mode=mode,
                        metric=key,
                        **summary([r[key] for r in subset]),
                    )
                )
        for key in measures:
            cost = summary([r[key] for r in sample])
            print(mode, key, cost["median"], cost["p95"], cost["maximum"])
            yield dict(mode=mode, metric=key, **cost)
    dump(by_block, out / "blocks.csv")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path)
    cli.add_argument("out", type=Path)
    args = cli.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    dump(list(frames(args.folder)), args.out / "render.csv")
    dump(list(timing(args.folder, args.out)), args.out / "cost.csv")
