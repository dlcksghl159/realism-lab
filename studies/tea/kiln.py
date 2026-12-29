"""Original turned forms in millimeters. Coordinates in Blender are meters, Z up."""

import math
from math import cos, sin, tau, atan2, sqrt, exp, pi
from pathlib import Path
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TEMP = ROOT / ".local/tea"
sys.path.insert(0, str(ROOT / "studies/cycles"))
import core

MM = 0.001
LIVE = False
SIMPLE = False
OMIT = "none"
M = {}
GROUP = None


def m(p):
    return Vector(p) * MM


def unpack(b):
    return b[0] if isinstance(b, (list, tuple)) else b


def xform(o, pos, spin):
    if GROUP is not None:
        o.parent = GROUP
    o.location = m(pos)
    if isinstance(spin, (int, float)):
        o.rotation_euler[2] = spin
    else:
        o.rotation_euler = spin
    return o


def group(name, pos=(0, 0, 0), spin=0):
    return xform(core.obj(name, None), pos, spin)


def mesh(
    name, vertices, faces, materials, uv=(), ids=(), pos=(0, 0, 0), spin=0, smooth=True
):
    data = bpy.data.meshes.new(name)
    data.from_pydata([(x * MM, y * MM, z * MM) for x, y, z in vertices], [], faces)
    for key in materials if isinstance(materials, (list, tuple)) else [materials]:
        data.materials.append(M[key] if isinstance(key, str) else key)
    if smooth:
        data.polygons.foreach_set("use_smooth", [True] * len(data.polygons))
    if len(ids):
        data.polygons.foreach_set("material_index", ids)
    if len(uv):
        layer = data.uv_layers.new(name="Surface")
        layer.data.foreach_set("uv", uv)
    data.update()
    return xform(core.obj(name, data), pos, spin)


def ring(
    name,
    profile,
    materials,
    pos=(0, 0, 0),
    spin=0,
    deform=None,
    sides=144,
    segments=64,
    uv=None,
    assign=None,
):
    """Ordered outside-bottom to top, then inside back down. UV seams go on the +X side."""
    n = segments if LIVE else sides
    vertices = []
    faces = []
    ids = []
    coords = []
    rows = []
    tex = []
    for j, (r, z) in enumerate(profile):
        row = []
        line = []
        for i in range(n + 1):
            u = i / n
            a = u * tau
            rr, h = deform(a, r, z, j) if deform and r > 0 else (r, z)
            x, y = rr * cos(a), rr * sin(a)
            if i < n and (r > 0 or i == 0):
                row.append(len(vertices))
                vertices.append((x, y, h))
            elif not r:
                row.append(row[0])
            elif i == n:
                row.append(row[0])
            line.append(uv(x, y, h, u, j) if uv else (u, h / 56))
        rows.append(row)
        tex.append(line)
    for j in range(len(rows) - 1):
        k = assign(j) if assign else 0
        for i in range(n):
            corners = [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]
            if not profile[j][0]:
                del corners[1]
            elif not profile[j + 1][0]:
                del corners[3]
            faces.append(tuple(rows[y][x] for y, x in corners))
            ids.append(k)
            for y, x in corners:
                coords.extend(tex[y][x])
    return mesh(name, vertices, faces, materials, coords, ids, pos, spin)


def sphere(name, position, size, material, rotation=0, precision=16):
    n = max(6, precision // 2) if LIVE else precision
    k = max(4, n // 2)
    profile = (
        [(0, -1)]
        + [(sin(j * pi / k), -cos(j * pi / k)) for j in range(1, k)]
        + [(0, 1)]
    )
    o = ring(
        name,
        profile,
        material,
        position,
        rotation,
        sides=n,
        segments=n,
        uv=lambda x, y, z, u, j: (u, j / k),
    )
    o.scale = size
    return o


def clay(a, r, z, i):
    if SIMPLE:
        return r, z
    t = max(0, min(1, (z - 11) / 45))
    # Relief of the twelve petals strengthens as the wall opens.
    lobe = 0.5 - 0.5 * cos(12 * a + 0.06 * sin(a * 4))
    r += t**1.7 * (0.43 * lobe - 0.32 * (1 - lobe) ** 8)
    r += t * (
        0.18 * sin(a * 3 + 0.7)
        + 0.065 * sin(8 * a - z * 0.065)
        + 0.034 * sin(z * 0.71 + a * 0.2 * sin(a))
    )
    z += t**2 * (0.58 * lobe + 0.145 * sin(3 * a + 0.3) + 0.085 * cos(5 * a))
    return r, z


def cup():
    profile = [
        (0, 3.4),
        (7, 3.34),
        (12, 3.18),
        (15, 2.85),
        (16.4, 2.31),
        (16.9, 1.54),
        (17, 0.58),
        (17.33, 0.17),
        (17.65, 0),
        (20.6, 0),
        (21, 0.22),
        (21.19, 0.67),
        (21.2, 1.27),
        (20.94, 2.16),
        (20.35, 3.5),
        (20.3, 4.62),
        (20.66, 5.52),
        (21.78, 6.28),
        (24.32, 7.46),
        (26.78, 8.95),
        (29.45, 10.85),
        (32.65, 13.73),
        (35.22, 16.86),
        (37.61, 20.75),
        (39.58, 25),
        (41, 29.3),
        (42.02, 34),
        (42.81, 38.86),
        (43.37, 43),
        (43.86, 47),
        (44.41, 50.42),
        (45.02, 53.21),
        (45.38, 54.42),
        (45.46, 54.9),
        (45.36, 55.31),
        (45.16, 55.61),
        (44.82, 55.81),
        (44.3, 55.88),
        (43.81, 55.79),
        (43.45, 55.57),
        (43.16, 55.15),
        (42.83, 54.28),
        (42.48, 52.79),
        (41.91, 50.04),
        (41.37, 47.03),
        (40.8, 43.4),
        (40.11, 39.42),
        (39.18, 34.84),
        (37.94, 30.15),
        (36.43, 26.08),
        (34.21, 21.94),
        (31.58, 18.65),
        (28.69, 16.01),
        (25.49, 13.91),
        (21.34, 12.19),
        (17.25, 11.13),
        (12.24, 10.4),
        (6.98, 10.18),
        (0, 10.16),
    ]
    run = [0.0]
    for (r, z), (d, h) in zip(profile, profile[1:]):
        run.append(run[-1] + math.hypot(d - r, h - z))
    # Give the bowl its own radial UVs at the material boundary.
    p = ring(
        "Cloud cup",
        profile,
        ["bloom", "plain", "clay"],
        deform=clay,
        sides=288,
        segments=108,
        assign=lambda j: 2 if 7 <= j < 11 else 0 if 12 <= j < 38 else 1,
    )
    if OMIT == "uv":
        return p
    n = 108 if LIVE else 288
    uv = p.data.uv_layers[0].data
    for f in p.data.polygons:
        if f.index // n < 38:
            continue
        j = f.index // n
        i = f.index % n
        for idx, (step, col) in zip(
            f.loop_indices, [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]
        ):
            u = col / n
            ratio = (run[-1] - run[step]) / (run[-1] - run[38])
            uv[idx].uv = (
                0.5 + ratio * 0.224 * cos(tau * u),
                0.5 + ratio * 0.432 * sin(tau * u),
            )
    return p


def setup_materials():
    M.clear()
    M["clay"] = core.matte("Foot · warm stone", (0.29, 0.173, 0.071), 0.52)
    M["gold"] = core.matte("Warm brass", (0.79, 0.45, 0.135), 0.235, 0.95)
    M["dark"] = core.matte("Smoked bronze", (0.112, 0.061, 0.028), 0.27, 0.86)
    M["plate"] = core.matte("Plate", (0.23, 0.148, 0.094), 0.53)
    for key in ["plain", "bloom", "band"]:
        mat = M[key] = core.matte(
            "Glaze " + key, (0.152, 0.335, 0.271), 0.28 if SIMPLE else 0.14
        )
        if SIMPLE:
            continue
        bs = core.principled(mat)
        tree = mat.node_tree
        link = tree.links.new
        coord = tree.nodes.new("ShaderNodeTexCoord").outputs["UV"]

        def src(name, color=False):
            t = core.texture(mat, TEMP / "maps" / (name + ".png"), coord, color)
            t.node.extension = "EXTEND"
            return t

        link(src(key, True), bs.inputs["Base Color"])
        link(src("frost"), bs.inputs["Roughness"])
        if key == "bloom":
            link(src("gold"), bs.inputs["Metallic"])
        n = tree.nodes.new("ShaderNodeNormalMap")
        n.inputs["Strength"].default_value = 0.72
        link(src("slopes"), n.inputs["Color"])
        link(n.outputs[0], bs.inputs["Normal"])
        bs.inputs["IOR"].default_value = 1.52
        bs.inputs["Subsurface Weight"].default_value = 0.23
        bs.inputs["Subsurface Radius"].default_value = (0.69, 1, 0.94)
        bs.inputs["Subsurface Scale"].default_value = 0.00079
    if not SIMPLE:
        M["table"] = core.surface(
            "wood_table_worn", normal=0.58, scale=1.31, shift=(0.12, 0.174)
        )
        M["wood"] = core.surface("american_walnut_veneer", normal=0, scale=1.0)
    else:
        M["table"] = M["wood"] = M["plate"]
    for key in ["table", "wood"]:
        M[key].name = "Wood " + key
    M["tea"] = tea_material()


def tea_material():
    mat = core.matte(
        "Roasted infusion",
        (0.398, 0.088, 0.012) if SIMPLE else (0.99, 0.97, 0.89),
        0.24 if SIMPLE else 0.061,
    )
    if SIMPLE:
        return mat
    bs = core.principled(mat)
    bs.inputs["IOR"].default_value = 1.333
    bs.inputs["Transmission Weight"].default_value = 1.0
    tree = mat.node_tree
    absorb = tree.nodes.new("ShaderNodeVolumeAbsorption")
    absorb.inputs["Color"].default_value = (0.965, 0.788, 0.365, 1.0)
    absorb.inputs["Density"].default_value = 80.0
    link = tree.links.new
    output = tree.nodes.get("Material Output")
    path = tree.nodes.new("ShaderNodeLightPath")
    transparent = tree.nodes.new("ShaderNodeBsdfTransparent")
    blend = tree.nodes.new("ShaderNodeMixShader")
    link(path.outputs["Is Shadow Ray"], blend.inputs[0])
    link(bs.outputs[0], blend.inputs[1])
    link(transparent.outputs[0], blend.inputs[2])
    if OMIT != "shadow":
        link(blend.outputs[0], output.inputs["Surface"])
    scatter = tree.nodes.new("ShaderNodeVolumeScatter")
    scatter.inputs["Color"].default_value = (0.95, 0.47, 0.104, 1)
    scatter.inputs["Density"].default_value = 4.31
    scatter.inputs["Anisotropy"].default_value = 0.12
    add = tree.nodes.new("ShaderNodeAddShader")
    link(absorb.outputs[0], add.inputs[0])
    link(scatter.outputs[0], add.inputs[1])
    link(add.outputs[0], output.inputs["Volume"])
    return mat


def liquor(choice):
    def shape(a, r, z, i):
        rr, h = clay(a, r, z, i)
        if z > 44:
            h = (
                z
                + 0.035 * (rr / 41) * sin(6 * a)
                + 0.022 * min(r / 16, 1) * cos(a * 2)
                + 0.012 * sin(r * 0.79)
            )
            if choice == "yuja" and r > 9 and not LIVE and not SIMPLE:
                x = rr * cos(a) + 6
                y = rr * sin(a) - 4
                angle = atan2(y, x) - 0.365
                edge = (
                    21.14
                    + 0.65 * cos(3 * angle)
                    + 0.21 * sin(7 * angle)
                    + 0.21 * cos(11 * angle)
                    + 0.143 * sin(26 * angle)
                )
                s = sqrt(x * x + y * y) - edge
                rise = max(
                    0.036, min(0.39, 0.30 + 0.295 * sin(angle) + 0.18 * cos(angle))
                )
                if OMIT != "lip":
                    h += rise * exp(-max(0, s) * 1.44)
        return rr, h

    # Overlap the opaque clay wall at the hidden contact. The top includes a raised rim.
    profile = [
        (0, 10.27),
        (6.98, 10.24),
        (12, 10.48),
        (17, 11.17),
        (22, 12.41),
        (26, 14.1),
        (29, 16.12),
        (32, 18.79),
        (34.4, 22),
        (36.76, 26.08),
        (38.28, 30.1),
        (39.61, 35),
        (40.54, 39.42),
        (41.38, 43.4),
        (41.8, 45.26),
        (41.07, 45.13),
        (40.9, 44.81),
        (40.54, 44.55),
        (40.1, 44.46),
        (39.4, 44.39),
        (38, 44.38),
        (35, 44.38),
        (31, 44.38),
        (27, 44.38),
        (23, 44.38),
        (17, 44.38),
        (10, 44.38),
        (5, 44.38),
        (0, 44.38),
    ]
    if choice == "yuja" and not LIVE and not SIMPLE:
        profile = (
            profile[:21]
            + [(37.6 - i * 0.23, 44.38) for i in range(128)]
            + [(6, 44.38), (0, 44.38)]
        )
    return ring("Amber", profile, "tea", deform=shape, sides=240, segments=96)


def pedestal():
    # Turned and fluted stand. Raised center accepts the entire unglazed foot.
    p = [
        (0, 5.3),
        (28, 4.55),
        (32, 3.2),
        (34, 0.7),
        (34.8, 0),
        (37.4, 0),
        (38.3, 0.52),
        (38.64, 1.2),
        (38.5, 2),
        (36.3, 4),
        (35.21, 5.5),
        (33.81, 8.9),
        (33.32, 11.5),
        (33.85, 13.25),
        (35.5, 14.18),
        (41.24, 14.2),
        (46.6, 14.59),
        (51.9, 15.5),
        (57.85, 17.33),
        (63.19, 19.6),
        (66, 20.48),
        (68.56, 20.72),
        (70.42, 21.1),
        (71.26, 21.7),
        (71.45, 22.46),
        (71.28, 22.94),
        (70.85, 23.17),
        (69.3, 23.14),
        (67, 22.94),
        (64.5, 22.5),
        (59, 21.03),
        (52.4, 19.7),
        (46, 19.16),
        (41.38, 19.01),
        (37.6, 19.38),
        (34.64, 20.42),
        (33.43, 21.7),
        (32.65, 23.5),
        (30.8, 28.2),
        (29.61, 29.67),
        (29.46, 30.94),
        (29.06, 31.74),
        (28.32, 31.92),
        (27.58, 31.65),
        (26.94, 30.98),
        (26.85, 29.64),
        (26, 29.08),
        (23.6, 28.9),
        (0, 28.9),
    ]

    def lathe(a, r, z, i):
        if SIMPLE:
            return r, z
        f = sin(6 * a + 0.26) ** 2
        t = max(0, min(1, (r - 40) / 31))
        return r * (1 - 0.037 * t * t * f**3), z + t * (1 - f) * 0.86

    def mat(j):
        return 1 if j in [4, 5] else 2 if j in [8, 24, 41] else 0

    distance = [0]
    for (r, z), (d, h) in zip(p, p[1:]):
        distance.append(distance[-1] + sqrt((r - d) ** 2 + (z - h) ** 2))

    def coord(x, y, z, u, j):
        return (u, 0.084 + abs(distance[j] - distance[24]) / 103)

    return ring(
        "Twelve folds",
        p,
        ["plain", "clay", "gold"],
        deform=lathe,
        sides=288,
        segments=108,
        uv=coord,
        assign=mat,
    )
