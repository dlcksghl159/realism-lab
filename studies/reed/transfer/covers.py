"""Measure raised points, baked equivalents and changes of triangle direction."""

from argparse import ArgumentParser
from pathlib import Path
import numpy as np

from audit import mag, dot, area
from carry import dump
from coverts import scatter
from fitting import Cache
from read_glb import GLB
from surface_points import direction


def evaluate(folder, out):
    src = Cache(folder / "audit")
    clock = src.times("wings")
    target = GLB(folder / "solo.glb").pose(clock)
    summary = []
    samples = []
    for side, name in [(1, "Left wing"), (-1, "Right wing")]:
        bind, tri, _, _ = scatter(side)
        src_mesh = target.geometry(name)
        assert np.all(
            np.sort(src_mesh["tri"][:384], axis=1)
            == np.array(
                [
                    sorted([k, k + 1, k + 25])
                    if not j
                    else sorted([k + 25, k + 1, k + 26])
                    for row in range(8)
                    for col in range(24)
                    for k in [row * 25 + col]
                    for j in range(2)
                ]
            )
        )
        v = src_mesh["POSITION"][:225] * 1000
        n = src_mesh["NORMAL"][:225]
        pos = src_mesh["dPOSITION"][:, :225] * 1000
        delta = src_mesh["dNORMAL"][:, :225]
        # Apply the same affine weights to the base and every direction.
        h = bind.height[:, None]
        base = bind.interpolate(v)
        dv = bind.interpolate(pos)
        lift = base + h * bind.interpolate(n)
        dlift = dv + h * bind.interpolate(delta)

        def morph(q, b, d):
            return b + (q @ d.reshape(len(d), -1)).reshape(len(q), -1, 3)

        weights = target.weights[name]
        ids = ["nearest", "flat", "linearLift", "carry"]
        distances = {k: [] for k in ids}
        counts = {k: [0, 0, 0, 0] for k in ids}
        minimum = [1, 1]
        events = [0, 0]
        for first in range(0, len(weights), 24):
            w = weights[first : first + 24]
            xyz = morph(w, v, pos)
            raw = morph(w, n, delta)
            unit, length = direction(raw)
            flat = bind.interpolate(xyz)
            up, strength = direction(bind.interpolate(unit))
            for j, field in enumerate([length, strength]):
                minimum[j] = min(minimum[j], field.min())
                events[j] += np.count_nonzero(field <= 1e-7)
            ref = flat + h * up
            if not first:
                corners = bind.ids
                chosen = mag(flat[0, :, None, :] - xyz[0, corners]).argmin(1)
                vertex = corners[np.arange(len(corners)), chosen]
                offset = ref[0] - xyz[0, vertex]
            test = [
                xyz[:, vertex] + offset,
                morph(w, base, dv),
                morph(w, lift, dlift),
                ref,
            ]
            level = area(flat, tri)
            original = area(ref, tri)
            for i, (key, x) in enumerate(zip(ids, test)):
                error = mag(x - (flat if key == "flat" else ref))
                distances[key].append(error.astype("f"))
                face = area(x, tri) if key != "carry" else original
                ratio = mag(face)
                counts[key][0] += int((ratio <= 1e-8).sum())
                counts[key][1] += int((dot(face, level) < 0).sum())
                counts[key][2] += int((dot(face, original) < 0).sum())
                counts[key][3] += int((ratio < 0.1 * mag(level)).sum())
                for j in range(len(w)):
                    if (first + j) % 24 == 0:
                        samples.append(
                            dict(
                                wing=name,
                                seconds=clock[first + j],
                                kind=key,
                                max_mm=error[j].max(),
                                folded=int(np.sum(dot(face[j], level[j]) < 0)),
                            )
                        )
            if first % 600 == 0:
                print(name, first, flush=True)
        for key, rows in distances.items():
            d = np.concatenate(rows)
            i, j = np.unravel_index(d.argmax(), d.shape)
            row = dict(
                wing=name,
                method=key,
                poses=len(d),
                points=len(d[0]),
                faces=len(tri),
                rms_mm=np.sqrt(np.mean(d * d, dtype=float)),
                p95_mm=np.percentile(d, 95),
                max_mm=float(d[i, j]),
                time=clock[i],
                point=j,
                min_raw=minimum[0],
                min_interp=minimum[1],
                zero_raw=events[0],
                zero_interp=events[1],
                degenerate=counts[key][0],
                turned_vs_flat=counts[key][1],
                turned_vs_raised=counts[key][2],
                small=counts[key][3],
            )
            summary.append(row)
            print(key, row["max_mm"], counts[key], flush=True)
        dump(summary, out / "coverts.csv")
        dump(samples, out / "folds.csv")


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("out", type=Path)
    cli = p.parse_args()
    cli.out.mkdir(parents=True, exist_ok=True)
    evaluate(cli.folder, cli.out)
