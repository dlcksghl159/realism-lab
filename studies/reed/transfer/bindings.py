"""Build a position-only foot rig and compare it with an unskinned approximation."""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

from carry import fit, unit, compare
from fitting import Cache


def pack(data, train, count, anchor=0, normals=True):
    z = data.reshape(len(data), -1)
    center, axes = fit(z[train].astype(float), count, "pca")
    scores = (z - center) @ axes.T
    lo, hi = scores.min(axis=0), scores.max(axis=0)
    direction = scores[anchor] > (lo + hi) / 2
    start = np.where(direction, hi, lo)
    scale = np.where(direction, lo - hi, hi - lo)
    base = (center + start @ axes).reshape(data.shape[1:])
    delta = (scale[:, None] * axes).reshape(count, *data.shape[1:])
    weights = (scores - start) / scale
    if normals:
        length = np.linalg.norm(base[1], axis=-1)
        assert length.min() > 1e-4
        base[1] /= length[:, None]
        delta[:, 1] /= length[:, None]
    return (base, delta, weights)


def joints(src, rows):
    # Read the original plant at each vertex. In trunk space, full planting
    # means applying the inverse trunk transform. During release, average
    # two rotations around the same axis. The mean is the LINEAR blend of
    # the inverse rotation and identity. Slerp would not give this matrix.
    x = src.attr("legs", "position")
    u = np.clip((x[:, 1].astype(float) - 1.87) / (9 - 1.87), 0, 1)
    plant = 1 - (u * u * (3 - 2 * u)).astype("f").astype(float)
    data = src.frame[rows]
    translation, quat, lift = data[:, :3], data[:, 3:7], data[:, 20]
    inv = Rotation.from_quat(quat).inv()
    v = inv.as_rotvec()
    angle = np.linalg.norm(v, axis=1)
    axis = unit(v)
    c = lift + (1 - lift) * np.exp(1j * angle)
    delta = np.arccos(np.clip(abs(c), 0, 1))
    delta[(lift == 0) | (lift == 1)] = 0
    center = np.angle(c)
    rot = np.stack(
        [np.broadcast_to(np.eye(3), (len(data), 3, 3))]
        + [
            Rotation.from_rotvec(axis * (center + d * delta)[:, None]).as_matrix()
            for d in [-1, 1]
        ],
        axis=1,
    )
    mean = np.eye(3) + (inv.as_matrix() - np.eye(3)) * (1 - lift)[:, None, None]
    np.testing.assert_allclose(rot[:, 1:].mean(1), mean, atol=1e-9)
    position = inv.apply(-translation) * (1 - lift[:, None])
    pos = np.stack([position * 0, position, position], axis=1)
    weights = np.stack([1 - plant, 0.5 * plant, 0.5 * plant], axis=1)
    return pos, rot, weights


def unplant(src, ids, raw):
    p, r, w = joints(src, ids)
    dst = np.empty_like(raw[:, 0])
    error = 0
    determinant = 1
    for j in range(0, len(ids), 32):
        s = slice(j, j + 32)
        # Guard the inverse even on transitional frames.
        A = np.einsum("tcij,nc->tnij", r[s], w)
        b = np.einsum("tci,nc->tni", p[s], w)
        determinant = min(determinant, float(np.linalg.det(A).min()))
        assert determinant > 0.5
        x = np.linalg.solve(A, (raw[s, 0] - b)[..., None])[..., 0]
        dst[s] = x
        n = unit(np.einsum("tnij,nj->tni", A, src.attr("legs", "normal")))
        error = max(error, float(np.linalg.norm(n - raw[s, 1], axis=2).max()))
    print(
        "Foot matrices",
        determinant,
        "min determinant, normal vector residual",
        error,
        flush=True,
    )
    return dst, p, r, w


def make(folder):
    src = Cache(folder / "bake")
    ids = src.data["feet"]
    times = src.t[ids]
    raw = src.motion("legs")
    # Keep every second key around contact. Sample less often while planted.
    active = np.flatnonzero((times > 7.54) & (times < 9.75))
    keep = np.unique(np.r_[np.arange(0, len(ids), 15), active[::2]])
    data, p, q, wt = unplant(src, ids, raw)
    b, d, w = pack(data, keep, 8, normals=False)
    stats = data[::3].astype(float) - b - np.einsum("tk,kij->tij", w[::3], d)
    print("Joint pre-skin max", np.linalg.norm(stats, axis=-1).max(), flush=True)
    np.savez(folder / "joint-legs.npz", b=b, d=d, w=w, t=times, c=p, q=q, wt=wt)
    b, d, w = pack(raw, keep, 12)
    print(
        "Solo feet",
        compare(raw[::5], b + np.einsum("tk,klij->tlij", w[::5], d)),
        flush=True,
    )
    np.savez(folder / "solo-legs.npz", b=b, d=d, w=w, t=times)
    data = src.motion("blink")
    b, d, w = pack(data, slice(None), 4, anchor=-1)
    print("Eye cap", compare(data, b + np.einsum("tk,klij->tlij", w, d)))
    np.savez(folder / "blink.npz", b=b, d=d, w=w)


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    make(p.parse_args().folder)
