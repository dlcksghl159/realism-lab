"""Lathed cups, crema and an original poured-heart pattern for the counter."""

from math import cos, sin, tau, pi
import random
import bpy
import numpy as np
from core import obj, matte, principled
from hardware import lathe, wire, mesh, UP, metric, coating
from finish import ring


def milk():
    """Build a scalar milk concentration for nested pours and the last drag through the center."""
    n = 768
    axis = np.linspace(-1, 1, n, endpoint=False) + 1 / n
    x, y = np.meshgrid(axis, axis)
    # Rotate to put the heart's point near the viewer.
    x, y = 0.926 * x - 0.378 * y, 0.378 * x + 0.926 * y
    r0 = np.hypot(x, y)
    a = np.arctan2(y, x)
    flow = (
        0.038 * np.sin(4 * a + r0 * 3)
        + 0.018 * np.cos(3 * a + r0 * 12)
        + 0.005 * np.sin(14 * a + 6 * r0)
    )
    r = r0 + flow * np.minimum(r0, 0.7)
    x += 0.007 * np.sin(21 * y + 7 * x) + 0.012 * np.cos(9 * x + 5 * y)
    y += 0.009 * np.sin(12 * x + 8 * y) + 0.004 * np.cos(26 * x - 9 * y)
    x, y = 0.999 * x - 0.04 * y, 0.04 * x + 0.999 * y

    def soft(edge, width=0.012):
        return 0.5 - 0.5 * np.tanh(edge / width)

    rng = np.random.default_rng(181)
    tint = (
        0.48
        + 0.084 * np.cos(4 * a + 21 * r)
        + 0.051 * np.sin(7 * a + 41 * r)
        + 0.048 * np.sin(2 * a + 112 * r)
    )
    tint -= 0.28 * soft(0.914 - r0, 0.029)
    tint += 0.06 * np.sin(r * 149 + flow * 4)
    tint = 0.46 * tint + 0.028
    x *= 1.041
    y *= 1.236
    # A little shear in the last pour prevents a perfectly radial stamp.
    x += 0.021 * np.sin(12 * y + 7 * x) + 0.012 * np.cos(18 * x + 2 * y)
    y += 0.026 * np.sin(12 * x - 3 * y) * np.cos(3 * y + 1.1 * x)
    # Each pour pushes the previous lobe downward and outward.
    for i in range(7):
        z = 0.092 * i - 0.263
        width = 0.72 - i * 0.058
        h = 0.487 - 0.041 * i
        u = x / width
        warp = 0.668 * np.exp(-np.abs(x) / 0.172) * (1.0 - 0.081 * i)
        yy = (y - z - 0.041 * x) / h + warp
        edge = np.hypot(u, yy) - 1.0
        heart = soft(edge)
        tint = (
            tint * (1 - heart)
            + (0.842 + 0.039 * np.sin(12 * r + 2 * a) + 0.032 * np.sin(16 * x + 5 * y)) * heart
        )
        if i < 6:
            inner = soft(edge + 0.15 + 0.032 * np.sin(a * 4 + 3 * i))
            tint = tint * (1 - inner) + (0.33 + 0.12 * np.sin(19 * r - 4 * a)) * inner
    # Smaller top heart with a longer tip.
    dx = (x - 0.025) / 0.237
    dy = (y - 0.596) / 0.201
    lobes = np.hypot(dx, dy + (0.68 * np.exp(-np.abs(dx) * 2.77)))
    tip = soft(lobes - 1.0)
    tint = tint * (1.0 - tip) + 0.92 * tip
    trail = (
        soft(np.abs(x - 0.022 * (y + 0.72)) - 0.022 * (y + 0.974), 0.004)
        * soft(-0.865 - y)
        * soft(y - 0.48)
    )
    tint += trail * (0.91 - tint)
    grain = rng.standard_normal(x.shape) * 0.054
    return np.clip(tint + grain, 0, 1)


def write_pixels(image, tint, tag=True):
    n = tint.shape[0]
    v = np.ones((n, n, 4), dtype=np.float32)
    v[:, :, :3] = tint[:, :, None]
    image.pixels.foreach_set(v.ravel())
    image.update()
    if tag:
        image.update_tag()


def change_dye(index, tag=True):
    from foam import field

    dye = np.load(field(index), allow_pickle=False)
    write_pixels(bpy.data.images["Crema"], dye.astype(np.float32) / 65535, tag)


def surface_color(art):
    from foam import Foam

    tint = milk() if art else Foam().display()
    n = tint.shape[0]
    image = bpy.data.images.new(
        "Milk concentration" if art else "Crema", n, n, alpha=False, float_buffer=True
    )
    image.colorspace_settings.name = "Non-Color"
    write_pixels(image, tint)
    m = matte("Flat white" if art else "Crema", (0.37, 0.18, 0.05), 0.287)
    nt = m.node_tree
    add = nt.nodes.new
    link = nt.links.new
    uv = add("ShaderNodeTexCoord")
    mapping = add("ShaderNodeTexImage")
    mapping.image = image
    mapping.extension = "EXTEND"
    link(uv.outputs["Generated"], mapping.inputs[0])
    ramp = add("ShaderNodeValToRGB")
    elements = ramp.color_ramp.elements
    elements.remove(elements[1])
    for i, (v, col) in enumerate(
        [
            (0, (0.038, 0.006, 0.002)),
            (0.15, (0.175, 0.043, 0.009)),
            (0.303, (0.423, 0.133, 0.026)),
            (0.55, (0.685, 0.341, 0.118)),
            (0.746, (0.737, 0.543, 0.316)),
            (0.87, (0.852, 0.757, 0.592)),
            (1.0, (0.993, 0.947, 0.822)),
        ]
    ):
        point = elements.new(v) if i else elements[0]
        point.position = v
        point.color = (*col, 1.0)
    link(mapping.outputs[0], ramp.inputs[0])
    bs = principled(m)
    link(ramp.outputs[0], bs.inputs["Base Color"])
    bs.inputs["Coat Weight"].default_value = 0.19
    bs.inputs["Coat Roughness"].default_value = 0.156
    noise = add("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3750.0
    noise.inputs["Detail"].default_value = 2.35
    link(uv.outputs["Object"], noise.inputs[0])
    bump = add("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.000024
    bump.inputs["Strength"].default_value = 0.4
    link(noise.outputs[0], bump.inputs["Height"])
    link(bump.outputs[0], bs.inputs["Normal"])
    return m


def liquid(m, art):
    level = 59.88 if art else 54.22
    radius = 41.99 if art else 41.14
    before = set(bpy.context.scene.objects)
    center = (
        [(0.01, 12), (0, 5)] if art else [(0.0, (radius - 15) * k / 116) for k in range(115, 0, -1)]
    )
    crema = lathe(
        "Crema surface",
        (0, 0, level),
        [
            (-1.2, radius),
            (1.42, radius),
            (0.46, radius - 0.71),
            (0.11, radius - 1.62),
            (0.03, radius - 3.2),
            (0.0, radius - 5.1),
            (0.015, radius - 9),
            (0.0, radius - 15),
            *center,
        ],
        surface_color(art),
        UP,
        steps=164,
    )
    # Every tiny meniscus is a real surface. Cluster near the rim, leave gaps.
    rng = random.Random(19311)
    for mat, amount in ((m.bean, 160), (m.mocha, 330)):
        points = []
        faces = []
        centers = []
        for j in range(amount):
            theta = rng.random() * tau
            radius_b = 0.09 + rng.random() ** 5 * 0.85
            r = radius - 1.55 - 6.8 * rng.random() ** 2.66
            if not art and j % 8 == 0:
                r = rng.uniform(5, 12)
            if rng.random() < 0.26 + 0.25 * sin(theta * 3.7 + 0.85):
                continue
            x, y = r * cos(theta), r * sin(theta)
            if any((x - a) ** 2 + (y - b) ** 2 < (radius_b + t) ** 2 for a, b, t in centers):
                continue
            centers.append((x, y, radius_b))
            z = level + 0.014 + max(0, r - radius + 3.2) * 0.085
            n = len(points)
            for v, h in [(1.0, -0.063), (0.89, 0.06), (0.58, 0.24)]:
                for k in range(9):
                    a = k * tau / 9
                    points.append(
                        (x + v * radius_b * cos(a), y + v * radius_b * sin(a), z + h * radius_b)
                    )
            for row in range(2):
                for k in range(9):
                    u, w = n + 9 * row + k, n + 9 * row + (k + 1) % 9
                    faces.append((u, w, w + 9, u + 9))
            faces.append(tuple(range(n + 18, n + 27)))
        mesh("Foam bubbles", points, faces, mat)
    if not art:
        pieces = set(bpy.context.scene.objects) - before
        m.pool = obj("Liquid level", None)
        for part in pieces:
            part.parent = m.pool
        m.drop = crema
        coords = np.empty(len(crema.data.vertices) * 3, dtype=np.float32)
        crema.data.vertices.foreach_get("co", coords)
        m.start = coords.reshape(-1, 3).copy()
    return crema


def cup(m, where, glaze, scale=1.0, yaw=0.0, saucer=False, coffee=None, flipped=False, parent=None):
    before = set(bpy.context.scene.objects)
    if saucer:
        lathe(
            "Saucer",
            (0, 0, 0),
            [
                (0.0, 38),
                (0.2, 39),
                (0.96, 40),
                (2.5, 43.14),
                (4.2, 53.32),
                (6.76, 64),
                (9.1, 70.31),
                (10.12, 71.4),
                (11.6, 71.5),
                (12.33, 70.4),
                (12.28, 69.43),
                (11.43, 67.32),
                (8, 55.6),
                (6.0, 46.0),
                (5.57, 37),
                (5.63, 32),
                (4.1, 30.3),
                (4.0, 29.3),
            ],
            glaze,
            UP,
            steps=160,
        )
        ring("Saucer trim", (0, 0, 0), 11.79, 68.13, 0.465, m.brass, UP, steps=160)
        pieces = set(bpy.context.scene.objects) - before
    else:
        pieces = set()
    lathe(
        "Cup",
        (0, 0, 0),
        [
            (0.0, 24.5),
            (0.2, 25.6),
            (0.74, 26.74),
            (1.56, 27.32),
            (3.61, 27.98),
            (5.51, 29.5),
            (8.56, 32.68),
            (12.7, 35.76),
            (19.0, 38.8),
            (27.34, 41.36),
            (35, 42.83),
            (45.3, 44.18),
            (57.75, 45.46),
            (63.46, 45.83),
            (65.23, 45.62),
            (66.14, 44.9),
            (66.53, 43.68),
            (66.29, 42.53),
            (65.35, 41.89),
            (63.94, 41.76),
            (54.0, 41.0),
            (42.8, 39.56),
            (31, 37.46),
            (24, 35.18),
            (18, 31.94),
            (14.4, 27.88),
            (11.69, 23.6),
            (9.86, 18),
            (9.3, 12),
            (9.1, 5),
        ],
        glaze,
        UP,
        steps=160,
    )
    ring("Foot ring", (0, 0, 0), 0.62, 24.93, 0.62, m.clay)
    wire(
        "Cup ear",
        [
            [
                (42.2, 0, 53.1),
                (53.66, 0, 56.44),
                (64.52, 0, 52.27),
                (68.41, 0, 44.42),
                (65.09, 0, 34.87),
                (53.78, 0, 25.16),
                (39.52, 0, 21.5),
                (36.75, 0, 22.27),
            ]
        ],
        4.46,
        glaze,
        bezier=True,
        segments=5,
    )
    ring("Lip accent", (0, 0, 0), 62.38, 45.73, 0.38, m.brass, steps=160)
    if glaze == m.white:
        ring("Porcelain band", (0, 0, 0), 57.87, 45.18, 0.82, m.green, steps=160)
        ring("Porcelain band", (0, 0, 0), 55.38, 45.21, 0.32, m.green, steps=160)
    if coffee is not None:
        liquid(m, coffee == "latte")
    group = obj("Demitasse" if scale < 0.8 else "Coffee service", None)
    vessel = obj("Vessel", None)
    for x in set(bpy.context.scene.objects) - before - {group, vessel}:
        if x.parent is None:
            x.parent = group if x in pieces else vessel
    vessel.parent = group
    if flipped:
        vessel.rotation_euler[0] = pi
    vessel.location = metric((0, 0, (66.53 if flipped else 0) + (4 if saucer else 0)))
    group.parent = parent
    group.location = metric(where)
    group.rotation_euler[2] = yaw
    group.scale = (scale,) * 3
    return group


def bean_materials(m):
    m.bean = coating(
        "Roasted bean", (0.019, 0.004, 0.0016), (0.131, 0.036, 0.009), 0.324, 0, 0.381, 0.47
    )
    m.mocha = coating(
        "Crema lows", (0.038, 0.007, 0.0023), (0.292, 0.063, 0.008), 0.246, 0, 0.38, 0.29
    )


def service(m, root):
    bean_materials(m)
    cup(m, (-69, 36, 353.18), m.celadon, 0.65, pi, flipped=True, parent=root)
    cup(m, (46, 48, 353.18), m.white, 0.77, 0, flipped=True, parent=root)
    cup(m, (14, -46, 353.18), m.white, 0.62, 0, flipped=True, parent=root)
    cup(m, (0, -99, 51.71), m.white, 0.72, 0.45, coffee="espresso", parent=root)
