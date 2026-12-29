"""Fit rigid motion and a shared additive morph basis to a small mesh cache.

Positions and normals are separate (samples, vertices, 3) arrays. Provide stable
integer groups for one rigid frame per part. A returned rotation takes a LOCAL
COLUMN into the original space. Translate positions only. Units are caller's.
Requires NumPy. See references/carrier.md for the limits and validation steps.
"""

from dataclasses import dataclass

import numpy as np


def _unit(a):
    length = np.linalg.norm(a, axis=-1, keepdims=True)
    if not np.all(np.isfinite(length) & (length > 1e-10)):
        raise ValueError("Missing or non-finite direction")
    return a / length


def _samples(positions, normals, labels, length, scale):
    p = np.asarray(positions, dtype=float)
    n = np.asarray(normals, dtype=float)
    if (
        p.ndim != 3
        or not len(p)
        or p.shape[1:] != (length, 3)
        or n.shape != p.shape
        or not np.all(np.isfinite(p))
    ):
        raise ValueError("Provide matching finite (samples, vertices, 3) arrays")
    centers = np.stack([p[:, ids].mean(axis=1) for ids in labels], axis=1)
    local = p.copy()
    for j, ids in enumerate(labels):
        local[:, ids] -= centers[:, j, None]
    return np.stack([local, _unit(n) * scale], axis=1), centers


def _align(data, ref, labels, importance):
    # Orthogonal Procrustes, constrained to proper rotations. Apply the same
    # rotation to positions and directions, with the latter scaled by the user.
    out = np.empty_like(data)
    rotations = []
    for ids in labels:
        x = data[:, :, ids].reshape(len(data), -1, 3)
        y = ref[:, :, ids].reshape(len(ref), -1, 3)
        cov = x.transpose(0, 2, 1) @ (y * np.tile(importance[ids], 2)[None, :, None])
        u, s, v = np.linalg.svd(cov)
        if np.any(s[:, 1] <= np.maximum(s[:, 0] * 1e-10, 1e-16)):
            raise ValueError("Group rotation is ambiguous. Try a wider group.")
        u[:, :, 2] *= np.sign(np.linalg.det(u @ v))[:, None]
        q = u @ v
        rotations.append(q)
        out[:, :, ids] = (x @ q).reshape(len(data), 2, len(ids), 3)
    return out, np.stack(rotations, axis=1)


def _basis(x, budget):
    # Arrange the smaller eigenproblem along time when the mesh is wide.
    if len(x) <= x.shape[1]:
        values, left = np.linalg.eigh(x @ x.T)
        keep = np.flatnonzero(values > max(1e-18, values[-1] * 1e-12))[::-1][:budget]
        axes = (left[:, keep].T @ x) / np.sqrt(values[keep, None])
    else:
        _, s, right = np.linalg.svd(x, full_matrices=False)
        keep = np.flatnonzero(s > max(1e-9, s[0] * 1e-6))[:budget]
        axes = right[keep]
    # Consistent signs for projection and range packing. Equal singular
    # values can still yield different bases on different machines.
    if len(axes):
        pivot = np.argmax(np.abs(axes), axis=1)
        axes *= np.sign(axes[np.arange(len(axes)), pivot])[:, None]
    return axes


@dataclass
class _Pass:
    priority: np.ndarray
    mean: np.ndarray
    metric: np.ndarray
    axes: np.ndarray

    def project(self, x):
        flat = x.reshape(len(x), -1)
        return ((flat - self.mean) * self.metric) @ self.axes.T

    def reconstruct(self, scores):
        a = self.mean + (scores @ self.axes) / self.metric
        return a.reshape(len(scores), 2, -1, 3)


@dataclass
class Model:
    """A learned sequence of projections, reusable at new times."""

    groups: np.ndarray
    pivot: np.ndarray
    normal_scale: float
    passes: tuple

    @property
    def labels(self):
        return tuple(
            np.flatnonzero(self.groups == g) for g in range(int(self.groups.max()) + 1)
        )

    def project(self, positions, normals):
        """Return scores, group centers, group rotations, without refitting."""
        labels = self.labels
        data, centers = _samples(
            positions, normals, labels, len(self.groups), self.normal_scale
        )
        ref = self.pivot
        for stage in self.passes:
            local, rotations = _align(data, ref, labels, stage.priority)
            scores = stage.project(local)
            ref = stage.reconstruct(scores)
        return scores, centers, rotations

    def recover(self, scores, centers, rotations):
        """Project reconstructed positions and normals back to the source."""
        a = self.passes[-1].reconstruct(np.asarray(scores, dtype=float))
        for j, ids in enumerate(self.labels):
            back = np.asarray(rotations)[:, j].transpose(0, 2, 1)
            a[:, 0, ids] = a[:, 0, ids] @ back + centers[:, j, None]
            a[:, 1, ids] = a[:, 1, ids] @ back
        return a[:, 0], _unit(a[:, 1])

    def pack(self, scores, anchor=0):
        """Make each weight range [0,1] over these samples, in float32.

        Return base (2,V,3), deltas (K,2,V,3) and weights (T,K). Index 0 is
        position and 1 is normal. Normalize normals AFTER the weighted sum.
        """
        stage = self.passes[-1]
        values = np.asarray(scores, dtype=float)
        if (
            values.ndim != 2
            or values.shape[1] != len(stage.axes)
            or not np.all(np.isfinite(values))
        ):
            raise ValueError("Inconsistent scores")
        if not isinstance(anchor, (int, np.integer)) or not 0 <= anchor < len(values):
            raise ValueError("Unknown anchor")
        lo, hi = values.min(axis=0), values.max(axis=0)
        flip = values[anchor] > (lo + hi) / 2
        origin = np.where(flip, hi, lo)
        size = np.where(flip, lo - hi, hi - lo)
        if np.any(size == 0):
            raise ValueError("Include varied samples or reduce the budget")
        base = stage.reconstruct(origin[None])[0]
        deltas = ((size[:, None] * stage.axes) / stage.metric).reshape(
            len(size), *base.shape
        )
        # Scale each vertex's entire direction series by the same positive
        # factor. The base has unit length and the final directions survive.
        length = np.linalg.norm(base[1], axis=-1, keepdims=True)
        base[1] = _unit(base[1])
        deltas[:, 1] /= length
        packed = (base, deltas, (values - origin) / size)
        if any(np.any(np.abs(x) > np.finfo("f").max) for x in packed):
            raise ValueError("Packed data exceeds float32")
        return tuple(x.astype("f") for x in packed)


def learn(
    positions,
    normals,
    budget=4,
    groups=None,
    anchor=0,
    normal_scale=1.0,
    passes=1,
    focus=None,
):
    """Fit a basis on training rows. Optional focus is a positive distance.

    Later passes align to the last reconstruction. With focus, extra passes
    can favor rows and vertices with a large peak position residual, at the
    possible expense of RMS and normal accuracy. Keep a separate test set.
    """
    if not all(isinstance(n, (int, np.integer)) and n >= 1 for n in (budget, passes)):
        raise ValueError("Use positive integer budget and pass count")
    if (
        not np.isfinite(normal_scale)
        or normal_scale <= 0
        or (focus is not None and (not np.isfinite(focus) or focus <= 0))
    ):
        raise ValueError("Use positive finite scales")
    x = np.asarray(positions)
    if x.ndim != 3 or x.shape[0] < 2 or x.shape[1] < 3:
        raise ValueError("Use at least two samples and three vertices")
    if not isinstance(anchor, (int, np.integer)) or not 0 <= anchor < len(x):
        raise ValueError("Unknown anchor")
    raw = np.zeros(x.shape[1], dtype=int) if groups is None else np.asarray(groups)
    if raw.shape != (x.shape[1],) or raw.dtype.kind not in "ui":
        raise ValueError("Provide one integer label per vertex")
    _, gids = np.unique(raw, return_inverse=True)
    model = Model(gids, None, float(normal_scale), ())
    labels = model.labels
    data, _ = _samples(positions, normals, labels, len(gids), normal_scale)
    ref = model.pivot = data[anchor : anchor + 1].copy()
    priority = np.ones(len(gids))
    time = np.ones(len(data))
    for i in range(passes):
        local, _ = _align(data, ref, labels, priority)
        rows = local.reshape(len(local), -1)
        mean = np.average(rows, axis=0, weights=time)
        metric = np.sqrt(np.tile(np.repeat(priority, 3), 2))
        axes = _basis((rows - mean) * metric * np.sqrt(time[:, None]), budget)
        stage = _Pass(priority.copy(), mean, metric, axes)
        model.passes += (stage,)
        ref = stage.reconstruct(stage.project(rows))
        if focus and 0 < i < passes - 1:
            residual = np.linalg.norm(local[:, 0] - ref[:, 0], axis=-1)
            for w, axis in [(time, 1), (priority, 0)]:
                w *= np.sqrt(np.clip(residual.max(axis=axis) / focus, 0.5, 1.75))
                w /= w.mean()
    return model
