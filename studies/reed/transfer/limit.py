"""Use stored GLB poses to constrain lift, then test other times."""

from argparse import ArgumentParser
from pathlib import Path
import numpy as np

from audit import area, dot
from carry import dump
from coverts import scatter
from fitting import Cache
from read_glb import GLB
from surface_points import lift_limit


def step(reader, name, side, audit, folder):
    bind, tri, _, _ = scatter(side)
    geo = reader.geometry(name)
    text = "left" if side == 1 else "right"

    def morph(w, key):
        b = geo[key][:225]
        d = geo["d" + key][:, :225]
        return b + (w @ d.reshape(len(d), -1)).reshape(len(w), -1, 3)

    def poses(weights):
        for start in range(0, len(weights), 32):
            w = weights[start : start + 32]
            xyz = morph(w, "POSITION") * 1000
            raw = morph(w, "NORMAL")
            yield bind.interpolate(xyz), bind.sample(xyz, raw)[0]

    scales = np.ones(len(tri) // 30)
    _, train, _ = reader.tracks[reader.byname[name], "weights"]
    for j, (p, q) in enumerate(poses(train)):
        cap = lift_limit(p, q, tri, minimum=0.24)
        scales = np.minimum(scales, cap.reshape(-1, 30).min(1))
        if j % 50 == 0:
            print(name, j, flush=True)
    # Leave a margin on affected vanes. No per-face stretching at joins.
    scales = np.where(scales < 1, 0.84 * scales, 1)
    print(name, "reduced", np.sum(scales < 1), "of", len(scales), flush=True)
    np.save(folder / (text + "-limits.npy"), scales)
    factor = np.repeat(scales, 24)[:, None]
    test = reader.pose(audit).weights[name]
    row = dict(
        wing=name,
        train=len(train),
        poses=len(test),
        cards=len(scales),
        lowered=int(np.sum(scales < 1)),
        minScale=scales.min(),
        meanScale=scales.mean(),
        maxLift=float((factor[:, 0] * bind.height).max()),
        flipped=0,
        below=0,
        least=1.0,
    )
    for p, q in poses(test):
        a = area(p, tri)
        r = area(p + factor * (q - p), tri)
        value = dot(a, r) / dot(a, a)
        row["flipped"] += int((value < 0).sum())
        row["below"] += int((value < 0.2).sum())
        row["least"] = min(row["least"], value.min())
    print(row, flush=True)
    return row


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("out", type=Path)
    cli = p.parse_args()
    cli.out.mkdir(exist_ok=True, parents=True)
    reader = GLB(cli.folder / "solo.glb")
    audit = Cache(cli.folder / "audit").times("wings")
    rows = [
        step(reader, name, side, audit, cli.folder)
        for name, side in [("Left wing", 1), ("Right wing", -1)]
    ]
    dump(rows, cli.out / "limits.csv")
