"""Repeat the two-wing comparison and fit tracks on the denser timeline."""

from argparse import ArgumentParser
from pathlib import Path
import json
import sys

import numpy as np

from carry import dump, read, summarize, unit

sys.path.insert(
    0, str(Path(__file__).resolve().parents[3] / "skills/realism-lab/scripts")
)
from carrier import learn


class Cache:
    def __init__(self, folder):
        self.root = Path(folder)
        self.data = json.loads((self.root / "actor.json").read_text())
        self.t = np.asarray(self.data["times"])
        self.frame = np.asarray(self.data["frame"])
        self.parts = self.data["parts"]

    def motion(self, name):
        shape = self.parts[name]["count"]
        return np.memmap(self.root / (name + ".bin"), mode="r", dtype="<f").reshape(
            -1, 2, shape, 3
        )

    def times(self, channel):
        return self.t[self.data[channel]]

    def attr(self, name, label, width=None):
        idx = label == "indices"
        data = np.fromfile(
            self.root / (name + "-" + label + ".bin"), dtype="<u4" if idx else "<f"
        )
        return (
            data.reshape(-1, width)
            if width
            else data.reshape(self.parts[name]["count"], -1)
        )


def training(folder, name, width, budget, step=2):
    meta, data = read(folder, name)
    assert len(data) == 625
    train = data[::step]
    if width:
        group = (np.array(meta[name]["span"]) // width).astype(int)
        if np.count_nonzero(group == group.max()) < 10:
            group[group == group.max()] -= 1
        options = dict(normal_scale=0.5, groups=group, passes=9, focus=0.5)
    else:
        options = dict(normal_scale=2.0)
    return learn(train[:, 0], train[:, 1], budget, anchor=54 // step, **options)


def trial(folder):
    rows = []
    for name in ["left", "right"]:
        _, raw = read(folder, name)
        sample = raw[1::2]
        for width, budget in [
            (0, 4),
            (0, 12),
            (0, 16),
            (6, 4),
            (5, 4),
            (4.5, 4),
            (4, 4),
        ]:
            model = training(folder, name, width, budget)
            s, c, q = model.project(sample[:, 0], sample[:, 1])
            p, n = model.recover(s, c, q)
            stats = summarize(
                sample[:, 0] - p, np.sum(unit(sample[:, 1].astype(float)) * n, axis=-1)
            )
            row = dict(
                wing=name,
                width=width,
                groups=len(model.labels),
                targets=budget,
                scale=model.normal_scale,
                passes=len(model.passes),
                **stats,
            )
            rows.append(row)
            print(
                name, width, budget, *(round(v, 4) for v in stats.values()), flush=True
            )
    return rows


def dense(folder, variant):
    source = Cache(folder / "bake")
    assert not source.data["shift"]
    width, budget = (5, 4) if variant == "joint" else (0, 16)
    for name in ("left", "right"):
        fit = training(folder / "pilot", name, width, budget)
        raw = source.motion(name)
        times = source.times("wings")
        chunks = []
        assert len(times) == len(raw)
        for i in range(0, len(raw), 240):
            part = raw[i : i + 240]
            chunks.append(fit.project(part[:, 0], part[:, 1]))
        scores, c, q = [np.concatenate(a) for a in zip(*chunks)]
        b, d, w = fit.pack(scores)
        np.testing.assert_allclose(c[0], c[-1], atol=1e-7)
        np.testing.assert_allclose(q[0], q[-1], atol=1e-7)
        np.testing.assert_allclose(w[0], w[-1], atol=1e-7)
        np.savez(
            folder / (variant + "-" + name + ".npz"),
            b=b,
            d=d,
            w=w,
            c=c,
            q=q,
            group=fit.groups,
            t=times,
        )
        print(name, variant, len(times), len(fit.labels), len(d), flush=True)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--csv", type=Path)
    parser.add_argument("--fit", choices=["joint", "solo", "both"])
    args = parser.parse_args()
    if args.csv:
        dump(trial(args.folder / "pilot"), args.csv)
    if args.fit:
        for key in ["solo", "joint"] if args.fit == "both" else [args.fit]:
            dense(args.folder, key)
