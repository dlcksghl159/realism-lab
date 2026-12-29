"""Place one rigid mesh on another by translation along an axis. Requires NumPy."""

import argparse
import json
import math
from pathlib import Path


def _tree(points, np):
    # Group triangles near one another in the contact plane. Keep original ids.
    lo = points.min(axis=1)
    hi = points.max(axis=1)
    xy = (lo[:, :2] + hi[:, :2]) / 2
    span = np.ptp(xy, axis=0)
    u, v = (
        ((xy - xy.min(axis=0)) / np.where(span == 0, 1, span) * 32767)
        .astype(np.uint32)
        .T
    )
    code = np.zeros(len(lo), dtype=np.uint32)
    for i in range(15):
        code |= ((u >> i) & 1) << (i * 2)
        code |= ((v >> i) & 1) << (i * 2 + 1)
    order = np.argsort(code, kind="stable")
    a, b = lo[order], hi[order]
    tree = [(a, b)]
    while len(a) > 1:
        ix = np.arange(0, len(a), 2)
        a, b = np.minimum.reduceat(a, ix, 0), np.maximum.reduceat(b, ix, 0)
        tree.append((a, b))
    return tree, order


def _pairs(s, t, slack, threshold, np):
    # Filter projected boxes and any height interval already dominated by a witness.
    (a, i), (b, j) = _tree(s, np), _tree(t, np)
    stack = [(len(a) - 1, len(b) - 1, np.array([0]), np.array([0]))]
    tested = 0
    while stack:
        la, lb, x, y = stack.pop()
        al, ah = a[la]
        bl, bh = b[lb]
        ok = ah[x, 2] - bl[y, 2] >= threshold()
        for dim in (0, 1):
            ok &= (ah[x, dim] + slack >= bl[y, dim]) & (
                bh[y, dim] + slack >= al[x, dim]
            )
        if not np.any(ok):
            continue
        x, y = x[ok], y[ok]
        if la == lb == 0:
            tested += len(x)
            if tested > 25_000_000:
                raise ValueError(
                    "Excessive candidate pairs. Isolate a smaller support region."
                )
            yield i[x], j[y]
            continue
        if la >= lb:
            la -= 1
            extra = 2 * x + 1 < len(a[la][0])
            x, y = np.r_[2 * x, 2 * x[extra] + 1], np.r_[y, y[extra]]
        else:
            lb -= 1
            extra = 2 * y + 1 < len(b[lb][0])
            x, y = np.r_[x, x[extra]], np.r_[2 * y, 2 * y[extra] + 1]
        for start in range(0, len(x), 16384):
            stack.append((la, lb, x[start : start + 16384], y[start : start + 16384]))


def _cross(p, q):
    return p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0]


def _contact(a, b, eps, np):
    # The gap is affine on each nondegenerate overlap polygon. Its maximum
    # occurs at a projected vertex, or at the crossing of two projected edges.
    winner = None
    best = -math.inf

    def keep(x, y, ok):
        nonlocal best, winner
        gap = np.where(ok, x[:, 2] - y[:, 2], -np.inf)
        k = gap.argmax()
        if gap[k] > best:
            winner = (float(gap[k]), k, x[k].copy(), y[k].copy())
            best = gap[k]

    def ratio(p, q):
        return np.divide(p, q, out=np.zeros_like(p), where=q != 0)

    for s, t in [(a, b), (b, a)]:
        p, q, r = t[:, 0], t[:, 1], t[:, 2]
        u, v = q - p, r - p
        area = _cross(u, v)
        for j in range(3):
            x = s[:, j]
            f, g = ratio(_cross(x - p, v), area), ratio(_cross(u, x - p), area)
            ok = (area != 0) & (f >= 0) & (g >= 0) & (f + g <= 1)
            y = p + u * f[:, None] + v * g[:, None]
            keep(x, y, ok) if s is a else keep(y, x, ok)
            # Projected lines or points can still supply the highest contact.
            if np.any(area == 0):
                for m, n in [(p, q), (q, r), (r, p)]:
                    h = n - m
                    z = np.clip(
                        ratio(
                            ((x - m)[:, :2] * h[:, :2]).sum(1), (h[:, :2] ** 2).sum(1)
                        ),
                        0,
                        1,
                    )
                    y = m + z[:, None] * h
                    ok = (area == 0) & (
                        np.max(np.abs(x[:, :2] - y[:, :2]), axis=1) <= eps
                    )
                    keep(x, y, ok) if s is a else keep(y, x, ok)

    for m in range(3):
        p = a[:, m]
        u = a[:, (m + 1) % 3] - p
        for n in range(3):
            q = b[:, n]
            v = b[:, (n + 1) % 3] - q
            det = _cross(u, v)
            f = ratio(_cross(q - p, v), det)
            g = ratio(_cross(q - p, u), det)
            ok = (det != 0) & (f >= 0) & (f <= 1) & (g >= 0) & (g <= 1)
            keep(p + u * f[:, None], q + v * g[:, None], ok)
    return winner


def seat(support, prop, up=(0, 1, 0), clearance=0):
    """Each input is N×3×3 in one frame. Return first contact from above or None."""
    import numpy as np

    a, b = (np.asarray(data, dtype=float) for data in (support, prop))
    if any(
        x.ndim != 3 or x.shape[1:] != (3, 3) or not x.size or not np.isfinite(x).all()
        for x in (a, b)
    ):
        raise ValueError("Expected two finite, nonempty triangle arrays")
    if not math.isfinite(clearance) or clearance < 0:
        raise ValueError("Use a finite nonnegative axial clearance")
    axis = np.asarray(up, dtype=float)
    if (
        axis.shape != (3,)
        or not np.isfinite(axis).all()
        or not 1e-12 < np.linalg.norm(axis) < 1e12
    ):
        raise ValueError("Use a finite nonzero up direction")
    z = axis / np.linalg.norm(axis)
    x = np.cross(np.eye(3)[abs(z).argmin()], z)
    x /= np.linalg.norm(x)
    basis = np.stack((x, np.cross(z, x), z))
    origin = a[0, 0]
    a, b = (a - origin) @ basis.T, (b - origin) @ basis.T
    scale = max(abs(a).max(), abs(b).max())
    if not 1e-15 < scale < 1e15:
        raise ValueError("Choose a reasonable common unit and nonzero extent")
    tolerance = scale * 2e-14
    best = -math.inf
    witness = None
    for i, j in _pairs(a, b, tolerance, lambda: best, np):
        hit = _contact(a[i], b[j], tolerance, np)
        if hit is not None and hit[0] > best:
            best, k, p, q = hit
            delta = best + clearance
            witness = dict(
                distance=delta,
                translation=(delta * z).tolist(),
                clearance=clearance,
                surface=(p @ basis + origin).tolist(),
                prop=(q @ basis + origin).tolist(),
                support_triangle=int(i[k]),
                prop_triangle=int(j[k]),
            )
    return witness


def place(parts, lower, upper, up, clearance):
    import numpy as np

    missing = (set(lower) | set(upper)).difference(
        n for part in parts for n in part.ancestors
    )
    if missing:
        raise ValueError(f"No mesh descendants for node(s) {sorted(missing)}")
    groups = [[], []]
    for part in parts:
        active = [
            bool(set(nodes).intersection(part.ancestors)) for nodes in (lower, upper)
        ]
        if all(active):
            raise ValueError("Prop and support must have disjoint mesh descendants")
        for selected, group in zip(active, groups):
            if selected:
                group.append(part.points.reshape(-1, 3, 3))
    if any(not group for group in groups):
        raise ValueError("Each selection must contain triangles")
    return seat(*(np.concatenate(group) for group in groups), up, clearance)


if __name__ == "__main__":
    from mesh_read import load

    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("model", type=Path)
    p.add_argument(
        "--support", required=True, nargs="+", type=int, help="glTF node indices"
    )
    p.add_argument(
        "--prop", required=True, nargs="+", type=int, help="glTF node indices"
    )
    p.add_argument("--up", nargs=3, type=float, default=(0, 1, 0))
    p.add_argument("--clearance", type=float, default=0)
    args = p.parse_args()
    try:
        _, parts = load(args.model, triangles=True)
        result = place(parts, args.support, args.prop, args.up, args.clearance)
        print(json.dumps({"contact": result}, indent=2, allow_nan=False))
    except (
        ValueError,
        OSError,
        ImportError,
        TypeError,
        KeyError,
        IndexError,
        OverflowError,
        AttributeError,
    ) as e:
        p.error(str(e))
