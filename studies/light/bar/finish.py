"""Small material and form library for the counter. Lengths passed to builders are millimetres."""

from math import sin, cos, pi, tau
from types import SimpleNamespace

from core import matte, principled, LIB, texture
from hardware import lathe, mesh, coating, metric, UP


def block(name, where, dims, mat, bevel=0.0, rotation=(0, 0, 0), steps=5):
    # A local three-axis cube with the bevel width applied in millimetres.
    x, y, z = (0.5 * d for d in dims)
    points = [
        (i * x, j * y, k * z) for k in (-1, 1) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7)] + [
        (j, (j + 1) % 4, (j + 1) % 4 + 4, j + 4) for j in range(4)
    ]
    o = mesh(name, points, faces, mat, smooth=False)
    o.location = metric(where)
    o.rotation_euler = rotation
    if bevel:
        b = o.modifiers.new("Edge rounds", "BEVEL")
        b.width = 0.001 * bevel
        b.segments = steps
        b.harden_normals = True
        b.use_clamp_overlap = True
        n = o.modifiers.new("Face corner normals", "WEIGHTED_NORMAL")
        n.keep_sharp = True
    return o


def softbox(name, center, width, depth, radius, levels, material, res=14):
    """Rounded rectangle extruded through a list of (height, inset) pairs, in local Z."""
    vertices = []
    faces = []
    for z, inset in levels:
        r = radius - inset
        if r <= 0:
            raise ValueError("Inset must be smaller than corner radius")
        for j in range(4):
            x0 = (width * 0.5 - radius) * (1 if j in (0, 3) else -1)
            y0 = (depth * 0.5 - radius) * (1 if j in (0, 1) else -1)
            for l in range(res + 1):
                theta = 0.5 * pi * (j + l / res)
                vertices.append((x0 + r * cos(theta), y0 + r * sin(theta), z))
    n = 4 * (res + 1)
    for i in range(len(levels) - 1):
        for j in range(n):
            a, b = i * n + j, i * n + (j + 1) % n
            faces.append((a, b, b + n, a + n))
    faces += [tuple(reversed(range(n))), tuple(range(len(vertices) - n, len(vertices)))]
    body = mesh(name, vertices, faces, material)
    body.location = metric(center)
    for f in body.data.polygons[-2:]:
        f.use_smooth = False
    return body


def solid(name, center, width, depth, radius, bottom, top, roll, material):
    t = min(roll, radius * 0.93, (top - bottom) * 0.47)
    s = [(bottom + t - t * cos(pi * j / 12), t - t * sin(pi * j / 12)) for j in range(7)]
    return softbox(
        name,
        center,
        width,
        depth,
        radius,
        s + [(bottom + top - z, x) for z, x in reversed(s)],
        material,
    )


def ring(name, p, d, r, t, material, axis=UP, steps=96):
    section = [(d + t * sin(a), r + t * cos(a)) for a in [i * tau / 12 for i in range(13)]]
    return lathe(name, p, section, material, axis, steps=steps, cap=False)


def glass(name, tint=(0.98, 0.995, 1), rough=0.064, ior=1.47):
    m = matte(name, tint, rough)
    sh = principled(m)
    sh.inputs["Transmission Weight"].default_value = 1
    sh.inputs["IOR"].default_value = ior
    return m


def thin_shadow(material):
    """Approximate transmission along shadow rays at two nearly parallel glass interfaces."""
    nt = material.node_tree
    shader = principled(material)
    path = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    transparent = nt.nodes.new("ShaderNodeBsdfTransparent")
    index = shader.inputs["IOR"].default_value
    f = ((1 - index) / (1 + index)) ** 2
    rgb = shader.inputs["Base Color"].default_value
    # The shader is traversed at both interfaces.
    transparent.inputs["Color"].default_value = (*(channel * (1 - f) for channel in rgb[:3]), 1.0)
    nt.links.new(path.outputs["Is Shadow Ray"], mix.inputs[0])
    nt.links.new(shader.outputs[0], mix.inputs[1])
    nt.links.new(transparent.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL").inputs[0])


def steel(name, low, high, rough, grain=0.18, aniso=0.0, axis="Z"):
    mat = coating(name, low, high, rough, 0.97, 0.07, grain)
    if aniso:
        s = principled(mat)
        s.inputs["Anisotropic"].default_value = aniso
        t = mat.node_tree.nodes.new("ShaderNodeTangent")
        t.direction_type = "RADIAL"
        t.axis = axis
        mat.node_tree.links.new(t.outputs[0], s.inputs["Tangent"])
    return mat


def board(name, length, tint=(1, 1, 1), clear=0.15, normal=0.3, rough=0.46, angle=0):
    """Triplanar mapping in real units, with color, roughness and small relief."""
    m = matte(name, (0.3, 0.2, 0.1), rough)
    tree = m.node_tree
    s = principled(m)
    add = tree.nodes.new
    link = tree.links.new
    xyz = add("ShaderNodeTexCoord").outputs["Object"]
    tr = add("ShaderNodeMapping")
    tr.inputs["Scale"].default_value = (1 / length,) * 3
    tr.inputs["Location"].default_value = (0.384, 0.277, 0.729)
    tr.inputs["Rotation"].default_value[2] = angle
    link(xyz, tr.inputs[0])

    def tex(label, srgb=False):
        t = texture(m, LIB / name / (label + ".jpg"), tr.outputs[0], srgb)
        t.node.projection = "BOX"
        t.node.projection_blend = 0.12
        return t

    rgb = add("ShaderNodeMixRGB")
    rgb.blend_type = "MULTIPLY"
    rgb.inputs[0].default_value = 1
    link(tex("base", True), rgb.inputs[1])
    rgb.inputs[2].default_value = (*tint, 1.0)
    link(rgb.outputs[0], s.inputs["Base Color"])
    blend = add("ShaderNodeMixRGB")
    blend.inputs[0].default_value = 0.26
    blend.inputs[1].default_value = (rough,) * 3 + (1.0,)
    link(tex("rough"), blend.inputs[2])
    link(blend.outputs[0], s.inputs["Roughness"])
    if normal:
        bump = add("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.00037
        bump.inputs["Strength"].default_value = normal
        link(tex("height"), bump.inputs["Height"])
        link(bump.outputs[0], s.inputs["Normal"])
    s.inputs["Coat Weight"].default_value = clear
    s.inputs["Coat Roughness"].default_value = 0.305
    return m


def palette():
    m = SimpleNamespace()
    m.rubber = coating(
        "Foot rubber", (0.004, 0.004, 0.003), (0.024, 0.021, 0.018), 0.59, 0, grain=0.39
    )
    m.black = matte("Graphite", (0.005, 0.006, 0.006), 0.44, 0.31)
    m.iron = coating(
        "Dark oxide", (0.016, 0.018, 0.017), (0.058, 0.059, 0.053), 0.363, 0.86, 0.15, 0.46
    )
    m.green = coating(
        "Deep bottle enamel",
        (0.006, 0.044, 0.033),
        (0.019, 0.116, 0.086),
        0.225,
        0.19,
        0.78,
        0.32,
        0.008,
    )
    m.cream = coating(
        "Porcelain enamel",
        (0.43, 0.313, 0.19),
        (0.824, 0.685, 0.461),
        0.26,
        0.15,
        0.64,
        0.38,
        0.013,
    )
    m.white = coating(
        "White stoneware", (0.566, 0.518, 0.427), (0.827, 0.792, 0.692), 0.208, 0, 0.56, 0.26
    )
    m.celadon = coating(
        "Celadon glaze", (0.129, 0.239, 0.174), (0.377, 0.51, 0.417), 0.197, 0, 0.71, 0.31
    )
    m.clay = coating("Underglaze", (0.238, 0.172, 0.09), (0.63, 0.45, 0.26), 0.68, 0, 0.16, 0.9)
    m.brass = steel("Aged brass", (0.373, 0.205, 0.066), (0.9, 0.675, 0.291), 0.216, 0.31)
    m.copper = steel("Copper tubing", (0.292, 0.093, 0.034), (0.947, 0.513, 0.278), 0.225, 0.24)
    m.steel = steel("Nickel silver", (0.397, 0.399, 0.38), (0.81, 0.825, 0.816), 0.135, 0.15)
    m.milled = steel(
        "Circular satin", (0.261, 0.257, 0.235), (0.686, 0.677, 0.617), 0.256, 0.26, 0.5
    )
    m.sheet = steel("Worktop steel", (0.213, 0.218, 0.218), (0.543, 0.551, 0.548), 0.226, 0.22)
    m.rim = steel(
        "Champagne turned", (0.293, 0.146, 0.037), (0.89, 0.692, 0.284), 0.162, 0.28, 0.26, "Y"
    )
    m.red = coating(
        "Red enamel", (0.286, 0.011, 0.003), (0.709, 0.06, 0.012), 0.255, 0.065, 0.68, 0.25
    )
    m.ink = matte("Enamel lettering", (0.008, 0.022, 0.017), 0.56)
    m.dial = matte("Ivory dial", (0.768, 0.694, 0.522), 0.52)
    m.glass = glass("Clear glass")
    m.walnut = board("american_walnut_veneer", 0.362, (0.64, 0.418, 0.232), 0.31, 0.434, 0.314)
    m.wood = board("kitchen_wood", 0.635, (0.76, 0.561, 0.384), 0.103, 0.46, 0.416)
    m.plaster = board("grey_plaster_02", 1.21, (0.73, 0.703, 0.63), 0, 0.74, 0.794)
    return m
