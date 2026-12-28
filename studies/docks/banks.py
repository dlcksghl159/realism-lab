"""Place mossy rocks, low offshore islands and conifer cards in the basin."""

from collections import defaultdict
import json
import math
import cv2
import numpy as np

from kit import ROOT, ART, CACHE, Studio, Y, T, faces, scurve, style, norm, rot
from glb import export
from basin import SUN, webp, trace_sun, STEP_X, STEP_Z, ALTITUDE, AZIMUTH
from ridge import terrain, rings, xyz
from needles import W, H, SCALE

SOURCE = ROOT / ".local/assets/rock_moss_set_01"
EYE = np.array([0.0, 0.0, -4.0])
ISLANDS = [
    # Centre, half axes, heading, relief, planting density.
    (-49.0, -72.0, 34.0, 13.0, -0.59, 5.26, 0.24),
    (43.0, -56.0, 21.0, 12.0, 0.36, 7.59, 0.39),
    (18.0, -104.0, 33.0, 9.8, -0.25, 3.46, 0.30),
    (66.0, 14.0, 29.0, 12.0, 1.17, 5.98, 0.43),
    (-52.0, 11.0, 18.0, 8.0, -0.77, 4.42, 0.28),
    (-21.0, 75.0, 28.0, 15.0, 0.39, 7.74, 0.31),
    (36.0, 65.0, 15.0, 8.4, 0.04, 3.42, 0.39),
]


# Station coordinates run along the slip with +Z toward the harbour.
SHED = np.array([-49.0, 0.0, -72.0])
ALIGN = rot(y=0.586)


def station(point):
    return (point - SHED) @ ALIGN


def blocks():
    doc = json.loads((SOURCE / "model.gltf").read_text())
    data = (SOURCE / "rock_moss_set_01.bin").read_bytes()

    def floats(index, n):
        a = doc["accessors"][index]
        v = doc["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5126 and v["byteLength"] == a["count"] * n * 4
        return np.frombuffer(
            data, "<f4", a["count"] * n, v.get("byteOffset", 0)
        ).reshape(-1, n)

    stage = Studio("Stones")
    for i, mesh in enumerate(doc["meshes"]):
        attr = mesh["primitives"][0]["attributes"]
        face = np.fromfile(CACHE / f"stone/{i}.u32", "<u4")
        ids, tri = np.unique(face, return_inverse=True)
        p = floats(attr["POSITION"], 3)[ids]
        n = floats(attr["NORMAL"], 3)[ids]
        uv = floats(attr["TEXCOORD_0"], 2)[ids]
        with stage.frame(part=f"Rock{i}"):
            stage.surface(p, n, tri.reshape(-1, 3), style("ffffff"), uv)
    export(stage)

    def image(kind):
        path = SOURCE / "textures" / ("rock_moss_set_01_" + kind + "_2k.jpg")
        rgb = cv2.imread(str(path))[:, :, ::-1].astype("f") / 255.0
        return cv2.resize(rgb, (1024, 1024), interpolation=cv2.INTER_AREA)

    webp(ART / "moss.webp", image("diff"), 90)
    webp(ART / "fissures.webp", image("nor_gl"), 93)


def headland(index, args, rng):
    x, z, w, d, angle, high, density = args
    g, h = np.meshgrid(np.linspace(-1.36, 1.36, 56), np.linspace(-1.36, 1.36, 31))
    u = g * w
    v = h * d
    noise = np.zeros_like(u)
    for freq, bias in [
        (0.32, 0.54),
        (0.47, 0.3),
        (0.88, 0.22),
        (1.8, 0.19),
        (3.12, 0.076),
    ]:
        q = rng.random() * T
        noise += (
            bias
            * np.sin(freq * (u * np.cos(q) + v * np.sin(q)) + rng.random() * T)
            * np.cos(freq * v + q)
        )
    r = np.hypot(
        g * (1.0 + 0.12 * np.sin(h * 5.0 + index)),
        h * (1.0 + 0.26 * np.sin(g * 4.0 - index)),
    )
    r += 0.087 * noise
    height = (high + 2.3) * (1.0 - scurve((r - 0.087) * 0.79)) - 2.62
    height += noise * (0.46 + 0.34 * scurve(1.0 - r)) * high * 0.35
    height = np.minimum(height, high)
    height = np.maximum(-4.0, height)
    height[[0, -1], :] = -4.0
    height[:, [0, -1]] = -4.0
    if index == 0:
        # Terrace for the rescue shed.
        k = scurve((np.maximum(np.abs(g) * 2.19, np.abs(h) * 1.53) - 0.63) / 0.31)
        height = k * height + (1.0 - k) * 1.514
    surface = np.stack([u, height, v], axis=-1) @ rot(y=angle).T + np.array([x, 0, z])
    if index == 0:
        # Grade the work apron and cut a channel between the two piles.
        yard = station(surface)
        edge = np.abs(yard[:, :, 0])
        along = yard[:, :, 2]
        margin = scurve((along + 6.0) / 5.0) * (1.0 - scurve((edge - 8.6) / 4.6))
        low = 0.22 - 3.6 * scurve((along - 8.0) / 10.0)
        height = surface[:, :, 1]
        height += margin * (np.minimum(height, low) - height)
        dredge = scurve((along - 1.0) / 4.0) * (1.0 - scurve((edge - 3.6) / 2.64))
        height += dredge * (np.minimum(height, -3.7) - height)
    return surface


def scatter(surface, rng, n):
    f = faces(*surface.shape[:2])
    face = rng.integers(len(f), size=n)
    tri = surface.reshape(-1, 3)[f[face]]
    bary = rng.exponential(1.0, (n, 3))
    bary /= bary.sum(1, keepdims=True)
    q = np.sum(tri * bary[:, :, None], axis=1)
    a, b, c = tri.transpose(1, 0, 2)
    slope = np.abs(norm(np.cross(b - a, c - a))[:, 1])
    return q, slope


def rocks(meshes, rng):
    poses = defaultdict(list)
    for i, surface in enumerate(meshes):
        pts, _ = scatter(surface, rng, 1550)
        use = pts[(pts[:, 1] > -2.33) & (pts[:, 1] < 0.19)]
        saved = []
        for p in use:
            if i == 0:
                shaft = station(p)
                if shaft[2] > -1.0 and abs(shaft[0]) < 10.0:
                    continue
            if len(saved) == 22:
                break
            size = rng.uniform(0.46, 2.76)
            if any(np.linalg.norm(p - q) < size * 0.78 + 0.77 * s for q, s in saved):
                continue
            saved.append((p, size))
            a = rng.uniform(-0.273, 0.273, 3)
            a[1] = rng.random() * T
            k = size * rng.uniform(0.78, 1.31, 3)
            slot = int(rng.integers(6))
            p[1] -= 0.164 * size
            poses["Rock" + str(slot)].append(np.around(np.r_[p, a, k], 5).tolist())
    print(sum(map(len, poses.values())), "boulders")
    (ART / "boulders.json").write_bytes(
        (json.dumps(poses, separators=(",", ":")) + "\n").encode()
    )


def forests(field, meshes, rng):
    shore = Studio("Islands")
    trees = []
    for index, surface in enumerate(meshes):
        x, z, w, d, a, h, population = ISLANDS[index]
        points, cosine = scatter(surface, rng, int(population * w * d * 5.06))
        stems = []
        for at, up in zip(points, cosine):
            if at[1] < 0.02 or up < 0.745:
                continue
            if index == 0 and station(at)[2] > -3.2 and abs(station(at)[0]) < 11.7:
                continue
            size = rng.uniform(4.0, 14.7) * (0.68 + 0.38 * up)
            if any(np.linalg.norm(t - at) < 0.085 * size + 0.088 * s for t, s in stems):
                continue
            stems.append((at, size))
        # Bake a low frequency contact under the needles and a shadow down-sun.
        shadow = np.zeros_like(surface[:, :, 1])
        if index == 0:
            q = station(surface)
            shadow = (
                1.78
                * (1.0 - scurve((abs(q[:, :, 0]) - 5.0) / 5.0))
                * scurve((q[:, :, 2] + 5.0) / 6.0)
            )
        for at, size in stems:
            delta = surface - at
            across = delta[:, :, 2] * SUN[0] - delta[:, :, 0] * SUN[2]
            along = -np.sum(delta * SUN, axis=-1)
            base = np.maximum(0.51, size * 0.181)
            local = np.exp(-np.sum(delta * delta, axis=-1) / (base**2))
            sweep = (1.0 - scurve(along / (size * 2.52))) * scurve((along + 2.0) / 5.0)
            shade = np.exp(-(across**2) / (base * base * 0.75)) * sweep
            shadow += 0.73 * local + 0.64 * shade
            trees.append((at - Y * 0.178, size, 0.94))
        luma = 0.21 + 0.79 * np.exp(-shadow)
        shore.grid(surface, style("e7edf6"), flip=True, shade=np.sqrt(luma))
    print(len(trees), "island trees")
    export(shore)
    # On the main slopes sample the exported triangles, not the source elevation.
    # The two surfaces differ, and a floating trunk can be visible across the bay.
    p = xyz(rings(field, "crest"))
    p = np.concatenate([p, p[:, :1]], axis=1)
    pts, slope = scatter(p[:47], rng, 17100)
    h = (field - 367.059) * 0.45 - 1.10
    drop = STEP_X * math.tan(ALTITUDE) / abs(math.sin(AZIMUTH))
    blocked = trace_sun(h, drop, STEP_X * abs(SUN[2] / SUN[0]) / STEP_Z)
    for at, up in zip(pts, slope):
        height = at[1]
        if not 0.04 < height < 409 or up < 0.574:
            continue
        x, y, z = at
        size = rng.uniform(8.0, 26.0) * (0.89 - 0.18 * height / 411)
        band = math.cos(x * 0.076 + z * 0.019) * math.sin(z * 0.128) + math.sin(
            x * 0.024
        )
        if band < -0.73 and rng.random() < 0.67:
            continue
        shade = blocked[round(1575 + z / STEP_Z), round(1881 + x / STEP_X)]
        trees.append((at - Y * 0.566, size, 0.693 if shade > 4.0 else 0.912))
    return trees


def leaves():
    from needles import grow, render, tile, illuminate, X, Y, Z
    from canopy import PARAMS
    from PIL import Image

    atlas = np.zeros((3 * H, 6 * W, 4), "u1")
    for col, model in enumerate(PARAMS):
        cloud = grow(10871 + col, *model)
        hits, _ = render(cloud, X, Y, Z, SCALE * 2, W * 2, H * 2, -1.0, 1.0)
        for row in range(3):
            rgba = tile(hits, illuminate(cloud, row))
            atlas[row * H : (row + 1) * H, col * W : (col + 1) * W] = rgba
    Image.fromarray(atlas).save(ART / "fir.png", compress_level=9)


def plants(trees, rng):
    stage = Studio("Grove")
    coords = np.array([[-0.5, 1], [0.5, 1], [-0.5, 0], [0.5, 0]])
    for p, h, strength in trees:
        n = norm((EYE - p) * [1.0, 0.0, 1.0])
        panel = np.cross(Y, n)
        light = round(
            math.acos(np.clip(SUN @ n / math.sqrt(1.0 - SUN[1] ** 2), -1.0, 1.0))
            * 2
            / math.pi
        )
        side = 1 if SUN @ panel > 0.0 else -1
        shade = (
            np.array(
                [
                    rng.uniform(0.70, 1.0),
                    rng.uniform(0.84, 1.0),
                    rng.uniform(0.68, 0.96),
                ]
            )
            * strength
        )
        kind = int(rng.integers(6))
        span = h * rng.uniform(0.79, 1.23)
        follow = rng.uniform(0.2, 1.0)
        points = (
            p
            + panel * coords[:, :1] * span * W / SCALE
            + Y * ((coords[:, 1:] - 0.5) * H / SCALE + 0.5) * h
        )
        uv = np.column_stack(
            [
                (coords[:, 0] * side * 0.973 + 0.5 + kind) / 6.0,
                (light + 0.5 - (coords[:, 1] - 0.5) * 0.986) / 3.0,
            ]
        )
        stage.surface(points, n, np.asarray([[2, 3, 0], [3, 1, 0]]), style(shade), uv)
        source = stage.groups[stage.part][-1][0]
        source[:, 11] = coords[:, 1]
        source[:, 12] = follow
    print(len(trees), "trees", len(stage.groups[stage.part]), "cards")
    export(stage)


def build():
    rng = np.random.default_rng(561906)
    blocks()
    leaves()
    meshes = [headland(i, v, rng) for i, v in enumerate(ISLANDS)]
    rocks(meshes, rng)
    trees = forests(terrain(), meshes, rng)
    plants(trees, rng)


if __name__ == "__main__":
    build()
