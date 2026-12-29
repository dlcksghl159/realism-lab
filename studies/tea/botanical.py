"""Original garnishes, air bubbles and leaves. All lengths here are millimeters."""

from math import tau, cos, sin, sqrt
from random import Random
import kiln as k
from kiln import core, M, TEMP


def soft(key, color, rough, amount, distance):
    mat = M[key] = core.matte(key, color, rough)
    bs = core.principled(mat)
    if not k.SIMPLE:
        bs.inputs["Subsurface Weight"].default_value = amount
        bs.inputs["Subsurface Scale"].default_value = distance * 0.001
        bs.inputs["Subsurface Radius"].default_value = (1, 0.8, 0.38)
    return mat


def crisp(key, scale, distance, strength):
    if k.SIMPLE:
        return
    mat = M[key]
    bs = core.principled(mat)
    tree = mat.node_tree
    link = tree.links.new
    coord = tree.nodes.new("ShaderNodeTexCoord")
    noise = tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 2.8
    noise.inputs["Roughness"].default_value = 0.58
    link(coord.outputs["Generated"], noise.inputs[0])
    bump = tree.nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = distance * 0.001
    bump.inputs["Strength"].default_value = strength
    link(noise.outputs[0], bump.inputs["Height"])
    link(bump.outputs[0], bs.inputs["Normal"])


def citrus_materials():
    soft("Zest", (0.91, 0.206, 0.007), 0.283, 0.17, 0.241)
    crisp("Zest", 66, 0.412, 0.54)
    mat = soft("Flesh", (0.96, 0.391, 0.024), 0.226, 0.42, 1.27)
    if k.SIMPLE:
        return
    bs = core.principled(mat)
    tree = mat.node_tree
    link = tree.links.new
    uv = tree.nodes.new("ShaderNodeTexCoord").outputs["UV"]

    def src(file, color=False):
        return core.texture(mat, TEMP / "maps" / (file + ".png"), uv, color)

    link(src("juice", True), bs.inputs["Base Color"])
    packing = tree.nodes.new("ShaderNodeSeparateColor")
    link(src("juice_skin"), packing.inputs["Color"])
    link(packing.outputs[0], bs.inputs["Roughness"])
    n = tree.nodes.new("ShaderNodeNormalMap")
    n.inputs["Strength"].default_value = 0.79
    link(src("juice_slope"), n.inputs["Color"])
    link(n.outputs[0], bs.inputs["Normal"])
    bs.inputs["Coat Weight"].default_value = 0.134
    bs.inputs["Coat Roughness"].default_value = 0.111
    link(n.outputs[0], bs.inputs["Coat Normal"])


def slice_fruit(pos, spin):
    def shape(a, r, z, i):
        t = r / 21
        variation = (
            0.65 * cos(3 * a)
            + 0.21 * sin(7 * a)
            + 0.21 * cos(11 * a)
            + 0.143 * sin(26 * a)
        )
        delta = (
            0.23 * cos(3 * a + 0.3) * t * t
            - 0.175 * sin(a - 0.2) * t
            + 0.071 * sin(15 * a + 0.57 * r) * t
        )
        return r + t * variation, z + delta + 0.044 * sin(r * 1.99) * cos(a * 4) * t

    profile = [
        (0, -1.52),
        (6, -1.56),
        (16, -1.53),
        (19.93, -1.53),
        (20.74, -1.44),
        (21.07, -1.13),
        (21.15, -0.51),
        (21.21, 0.18),
        (21.12, 0.86),
        (20.94, 1.34),
        (20.6, 1.56),
        (20.21, 1.62),
        (19.55, 1.56),
        (18.19, 1.57),
        (16.66, 1.52),
        (16.19, 1.43),
        (15.27, 1.49),
        (14.05, 1.42),
        (12, 1.53),
        (10, 1.39),
        (8, 1.45),
        (6, 1.52),
        (4.5, 1.46),
        (3.4, 1.58),
        (1.85, 1.61),
        (0, 1.29),
    ]
    return k.ring(
        "Yuja",
        profile,
        ["Flesh", "Zest"],
        pos,
        spin,
        sides=184,
        segments=76,
        deform=shape,
        uv=lambda x, y, h, u, j: (0.5 + x / 44, 0.5 + y / 44),
        assign=lambda j: 1 if 4 <= j <= 10 else 0,
    )


def skim(choice):
    # Air caps gather in uneven rafts close to the inside of the wall.
    m = core.matte("Tea film", (0.37, 0.17, 0.041), 0.051)
    M["foam"] = m
    bs = core.principled(m)
    bs.inputs["Transmission Weight"].default_value = 0.43
    bs.inputs["Coat Weight"].default_value = 0.31
    bs.inputs["IOR"].default_value = 1.336
    rng = Random(3484)
    points = []
    for angle, arc, total in [
        (1.6, 0.54, 73),
        (2.38, 0.33, 28),
        (0.06, 0.12, 11),
        (4.42, 0.29, 27),
        (5.21, 0.16, 12),
    ]:
        for i in range(total * 12):
            if total == 0:
                break
            a = angle + arc * (rng.random() - 0.5)
            size = (rng.random() ** 3) * 0.65 + 0.153
            r = 40.74 - size - min(5, rng.expovariate(1.29))
            x, y = r * cos(a), r * sin(a)
            if any(
                (x - X) ** 2 + (y - Y) ** 2 < (size + R + 0.013) ** 2
                for X, Y, R, A in points
            ):
                continue
            total -= 1
            points.append((x, y, size, a))
    if choice == "yuja" and k.OMIT != "foam":
        for a0, count in [(4.79, 36), (5.94, 16), (3.86, 14), (0.83, 28), (2.25, 15)]:
            for i in range(count * 10):
                if count <= 0:
                    break
                a = rng.gauss(a0, 0.158)
                f = a - 0.365
                size = 0.16 + rng.random() ** 3 * 0.785
                r = (
                    21.14
                    + 0.65 * cos(3 * f)
                    + 0.21 * sin(7 * f)
                    + 0.21 * cos(11 * f)
                    + 0.143 * sin(26 * f)
                )
                dist = r + size + 0.035 + rng.expovariate(2)
                x, y = dist * cos(a) - 6, dist * sin(a) + 4
                if any(
                    (x - X) ** 2 + (y - Y) ** 2 < (size + R + 0.016) ** 2
                    for X, Y, R, A in points
                ):
                    continue
                count -= 1
                points.append((x, y, size, a))
    verts = []
    faces = []
    for x, y, r, a in points:
        if k.LIVE and r < 0.32:
            continue
        h = 44.38 + 0.041 * sin(a * 6) + 0.014 * cos(a * 2)
        h += max(0, sqrt(x * x + y * y) - 39.4) ** 2 * 0.083
        if x * x + y * y < 34**2:
            h += 0.061
        start = len(verts)
        sides = 8 if k.LIVE else 14
        shape = [(1.11, -0.21), (0.97, 0.17), (0.65, 0.5), (0.21, 0.616)]
        for length, z in shape:
            for b in range(sides):
                v = tau * b / sides
                verts.append(
                    (x + cos(v) * r * length, y + sin(v) * r * length, h + r * z)
                )
        for j in range(len(shape) - 1):
            for b in range(sides):
                t = start + j * sides + b
                u = start + j * sides + (b + 1) % sides
                faces.append((t, u, u + sides, t + sides))
        faces.append(tuple(range(len(verts) - sides, len(verts))))
    return k.mesh("Edge bubbles", verts, faces, "foam")


def in_cup(choice):
    if not k.SIMPLE:
        skim(choice)
    if choice == "yuja":
        slice_fruit((-6, 4, 43.45), (0.0195, -0.011, 0.365))
