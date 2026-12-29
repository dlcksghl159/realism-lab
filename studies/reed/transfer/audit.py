"""Compare independent times from the original actor with a decoded GLB.
World distances in mm. The screen check tracks the pivot at the game's initial lens.
"""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

from carry import dump
from fitting import Cache
from read_glb import GLB, apply, matrix, normalize


def lens(center):
    eye = np.array([0, 158, 1850])
    d = center - eye
    yaw = np.clip(np.degrees(np.arctan2(d[:, 0], -d[:, 2])), -36, 36)
    down = np.clip(
        np.degrees(np.arctan2(-d[:, 1], np.hypot(d[:, 0], d[:, 2]))), -13, 25
    )
    a, b = np.radians(yaw), np.radians(down)
    f = np.stack([np.sin(a) * np.cos(b), -np.sin(b), -np.cos(a) * np.cos(b)], 1)
    r = normalize(np.cross(f, [0, 1, 0]))
    u = np.cross(r, f)
    basis = np.stack([r, u, f], 1)
    scale = 540 / np.tan(np.radians(5.84) / 2)

    def project(idx, x):
        view = np.einsum("tij,tvj->tvi", basis[idx], x - eye)
        depth = view[:, :, 2]
        xy = scale * view[:, :, :2] / depth[:, :, None]
        visible = (
            (depth >= 127)
            & (depth < 17500)
            & (np.abs(xy[:, :, 0]) < 960)
            & (np.abs(xy[:, :, 1]) < 540)
        )
        return xy, visible

    return project


def points(m, p):
    return (
        apply(
            m,
            np.broadcast_to(
                np.asarray(p).reshape(-1, 3) / 1000, (len(m), np.size(p) // 3, 3)
            ),
        )
        * 1000
    )


def corner(n, tri):
    return sum(n[:, i] for i in tri.T)


def area(p, tri):
    a, b, c = tri.T
    return np.cross(p[:, b] - p[:, a], p[:, c] - p[:, a])


def dot(a, b):
    return np.einsum("...i,...i->...", a, b)


def mag(a):
    return np.sqrt(dot(a, a))


def triangles(p, n, tri):
    area2 = area(p, tri)
    return mag(area2) <= 1e-8, dot(area2, corner(n, tri)) < 0, area2


def new_counts():
    return dict(
        triangles=0,
        sourceFlat=0,
        fileFlat=0,
        sourceBack=0,
        fileBack=0,
        addedBack=0,
        turned=0,
    )


def crosscheck(ref, got, tri, counters):
    sf, sb, s = triangles(*ref, tri)
    gf, gb, g = triangles(*got, tri)
    both = ~(sf | gf)
    values = [
        sf.size,
        sf.sum(),
        gf.sum(),
        (sb & ~sf).sum(),
        (gb & ~gf).sum(),
        (gb & ~sb & both).sum(),
        ((dot(s, g) < 0) & both).sum(),
    ]
    for name, x in zip(counters, values):
        counters[name] += int(x)


class Original:
    def __init__(self, src):
        self.cache = src
        self.t = src.t
        f = src.frame
        self.root = matrix(f[:, :3] * 0.001, f[:, 3:7])
        self.world = {}
        self.packed = {}
        self.ids = {}
        self.column = (f[:, 16] * 29 + 0.5).astype(int)
        self.project = lens(points(self.root, [0, 32, 0])[:, 0])
        for part, spec in src.parts.items():
            local = np.array(spec["offset"]) * 0.001
            q = (
                f[:, 7:11]
                if part == "head"
                else f[:, 11:15]
                if part == "tail"
                else None
            )
            if q is None:
                q = np.repeat([[0, 0, 0, 1]], len(f), axis=0)
            self.world[part] = self.root @ matrix(local, q)
            if part == "blink":
                self.world[part] = self.world["head"].copy()
                self.world[part][self.column == 0, :3, :3] *= 0.001
            if part in ("left", "right", "legs", "blink"):
                self.packed[part] = src.motion(part)
                if part == "blink":
                    self.ids[part] = self.column
                else:
                    stamped = src.times("feet" if part == "legs" else "wings")
                    self.ids[part] = np.clip(
                        np.searchsorted(stamped, src.t, side="right") - 1,
                        0,
                        len(stamped) - 1,
                    )
        p = src.attr("tail", "position").astype(float)
        z = p[:, 2]
        self.tail = p, src.attr("tail", "normal").astype(float)
        self.fan = (
            np.stack([-0.018 * z * z, 0.023 * z * z, 1.39 * z], 1)
            * src.attr("tail", "uv")[:, 1, None]
        )

    def vertices(self, part, idx, edge=False):
        if part == "tail":
            p, n = self.tail
            p = p + self.fan * self.cache.frame[idx, 15, None, None]
            n = np.broadcast_to(n, p.shape)
        elif part == "blink" and edge:
            shape = (40, 30, 3)
            # Only compare the advancing edge to the actual source draw range.
            p, n = (
                self.cache.attr("blink", k)
                .reshape(shape)[:, self.column[idx]]
                .transpose(1, 0, 2)
                for k in ("position", "normal")
            )
        else:
            p, n = (
                self.packed[part][self.ids[part][idx]]
                .astype(float)
                .transpose(1, 0, 2, 3)
            )
        v, d = apply(self.world[part][idx], p * 0.001, n)
        return v * 1000, d

    def marker(self, name, idx, world=None):
        m = (self.world["head"] if world is None else world["Head"])[idx]
        return points(m, self.cache.data[name]), m[:, None, :3, 0]


def metrics(t, dist, ang, px):
    if not len(dist):
        raise ValueError("empty sample")
    d = np.concatenate(dist)
    a = np.concatenate(ang)
    pix = np.concatenate(px)
    row, col = np.unravel_index(d.argmax(), d.shape)
    return dict(
        poses=len(d),
        vertices=d.shape[1],
        rms_mm=np.sqrt(np.mean(d**2, dtype=float)),
        p95_mm=np.percentile(d, 95),
        max_mm=float(d[row, col]),
        peak_s=t[row],
        vertex=int(col),
        deg95=np.percentile(a, 95),
        degMax=float(a.max()),
        over90=int(np.sum(a > 90)),
        projected=len(pix),
        rms_px=np.sqrt(np.mean(pix**2, dtype=float)) if len(pix) else "",
        px95=np.percentile(pix, 95) if len(pix) else "",
        pxMax=float(pix.max()) if len(pix) else "",
    )


def compare(original, group, expected, actual, tri=None):
    count = new_counts()
    d = []
    ang = []
    px = []
    for i in range(0, len(group), 48):
        idx = group[i : i + 48]
        x, n = expected(idx)
        y, m = actual(idx)
        assert x.shape == y.shape and n.shape == m.shape
        if tri is not None:
            crosscheck((x, n), (y, m), tri, count)
        a, v = original.project(idx, x)
        b, _ = original.project(idx, y)
        d.append(mag(x - y).astype("f"))
        ang.append(np.degrees(np.arccos(np.clip(dot(n, m), -1, 1))).astype("f"))
        px.append(mag(a - b)[v].astype("f"))
    return metrics(original.t[group], d, ang, px), count


def edge(sample):
    return tuple(x[:, 29::30] for x in sample)


def trial(original, reader, variant, rate):
    src = original.cache
    t = src.t
    reader.pose(t, rate)
    rows = []
    checks = []

    def record(name, idx, expected, actual, tri=None):
        stats, count = compare(original, idx, expected, actual, tri)
        row = dict(rig=variant, rate=rate or "native", part=name, **stats)
        rows.append(row)
        if tri is not None:
            checks.append(dict(rig=variant, part=name, **count))
        print(
            variant,
            rate or "-",
            name,
            *(
                round(stats[k], 4)
                for k in ("rms_mm", "max_mm", "deg95", "degMax", "pxMax")
            ),
            flush=True,
        )

    all_times = np.arange(len(t))
    for name in ["bill", "eye"]:
        record(
            name,
            all_times,
            lambda idx: original.marker(name, idx),
            lambda idx: original.marker(name, idx, reader.world),
        )
    for part in ("left", "right", "legs", "tail", "blink"):
        key = src.parts[part]["name"]
        focus = part in ("left", "right")
        idx = (
            np.asarray(src.data["wings"])
            if focus
            else np.flatnonzero(original.column > 0)
            if part == "blink"
            else all_times
        )
        tri = reader.geometry(key)["tri"] if not rate else None

        def expected(ix):
            return original.vertices(part, ix)

        def actual(ix):
            return reader.vertices(key, ix)

        record(part, idx, expected, actual, tri)
        if part == "blink" and not rate:
            record(
                "edge",
                idx,
                lambda ix: original.vertices("blink", ix, True),
                lambda ix: edge(actual(ix)),
            )
        if part == "legs":
            mask = src.attr("legs", "position")[:, 1] <= 1.87
            planted = np.flatnonzero(
                (src.frame[:, 19] == 0)
                & (src.frame[:, 20] == 0)
                & (src.frame[:, 17] == 0)
            )
            bind = np.broadcast_to(
                src.attr("legs", "position")[mask], (len(planted), mask.sum(), 3)
            )
            x, n = original.vertices("legs", planted[:3])
            np.testing.assert_allclose(x[:, mask], bind[:3], atol=1e-5)

            def feet(vertex):
                return lambda ix: tuple(x[:, mask] for x in vertex(ix))

            record("planted", planted, feet(expected), feet(actual))
            contact = np.flatnonzero(
                ((t >= 7.54) & (t <= 7.67)) | ((t >= 9.59) & (t <= 9.75))
            )
            record("contact", contact, feet(expected), feet(actual))
        if focus and not rate:

            def tip(vertex):
                return lambda ix: tuple(x[:, 382:383] for x in vertex(ix))

            record(part + "Tip", idx, tip(expected), tip(actual))
    return rows, checks


def startup(original, reader, variant):
    rows = []
    src = original.cache
    # The shifted audit excludes exact endpoints. Compare file samples
    # to defaults directly, then compare a forced zero-weight pose.
    for part in ("left", "right", "legs", "tail", "blink"):
        key = src.parts[part]["name"]
        tri = reader.geometry(key)["tri"]
        first = reader.pose([0, 11.2]).vertices(key, [0, 1])
        vs = first[0][0]
        directions = first[1][0]
        reader.pose([0], defaults=True)
        for label, result in [
            ("end", first),
            ("default", reader.vertices(key, [0])),
            ("zero", reader.vertices(key, [0], True)),
        ]:
            p, n = (a[[-1]] for a in result)
            flat, back, _ = triangles(p, n, tri)
            rows.append(
                dict(
                    rig=variant,
                    part=part,
                    pose=label,
                    max_mm=mag(p - vs).max(),
                    degMax=np.degrees(
                        np.arccos(np.clip(dot(n, directions), -1, 1))
                    ).max(),
                    flat=int(flat.sum()),
                    back=int((back & ~flat).sum()),
                )
            )
    return rows


def proximity(original, reader, variant):
    src = original.cache
    reader.pose(src.t)
    check = np.array(src.data["wings"])[::24]
    # A body surface sampling proxy. No signed distance or collision claim.
    trunk = cKDTree(src.attr("body", "position").astype(float))
    inverse = np.linalg.inv(original.root[check])
    rows = []
    for part in ["left", "right"]:
        key = src.parts[part]["name"]
        reference = original.vertices(part, check)[0]
        decoded = reader.vertices(key, check)[0]

        def distance(p):
            return trunk.query(apply(inverse, p * 0.001) * 1000)[0]

        x = distance(reference)
        y = distance(decoded)
        delta = np.abs(x - y)
        for condition, mask in (("all", np.ones_like(x, dtype=bool)), ("near", x <= 2)):
            rows.append(
                dict(
                    rig=variant,
                    part=part,
                    range=condition,
                    samples=int(mask.sum()),
                    sourceMin=x[mask].min(),
                    fileMin=y[mask].min(),
                    change95=np.percentile(delta[mask], 95),
                    changeMax=delta[mask].max(),
                )
            )
    return rows


def run(folder, out, variants, rates):
    src = Cache(folder / "audit")
    assert src.data["shift"] > 0
    original = Original(src)
    out.mkdir(exist_ok=True, parents=True)
    rows = []
    faces = []
    initial = []
    close = []
    for variant in variants:
        reader = GLB(folder / (variant + ".glb"))
        for rate in rates:
            results, counts = trial(original, reader, variant, rate)
            rows.extend(results)
            faces.extend(counts)
            dump(rows, out / "transfer.csv")
            if not rate:
                initial.extend(startup(original, reader, variant))
                close.extend(proximity(original, reader, variant))
                dump(initial, out / "defaults.csv")
                dump(faces, out / "winding.csv")
                dump(close, out / "proximity.csv")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument(
        "--variants", nargs="+", choices=["joint", "solo"], default=["solo", "joint"]
    )
    parser.add_argument(
        "--rates", nargs="+", type=int, default=[0, 30, 60, 120, 240, 480, 960]
    )
    args = parser.parse_args()
    run(args.folder, args.out, args.variants, args.rates)
