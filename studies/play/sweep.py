"""Estimate per-option losses from simultaneous simplification at 15 levels."""

import json, gzip
import numpy as np
from camera_test import render_cache
from geometry import CACHE, read


def score(ref, views, owner):
    n = len(owner) - 1
    out = np.zeros((n, 2), dtype="f8")
    for k, (ia, za, na) in ref.items():
        ib, zb, nb = views[k]
        changed = ia != ib
        crossing = owner[ia] != owner[ib]
        fit = (~changed) & (ia >= 0)
        a = ia[fit]
        mm = np.abs(za[fit].astype("f8") - zb[fit]) * 1000
        angle = np.degrees(
            np.arctan2(
                np.linalg.norm(np.cross(na[fit], nb[fit]), axis=1),
                (na[fit] * nb[fit]).sum(1),
            )
        )
        angle[
            (np.linalg.norm(na[fit], axis=1) < 0.5)
            | (np.linalg.norm(nb[fit], axis=1) < 0.5)
        ] = 180

        def bin(idx, weight=None):
            # Shift the background index -1 to zero, then discard that bin.
            return np.bincount(idx + 1, weights=weight, minlength=n + 1)[1:]

        cost = bin(ia[changed]) + 0.5 * bin(ib[changed]) + bin(a[mm > 0.5])
        extra = bin(ia[crossing]) + bin(ib[crossing])
        residual = bin(
            a, 0.15 * np.minimum(mm / 0.5, 1) + 0.35 * np.minimum(angle / 6, 1)
        )
        out[:, 0] += cost
        out[:, 1] += cost + extra + residual
    return out


def main():
    tiers = read("tiers.json")
    src, owner, names = render_cache("source")
    costs = []
    for k, r in tiers.items():
        current, assigned, objects = render_cache(k)
        assert objects == names and np.array_equal(assigned, owner)
        loss = score(src, current, owner)
        assert np.isfinite(loss).all() and (loss >= 0.0).all()
        costs.append(loss.tolist())
        print(k, r["total"], loss.sum(axis=0).round(1), flush=True)
    assert np.max(costs[-1]) < 1.0e-5
    body = json.dumps(
        dict(tiers=tiers, costs=costs), separators=(",", ":"), allow_nan=False
    ).encode("utf8")
    (CACHE / "rays" / "options.json.gz").write_bytes(gzip.compress(body, mtime=0))


if __name__ == "__main__":
    main()
