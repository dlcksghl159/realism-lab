"""Generate metric fill sampling patches where interpolation from a few corners breaks down."""

import json
import numpy as np
from geometry import CACHE, Mesh, unit

WIDTH = 1536
PAD = 4


def patch(name, o, a, b, n, w, h):
    return dict(
        name=name,
        o=np.array(o) / 1000.0,
        a=np.array(a) / 1000.0,
        b=np.array(b) / 1000.0,
        n=np.array(n, dtype=float),
        w=w,
        h=h,
    )


def receivers(mesh):
    # Blender world coordinates for furniture. All other origins and edges are machine-local mm.
    mr = np.load(CACHE / "transform.npy")
    forward, _back, up, right, left, down = [
        (0, 0, 1),
        (0, 0, -1),
        (0, 1, 0),
        (1, 0, 0),
        (-1, 0, 0),
        (0, -1, 0),
    ]

    def world(name, x, y, z, w, h, width, height):
        origin = (mr[:3, :3] @ [x, y, z]) + mr[:3, 3] * 1000
        return patch(name, origin, mr[:3, 0] * w, mr[:3, 1] * h, up, width, height)

    yield world("Counter", -1300, -405, 0, 2600, 934, 1528, 550)
    yield world("Shelf", -437, 585, 372, 1534, 218, 576, 82)
    yield world("Rear counter", -1300, 520.5, -58, 2600, 279, 512, 56)
    yield patch("Lower skirt", [-156, 44, -226], (312, 0, 0), (0, 0, 435), up, 168, 232)
    yield patch("Black drain", [-134, 46.5, 18], (268, 0, 0), (0, 0, 170), up, 200, 128)
    yield patch(
        "Cup warmer", [-138, 353.17, -206], (276, 0, 0), (0, 0, 316), up, 232, 266
    )
    yield patch(
        "Under hood", [-152, 231, -217], (304, 0, 0), (0, 0, 350), down, 128, 148
    )
    yield patch(
        "Group plate", [-138, 230.85, 45.5], (276, 0, 0), (0, 0, 87), down, 160, 52
    )
    yield patch(
        "Recessed face", [-32, 263, 148.90], (64, 0, 0), (0, 64, 0), forward, 192, 192
    )
    yield patch(
        "Folded upper shell",
        [-158, 235, 138],
        (316, 0, 0),
        (0, 115.47, 0),
        forward,
        448,
        164,
    )
    yield patch(
        "Folded upper shell",
        [-158, 350.47, -226],
        (316, 0, 0),
        (0, 0, 364),
        up,
        192,
        222,
    )
    yield patch(
        "Casting", [-152.5, 43.5, 13], (305, 0, 0), (0, 208.5, 0), forward, 224, 154
    )
    yield patch("Recess", [-96, 75, 17.2], (192, 0, 0), (0, 142, 0), forward, 144, 108)
    yield patch(
        "Splash screen",
        [-104.5, 54, 15.78],
        (209, 0, 0),
        (0, 172, 0),
        forward,
        160,
        136,
    )
    for s, n in ((-1, left), (1, right)):
        yield patch(
            "Folded upper shell",
            [158 * s, 235, -226],
            (0, 0, 364),
            (0, 115.47, 0),
            n,
            224,
            72,
        )
        yield patch(
            "Casting", [152.5 * s, 43.5, -223], (0, 0, 236), (0, 208.5, 0), n, 144, 128
        )
    # Recover the actual local basis of each slightly skewed glazed tile.
    vertical = mr[:3, 2]
    expected = -mr[:3, 1]
    for k, r in enumerate(mesh.info):
        if r["object"].split(".")[0] != "Tile":
            continue
        t = mesh.tri[mesh.group == k]
        v = mesh.attrs[t, :3].astype("f8")
        a, b, c = v.transpose((1, 0, 2))
        face = np.cross(b - a, c - a)
        n = unit(face[(face @ expected).argmax()])
        assert n @ expected > 0.999
        coord = v.reshape(-1, 3)
        pos = np.max(coord @ n) * n
        x = unit(np.cross(vertical, n))
        y = np.cross(n, x)
        u, v = coord @ x, coord @ y
        pos += np.min(u) * x + np.min(v) * y
        yield patch(
            r["object"],
            pos * 1000,
            x * np.ptp(u) * 1000,
            y * np.ptp(v) * 1000,
            n,
            32,
            16,
        )


def uvw(x, p):
    q = x - np.array(p["o"])
    a, b = np.array(p["a"]), np.array(p["b"])
    return np.stack((q @ a / (a @ a), q @ b / (b @ b), q @ p["n"]), axis=-1)


def atlas(mesh):
    items = sorted(receivers(mesh), key=lambda p: -p["h"])
    left = top = row = 0
    samples = []
    offset = 0
    for p in items:
        w, h = p["w"], p["h"]
        if left + w + 2 * PAD > WIDTH:
            left = 0
            top += row
            row = 0
        row = max(row, h + 2 * PAD)
        p.update(x=left + PAD, y=top + PAD, offset=offset)
        yy, xx = np.mgrid[:h, :w]
        pts = (
            p["o"]
            + (xx.ravel()[:, None] + 0.5) / w * p["a"]
            + (yy.ravel()[:, None] + 0.5) / h * p["b"]
        )
        rays = np.column_stack([pts, np.broadcast_to(p["n"], pts.shape)])
        samples.append(rays)
        left += w + 2 * PAD
        offset += w * h
    return dict(width=WIDTH, height=top + row, rects=items), np.vstack(samples)


def main():
    mesh = Mesh.load("count", skip=())
    data, samples = atlas(mesh)
    np.save(CACHE / "planes.npy", samples)
    (CACHE / "planes.json").write_bytes(
        (
            json.dumps(data, allow_nan=False, default=lambda x: x.tolist(), indent=2)
            + "\n"
        ).encode()
    )
    print(
        "Receivers",
        len(data["rects"]),
        samples.shape[0],
        "atlas",
        data["width"],
        data["height"],
    )


if __name__ == "__main__":
    main()
