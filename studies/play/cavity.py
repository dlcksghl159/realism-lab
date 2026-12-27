"""Local visibility on the original geometry for a rough reflection-occlusion cue."""

import numpy as np
from geometry import Mesh, CACHE, streams, unit


def disk(n):
    # Equal-area disk, then lift for a cosine-weighted hemisphere.
    k = np.arange(n)
    r = np.sqrt((k + 0.5) / n)
    phi = k * np.pi * (3 - 5**0.5)
    return np.array([np.cos(phi) * r, np.sin(phi) * r, np.sqrt(1.0 - r * r)], dtype="f")


def main():
    collider = Mesh.load(
        "source", skip=("lens", "needle", "switch", "bubbles")
    ).collider()
    pts = np.vstack([v[np.unique(i)] for h, v, i in streams("count")])
    step = 4608
    n = 96
    a, b, c = disk(n)
    local = np.stack([a, b, c], axis=1).astype(float)
    centered = local - local.mean(0)
    decoder = np.linalg.pinv(centered).T
    assert np.allclose(centered.T @ decoder, np.eye(3))
    store = []
    slopes = []
    for offset in range(0, len(pts), step):
        chunk = pts[offset : offset + step]
        normal = unit(chunk[:, 3:6])
        up = np.zeros_like(normal)
        up[:, 0] = 1.0
        up[np.abs(normal[:, 0]) > 0.73] = [0, 1, 0]
        x = unit(np.cross(up, normal))
        y = np.cross(normal, x)
        dirs = (
            x[:, None, :] * a[:, None]
            + y[:, None, :] * b[:, None]
            + normal[:, None, :] * c[:, None]
        )
        origin = np.repeat(chunk[:, :3] + normal * 0.000052, n, axis=0)
        reach = collider.cast(origin, dirs.reshape(-1, 3), "distance").reshape(-1, n)
        t = np.minimum(0.035, reach) / 0.035
        samples = t * t * (3 - 2 * t)
        visibility = samples.mean(axis=1)
        weights = samples @ decoder
        gradient = weights[:, 0:1] * x + weights[:, 1:2] * y + weights[:, 2:3] * normal
        slopes.append(gradient)
        store.append(visibility)
        if offset % (step * 15) == 0:
            print("VISIBILITY", offset, flush=True)
    out = np.concatenate(store)
    assert len(out) == 437590 and np.all((out >= 0) & (out <= 1.0001))
    model = np.vstack(slopes)
    print(
        "SLOPE",
        np.quantile(np.linalg.norm(model, axis=1), [0, 0.25, 0.75, 0.95, 0.99, 1]),
    )
    assert abs(model).max() < 2.25
    np.save(CACHE / "slopes.npy", model.astype("f"))
    np.save(CACHE / "cavity.npy", out)
    print(np.quantile(out, [0.05, 0.25, 0.5, 0.75, 0.95]))


if __name__ == "__main__":
    main()
