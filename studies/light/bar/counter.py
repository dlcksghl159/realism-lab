"""Place the breakfast by its actual support planes. Distances are millimetres."""

import random
from math import cos, sin, tau, pi, exp
import bpy
from mathutils import Vector, Euler
from core import model, rad, principled
from hardware import mesh, metric, UP, lathe, coating
from finish import ring
from pottery import cup


def seated(item, x, y, angle=0.0, level=0.0, scale=1.0, tilt=0.0, spin=0.0):
    nodes = model(item, scale=scale, rotation=(rad(tilt), rad(spin), rad(angle)))
    xyz = [
        node.matrix_world @ p.co
        for node in nodes
        if node.type == "MESH"
        for p in node.data.vertices
    ]
    mn = Vector([min(v[i] for v in xyz) for i in range(3)])
    mx = Vector([max(v[i] for v in xyz) for i in range(3)])
    shift = metric((x, y, level)) - Vector((0.5 * (mn.x + mx.x), 0.5 * (mn.y + mx.y), mn.z))
    for node in nodes:
        if node.parent is None:
            node.location += shift
    bpy.context.view_layer.update()
    return level + 1000 * (mx.z - mn.z)


def bean(m, rng, x, y, z, angle, scale=1.0, turned=False):
    verts = []
    faces = []
    n, h = 34, 18
    a, b, c = (rng.uniform(5.6, 6.46), rng.uniform(3.4, 4), rng.uniform(2.76, 3.24))
    for k in range(h + 1):
        v = (k / h - 0.5) * pi * 0.999
        r = cos(v)
        t = sin(v)
        ox = a * t
        groove = 0.154 * cos(4.1 * t) + 0.087 * t
        for j in range(n):
            theta = tau * j / n
            sy, sz = sin(theta), cos(theta)
            notch = exp(-(((sy - groove) / 0.18) ** 2) * 1.6) if sz > 0 else 0
            height = sz if sz <= 0 else 0.602 * sz**0.68 - 0.424 * notch
            verts.append(Vector((ox, b * r * sy + 0.273 * t * t, c * r * height + 0.21 * t)))
            if k:
                l = n * (k - 1) + j
                q = n * (k - 1) + (j + 1) % n
                faces.append((l, l + n, q + n, q))
    faces += [tuple(range(n)), tuple(range(h * n, (h + 1) * n))[::-1]]
    rot = Euler(
        (rng.uniform(-0.2, 0.2) + pi * turned, rng.uniform(-0.11, 0.11), rad(angle))
    ).to_matrix()
    verts = [rot @ p * scale for p in verts]
    low = min(v[2] for v in verts)
    return mesh("Roast", [(x + p.x, y + p.y, z + p.z - low) for p in verts], faces, m.bean)


def napkin(m, x, y, angle):
    """Hemmed, double-layer cotton napkin. The upper plate sits on the flat central panel."""
    fabric = coating("Flax", (0.463, 0.407, 0.292), (0.812, 0.772, 0.63), 0.849, 0, 0, 0.66)
    strip = coating("Dyed yarn", (0.014, 0.067, 0.051), (0.106, 0.193, 0.137), 0.88, 0, 0, 0.72)
    for material in (fabric, strip):
        bs = principled(material)
        nt = material.node_tree
        add = nt.nodes.new
        link = nt.links.new
        tex = add("ShaderNodeTexCoord")
        mul = add("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        for j, axis in enumerate("XY"):
            wave = add("ShaderNodeTexWave")
            wave.bands_direction = axis
            wave.inputs["Scale"].default_value = 364 + j * 22
            wave.inputs["Distortion"].default_value = 1.51
            wave.inputs["Detail Scale"].default_value = 23
            link(tex.outputs["Object"], wave.inputs[0])
            link(wave.outputs[0], mul.inputs[j])
        bs.inputs["Sheen Weight"].default_value = 0.22
        bump = add("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.000096
        bump.inputs["Strength"].default_value = 0.601
        link(mul.outputs[0], bump.inputs["Height"])
        link(bump.outputs[0], bs.inputs["Normal"])
    w, d = 149, 129

    def cloth(u, v, side):
        a = abs(u)
        b = abs(v)
        l = max(0.0, (a - w + 53) / 53)
        r = max(0.0, (b - d + 29) / 29)
        t = (
            0.74
            + 0.47 * cos(0.067 * u + 0.11 * v)
            + 0.44 * sin(0.13 * u - 0.146 * v)
            + 0.237 * sin(0.37 * u - 0.026 * v)
        )
        z = max(0.0, t * (l * l + r * r) * 2.3)
        hem = 1.0 if a > w - 4.5 or b > d - 4.5 else 0.0
        return (
            u + l * sin(0.07 * v) + side * 1.47,
            v + r * (2.0 * sin(0.033 * u) + 2.1 * cos(0.064 * u)) + side * 0.68,
            1.53 + side * 1.55 + z * (0.41 + 0.59 * side) + hem * 0.39,
        )

    for layer in (0, 1):
        p = []
        f = []
        col = []
        for v in range(-d, d + 1, 2):
            for u in range(-w, w + 1, 2):
                p.append(cloth(u, v, layer))
                if v > -d and u > -w:
                    i = len(p) - 1
                    f.append((i - w - 2, i - w - 1, i, i - 1))
                    col.append(
                        int(
                            (w - 23 <= abs(u - 1) < w - 17 or w - 13 <= abs(u - 1) < w - 11)
                            or (d - 23 <= abs(v - 1) < d - 17 or d - 13 <= abs(v - 1) < d - 11)
                        )
                    )
        o = mesh("Kitchen linen", p, f, fabric)
        o.data.materials.append(strip)
        for poly, t in zip(o.data.polygons, col):
            poly.material_index = t
        s = o.modifiers.new("Knitted layers", "SOLIDIFY")
        s.thickness = 0.00151
        b = o.modifiers.new("Rounded hem", "BEVEL")
        b.width = 0.00057
        b.segments = 3
        o.location = metric((x, y, 0))
        o.rotation_euler[2] = rad(angle)
    return 3.08


def spoon(m, pos, yaw):
    """A pressed spoon with rolled rim and a concave bowl."""
    verts = []
    faces = []
    # Start at the low center of the bowl and trace the upper face.
    for k in range(32):
        r = 0.002 + 0.998 * k / 31
        for j in range(68):
            a = tau * j / 68
            u = r * cos(a)
            v = r * sin(a)
            verts.append((20.3 * u, 12.3 * v * (1.0 - 0.219 * u), 1.14 + 5.41 * r * r + 0.42 * u))
            if k:
                i = (k - 1) * 68 + j
                p = (k - 1) * 68 + (j + 1) % 68
                faces.append((i, i + 68, p + 68, p))
    faces.append(tuple(range(68)))
    bowl = mesh("Tasting spoon", verts, faces, m.steel)
    s = bowl.modifiers.new("Drawn sheet", "SOLIDIFY")
    s.thickness = 0.00111
    b = bowl.modifiers.new("Lip", "BEVEL")
    b.width = 0.00044
    b.segments = 4
    shaft = lathe(
        "Spoon grip",
        (0, 0, 0),
        [
            (18.0, 2.1),
            (21, 2.7),
            (25, 2.4),
            (34, 2.35),
            (72, 3.68),
            (84, 4.93),
            (90, 5.37),
            (93, 4.83),
            (95, 3.05),
            (95.66, 1.0),
        ],
        m.steel,
        (1, 0, 0),
        steps=32,
    )
    for v in shaft.data.vertices:
        xx = v.co.x * 1000.0
        v.co.z = v.co.z * 0.198 + 0.001 * (7.22 - 6.51 * ((xx - 27) / 69) ** 2)
    for part in (shaft, bowl):
        part.location = metric(pos)
        part.rotation_euler.z = rad(yaw)


def breakfast(m):
    rng = random.Random(7278)
    x, y = -286, -79
    z = napkin(m, x, y, -10)
    lathe(
        "Side plate",
        (x, y, z),
        [
            (0.0, 64.3),
            (0.5, 66.1),
            (1.9, 66.7),
            (2.66, 75.36),
            (3.02, 83.18),
            (3.45, 89.33),
            (6.1, 101.64),
            (10.3, 111.38),
            (14.6, 117.6),
            (16.2, 118.28),
            (17.26, 117.88),
            (17.72, 116.87),
            (17.44, 115.76),
            (15.43, 113.74),
            (12.2, 108.68),
            (9.0, 101.41),
            (7.63, 95.47),
            (6.36, 88.79),
            (6.36, 75.0),
        ],
        m.celadon,
        UP,
        steps=160,
    )
    ring("Gilting", (x, y, z), 17.12, 115.18, 0.43, m.brass, steps=180)
    ring("Gilting", (x, y, z), 15.61, 113.93, 0.27, m.brass, steps=180)
    z += 6.36
    seated("croissant", x, y, 19, z, 0.89)
    crumbs = coating(
        "Pastry flakes", (0.252, 0.065, 0.012), (0.933, 0.558, 0.151), 0.627, 0, 0.044, 0.6
    )
    pts = []
    faces = []
    for _ in range(109):
        u, v = rng.uniform(-72, 72), rng.uniform(-80, -35)
        if u * u + v * v > 83**2:
            continue
        r = 0.23 + 1.98 * rng.random() ** 2
        n = len(pts)
        for j in range(5):
            a = tau * j / 5
            pts.append(
                (x + u + cos(a) * r, y + v + sin(a) * r * 0.77, z + 0.064 + rng.random() * 0.25 * r)
            )
            faces.append((n + j, n + (j + 1) % 5, n + 5))
        pts.append((x + u + r * 0.36, y + v, rng.uniform(0.62, 1.52) * r + z))
        faces.append(tuple(reversed(range(n, n + 5))))
    mesh("Pastry flakes", pts, faces, crumbs, smooth=False)
    cup(m, (-61, -190, 0), m.white, yaw=rad(-28), saucer=True, coffee="latte")
    spoon(m, (-156, -252, 0), -22)
    for x, y, a in [
        (34, -201, 22),
        (52, -232, 121),
        (51, -220, -4),
        (102, -181, 119),
        (-249, -252, 117),
        (-269, -246, 71),
        (-214, -264, -4),
        (-240, -261, 15),
        (-255, -268, 34),
        (-213, -281, -34),
        (-239, -241, 19),
        (90, -194, 25),
        (124, -214, 95),
    ]:
        bean(m, rng, x, y, 0, a, turned=rng.random() < 0.29)
