"""Original warning lamp for the timing demo. Run with Blender 4.5 in background mode."""

import argparse
from math import cos, sin, pi, radians, sqrt
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--engine", choices=["CPU", "OPTIX", "CUDA", "METAL", "HIP"], default="CPU")
parser.add_argument("--out", type=Path, default=Path("out/lamp"))
parser.add_argument("--samples", type=int, default=96)
parser.add_argument("--width", type=int, default=1536)
parser.add_argument("--preview", action="store_true")
parser.add_argument("--state", choices=["both", "lit", "idle"], default="both")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
args.out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 4
scene.cycles.transmission_bounces = 6
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.01
scene.cycles.sample_clamp_indirect = 12
scene.cycles.seed = 180
if args.engine != "CPU":
    item = bpy.context.preferences.addons["cycles"].preferences
    item.compute_device_type = args.engine
    item.refresh_devices()
    for device in item.devices:
        device.use = device.type == args.engine
    if not any(device.use for device in item.devices):
        raise RuntimeError(f"No {args.engine} device")
    scene.cycles.device = "GPU"
scene.render.resolution_x = args.width
scene.render.resolution_y = round(args.width * 2 / 3)
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.image_settings.file_format = "PNG" if args.preview else "WEBP"
scene.render.image_settings.quality = 94
scene.render.image_settings.color_mode = "RGB"
scene.render.film_transparent = False
rng = Random(338)


def material(name, base, metal, rough, relief=0, coat=0, anisotropy=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, link = m.node_tree.nodes, m.node_tree.links.new
    surface = nodes.get("Principled BSDF")
    pin = surface.inputs
    pin["Base Color"].default_value = (*base, 1)
    pin["Metallic"].default_value = metal
    pin["Roughness"].default_value = rough
    pin["Coat Weight"].default_value = coat
    pin["Coat Roughness"].default_value = 0.18
    pin["Anisotropic"].default_value = anisotropy
    if relief > 0:
        coord = nodes.new("ShaderNodeTexCoord").outputs["Object"]

        def noise(freq, detail=4):
            n = nodes.new("ShaderNodeTexNoise")
            n.inputs["Scale"].default_value = freq
            n.inputs["Detail"].default_value = detail
            n.inputs["Roughness"].default_value = 0.68
            link(coord, n.inputs["Vector"])
            return n.outputs["Fac"]

        def remap(fac, lo, hi, start=0.25, end=0.72):
            n = nodes.new("ShaderNodeMapRange")
            for key, x in zip(("From Min", "From Max", "To Min", "To Max"), (start, end, lo, hi)):
                n.inputs[key].default_value = x
            n.clamp = True
            link(fac, n.inputs["Value"])
            return n.outputs[0]

        var = noise(2.5)
        link(remap(var, max(0.07, rough - 0.135), min(0.92, rough + 0.18)), pin["Roughness"])
        ramp = nodes.new("ShaderNodeValToRGB")
        for point, k, pos in zip(ramp.color_ramp.elements, (0.51, 1.23), (0.31, 0.68)):
            point.position = pos
            point.color = (*(v * k for v in base), 1)
        link(noise(1.2), ramp.inputs[0])
        link(ramp.outputs["Color"], pin["Base Color"])
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.52
        bump.inputs["Distance"].default_value = relief
        link(noise(35, 3), bump.inputs["Height"])
        link(bump.outputs["Normal"], pin["Normal"])
    return m


def mesh(name, pts, faces, mat, loc=(0, 0, 0), smooth=False):
    body = bpy.data.meshes.new(name)
    body.from_pydata(pts, [], faces)
    body.update()
    if smooth:
        for poly in body.polygons:
            poly.use_smooth = True
    ob = bpy.data.objects.new(name, body)
    scene.collection.objects.link(ob)
    ob.location = loc
    body.materials.append(mat)
    return ob


def round_over(ob, width, segments=4):
    if width:
        edge = ob.modifiers.new("Machined radius", "BEVEL")
        edge.width = width
        edge.segments = segments
        edge.harden_normals = True
        edge.limit_method = "ANGLE"
        edge.angle_limit = radians(25)
        normal = ob.modifiers.new("Face normals", "WEIGHTED_NORMAL")
        normal.keep_sharp = True
    return ob


def block(name, center, dims, mat, width=0, angle=0):
    x, y, z = (v * 0.5 for v in dims)
    verts = [(a * x, b * y, c * z) for c in (-1, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    faces = [(0, 3, 2, 1), (4, 5, 6, 7)] + [
        (i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4) for i in range(4)
    ]
    ob = mesh(name, verts, faces, mat, center)
    ob.rotation_euler[2] = angle
    return round_over(ob, width)


def turned(name, profile, mat, xy=(0, 0.44), count=160, smooth=True):
    vertices, faces = [], []
    for radius, z in profile:
        for i in range(count):
            a = i * 2 * pi / count
            vertices.append((max(radius, 0.00001) * cos(a), max(radius, 0.00001) * sin(a), z))
    for k in range(len(profile)):
        for j in range(count):
            m, i = (k + 1) % len(profile), (j + 1) % count
            faces.append((k * count + j, k * count + i, m * count + i, m * count + j))
    return mesh(name, vertices, faces, mat, (*xy, 0), smooth)


def ring(name, x, y, z, outer, inner, height, mat, bevel=0, count=96):
    ob = turned(
        name,
        [(outer, z), (outer, z + height), (inner, z + height), (inner, z)],
        mat,
        (x, y),
        count,
        False,
    )
    return round_over(ob, bevel)


def cord(name, pts, mat, diameter, smooth=True):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.resolution_u = 20
    c.bevel_depth = diameter / 2
    c.bevel_resolution = 3
    c.use_fill_caps = True
    if smooth:
        line = c.splines.new("BEZIER")
        line.bezier_points.add(len(pts) - 1)
        for p, xyz in zip(line.bezier_points, pts):
            p.co = xyz
            p.handle_left_type = p.handle_right_type = "AUTO"
    else:
        line = c.splines.new("POLY")
        line.points.add(len(pts) - 1)
        for p, xyz in zip(line.points, pts):
            p.co = (*xyz, 1)
    ob = bpy.data.objects.new(name, c)
    scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def plate(name, location, size, mat, radius=0.18, edge=0.025):
    w, h, d = size
    boundary = []
    for i, (u, v) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for j in range(13):
            a = (i + j / 12) * pi / 2
            boundary.append(
                (u * (w / 2 - radius) + radius * cos(a), v * (h / 2 - radius) + radius * sin(a))
            )
    n = len(boundary)
    verts = [(*p, z) for z in (-d / 2, d / 2) for p in boundary]
    faces = [tuple(reversed(range(n))), tuple(range(n, n * 2))]
    faces.extend((i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n))
    return round_over(mesh(name, verts, faces, mat, location), edge, 5)


iron = material("Burnished iron", (0.048, 0.061, 0.067), 0.8, 0.39, 0.004)
black = material("Hard rubber", (0.009, 0.012, 0.012), 0.05, 0.49, 0.007)
ink = material("Lampblack", (0.002, 0.003, 0.004), 0.08, 0.5)
panel = material("Petrol enamel", (0.023, 0.088, 0.085), 0.32, 0.389, 0.008, 0.36)
bronze = material("Deep bronze", (0.24, 0.104, 0.024), 0.92, 0.35, 0.002)
brass = material("Warm satin brass", (0.63, 0.34, 0.09), 0.93, 0.245, 0.0013, 0.16, 0.43)
steel = material("Steel", (0.48, 0.47, 0.4), 0.97, 0.29, 0.0018, 0.08, 0.41)
nickel = material("Nickel edge", (0.56, 0.57, 0.52), 0.94, 0.19, 0.0008)
cream = material("Warm porcelain", (0.71, 0.65, 0.47), 0.08, 0.39, 0.001)
orange = material("Vermilion", (0.62, 0.062, 0.009), 0.07, 0.34, 0.002, 0.31)
cable = material("Cloth insulation", (0.26, 0.026, 0.007), 0.04, 0.65, 0.012)
slate = material("Casting", (0.043, 0.055, 0.062), 0.41, 0.54, 0.012)
rim = material("Gloss black", (0.009, 0.017, 0.019), 0.49, 0.25, 0.003, 0.45)
amber = material("Pressed amber", (0.421, 0.129, 0.005), 0.035, 0.135, 0.0006, 0.34)
amber_pin = amber.node_tree.nodes.get("Principled BSDF").inputs
amber_pin["Transmission Weight"].default_value = 0.68
amber_pin["IOR"].default_value = 1.51
disc = material("Silk diffuser", (0.56, 0.22, 0.036), 0.09, 0.42, 0.002)
source = disc.node_tree.nodes.get("Principled BSDF").inputs
source["Emission Color"].default_value = (1, 0.51, 0.021, 1)


def bolt(x, y, z, r):
    ring("Recess", x, y, z - 0.006, r * 1.2, 0.0, 0.014, ink, 0.006, 48)
    ring("Seat", x, y, z + 0.004, r * 1.12, 0.0, 0.023, iron, 0.01, 48)
    ring("Screw", x, y, z + 0.016, r, 0.0, 0.029, steel, 0.009, 56)
    ring("Slot floor", x, y, z + 0.044, r * 0.985, 0.0, 0.002, iron, 0, 56)
    angle = rng.uniform(0, pi)
    for half in (0, pi):
        a = angle + half
        arc = [a + 0.139 + (pi - 0.278) * i / 28 for i in range(29)]
        pts = [(r * cos(w), r * sin(w), h) for h in (0.044, 0.084) for w in arc]
        n = len(arc)
        faces = [tuple(reversed(range(n))), tuple(range(n, n * 2))]
        faces.extend((i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n))
        round_over(mesh("Slotted cap", pts, faces, steel, (x, y, z)), r * 0.078, 4)
        block(
            "Scuff",
            (x - 0.39 * r * sin(a), y + 0.39 * r * cos(a), z + 0.0845),
            (0.58 * r, 0.003, 0.0012),
            iron,
            0,
            a + rng.uniform(-0.31, 0.52),
        )


# A panel insert on a ribbed metal case.
block("Body", (0, 0, -2.48), (18, 17, 2.25), black, 0.23)
for side in (-1, 1):
    plate("Side plate", (side * 6.05, 0, -0.96), (3.72, 16, 0.68), slate, 0.3, 0.09)
    plate("Corner", (0, side * 5.64, -1.03), (8.3, 4.36, 0.74), rim, 0.4, 0.08)
plate("Case", (0, 0, -0.57), (8.13, 7.02, 1.14), iron, 0.46, 0.11)
plate("Gasket", (0, 0, 0.036), (7.9, 6.79, 0.095), black, 0.38, 0.026)
plate("Reveal", (0, 0, 0.099), (7.84, 6.72, 0.116), bronze, 0.38, 0.036)
plate("Face", (0, 0, 0.205), (7.81, 6.69, 0.162), panel, 0.367, 0.055)
for side in (-1, 1):
    for ys in (-1, 1):
        bolt(3.37 * side, 2.83 * ys, 0.286, 0.174)
        bolt(4.91 * side, 3.22 * ys, -0.62, 0.22)
    for k in range(16):
        y = (k - 7.5) * 0.273
        plate("Vent", (side * 3.37, y, 0.289), (0.41, 0.098, 0.017), ink, 0.046, 0.004)
        block("Vent lip", (side * 3.37, y - 0.052, 0.3), (0.31, 0.009, 0.004), steel)
    block("Rail", (side * 2.985, 0, 0.286), (0.018, 5.6, 0.005), bronze)
    block("Cast shoulder", (side * 4.45, 0, -0.5), (0.17, 10, 0.3), iron, 0.049)
# Cloth wire loops bolted into the cabinet.
for side in (-1, 1):
    x = 4.96 * side
    ring("Cable gland", x, 1.37, -0.62, 0.407, 0.01, 0.31, iron, 0.046, 6)
    for i in range(4):
        ring("Boot", x, 1.37, -0.31 + i * 0.089, 0.283 - 0.013 * i, 0.0, 0.086, black, 0.017, 44)
    cord(
        "Return",
        [
            (x, 1.37, 0),
            (x, 1.12, 0.42),
            (x, -0.42, 0.51),
            (side * 5.3, -1.66, 0.045),
            (side * 7, -1.82, -0.35),
        ],
        cable if side > 0 else black,
        0.318,
    )
    cord(
        "Conduit",
        [
            (x + side * 0.19, 5, -0.39),
            (x + side * 0.63, 2.1, -0.39),
            (x + side * 0.62, -2.36, -0.21),
            (x, -4.22, -0.22),
        ],
        black,
        0.383,
    )

# Lathed base and a dark alignment dial.
ring("Mounting rubber", 0, 0.44, 0.28, 2.415, 0.01, 0.123, black, 0.047, 168)
ring("Flange", 0, 0.44, 0.394, 2.39, 1.873, 0.101, bronze, 0.025, 160)
ring("Index", 0, 0.44, 0.476, 2.344, 1.893, 0.072, iron, 0.022, 164)
ring("Reveal", 0, 0.44, 0.489, 2.378, 2.335, 0.041, brass, 0.008, 160)
ring("Bumper", 0, 0.44, 0.471, 2.026, 0.0, 0.17, rim, 0.063, 160)
for j in range(96):
    a = 2 * pi * j / 96
    mark = j % 8 == 0
    w = 0.192 if mark else (0.114 if j % 2 == 0 else 0.067)
    color = orange if j in (0, 24, 48, 72) else (cream if mark else steel)
    r = 2.282 - w / 2
    block(
        "Division",
        (r * cos(a), 0.44 + r * sin(a), 0.549),
        (w, 0.047 if mark else 0.019, 0.006),
        color,
        0,
        a,
    )
    if mark:
        block(
            "Witness",
            (2.512 * cos(a), 0.44 + 2.512 * sin(a), 0.289),
            (0.125, 0.037, 0.008),
            cream,
            0,
            a,
        )

turned(
    "Retainer",
    [
        (1.962, 0.58),
        (1.999, 0.63),
        (1.999, 0.82),
        (1.987, 0.839),
        (1.935, 0.888),
        (1.925, 0.894),
        (1.901, 0.896),
        (1.899, 0.929),
        (1.883, 0.951),
        (1.736, 0.952),
        (1.681, 0.912),
        (1.664, 0.859),
        (1.649, 0.58),
    ],
    brass,
)
for i in range(104):
    a = 2 * pi * i / 104
    block(
        "Grip",
        (1.997 * cos(a), 0.44 + 1.997 * sin(a), 0.727),
        (0.049, 0.08, 0.169),
        brass if i % 7 else bronze,
        0.014,
        a - 0.16,
    )
ring("Black seal", 0, 0.44, 0.851, 1.707, 1.515, 0.155, black, 0.03, 152)
ring("Polished seat", 0, 0.44, 0.952, 1.734, 1.693, 0.042, nickel, 0.016, 144)
ring("Copper bead", 0, 0.44, 0.96, 1.637, 1.588, 0.058, bronze, 0.016, 144)
for i in range(6):
    a = pi / 6 + i * pi / 3
    bolt(1.818 * cos(a), 0.44 + 1.818 * sin(a), 0.952, 0.085)


# A pressed lens. The circular prisms are real surfaces on the front.
def curve(r):
    return 1.41 - 0.146 * r * r


profile = [(0, 0.977), (1.527, 0.977), (1.577, 1.004), (1.58, 1.044)]
for j in range(9):
    r = 1.557 - j * 0.098
    for d, dr in (
        (0, 0),
        (0.009, 0.017),
        (0.039, 0.039),
        (0.073, 0.048),
        (0.091, 0.04),
        (0.097, 0.025),
    ):
        profile.append((r - d, curve(r - d) + dr))
for j in range(27):
    r = 0.672 * (1 - j / 26)
    profile.append((r, curve(r) + 0.024))
turned("Fresnel", profile, amber, count=224)
ring("Diffusion screen", 0, 0.44, 0.85, 1.567, 0.0, 0.108, disc, 0.01, 168)
for i in range(78):
    a = (i + 0.5) * pi * 2 / 78
    block(
        "Diffuser cage",
        (1.23 * cos(a), 0.44 + 1.23 * sin(a), 0.961),
        (0.73, 0.018, 0.005),
        bronze,
        0,
        a,
    )

# Black enamel shield set into the centre.
points = [
    (0, 0.548),
    (0.408, 0.374),
    (0.403, -0.017),
    (0.337, -0.222),
    (0.175, -0.402),
    (0, -0.53),
    (-0.175, -0.402),
    (-0.337, -0.222),
    (-0.403, -0.017),
    (-0.408, 0.374),
]


def mark_point(x, y):
    return (x, 0.44 + y, curve(sqrt(x * x + y * y)) + 0.033)


cord("Guard symbol", [mark_point(*p) for p in points + points[:1]], ink, 0.061, False)
cord("Warning bar", [mark_point(0, y) for y in (0.252, 0.17, 0.0, -0.072)], ink, 0.116, True)
ring("Dot", 0, 0.197, 1.414, 0.068, 0, 0.056, ink, 0.021, 44)
# Original single-line machine lettering.
strokes = {
    "G": [
        [
            (0.88, 0.84),
            (0.71, 1),
            (0.17, 1),
            (0, 0.82),
            (0, 0.18),
            (0.17, 0),
            (0.7, 0),
            (0.88, 0.17),
            (0.88, 0.46),
            (0.5, 0.46),
        ]
    ],
    "U": [[(0, 1), (0, 0.16), (0.17, 0), (0.71, 0), (0.88, 0.16), (0.88, 1)]],
    "A": [[(0, 0), (0.39, 1), (0.49, 1), (0.88, 0)], [(0.146, 0.35), (0.734, 0.35)]],
    "R": [
        [(0, 0), (0, 1), (0.64, 1), (0.84, 0.84), (0.84, 0.65), (0.64, 0.49), (0, 0.49)],
        [(0.43, 0.49), (0.87, 0)],
    ],
    "D": [[(0, 0), (0, 1), (0.55, 1), (0.88, 0.71), (0.88, 0.26), (0.59, 0), (0, 0)]],
}
plate("Label bed", (0, -2.556, 0.303), (4.62, 0.832, 0.066), brass, 0.136, 0.019)
plate("Label", (0, -2.556, 0.34), (4.522, 0.749, 0.045), rim, 0.107, 0.016)
for i, char in enumerate("GUARD"):
    for line in strokes[char]:
        cord(
            "Inlay",
            [
                ((i - 2) * 0.67 + 0.446 * (x - 0.44), -2.556 + 0.43 * (y - 0.5), 0.364)
                for x, y in line
            ],
            cream,
            0.062,
            False,
        )
for side in (-1, 1):
    bolt(side * 2.001, -2.552, 0.366, 0.127)
    for y in (-1, 1):
        for i in range(4):
            x = side * (2.698 - i * 0.173)
            block("Stripe", (x, 1.973 * y, 0.293), (0.085, 0.335, 0.011), orange, 0, 0.36)
    block("Legend break", (side * 2.563, -2.55, 0.29), (0.273, 0.04, 0.009), cream)
    for d in range(3):
        x = (2.772 - d * 0.165) * side
        ring("Rivet hole", x, 0.52, 0.286, 0.051, 0, 0.01, bronze, 0.004, 28)
        ring("Rivet", x, 0.52, 0.299, 0.04, 0, 0.032, nickel, 0.014, 28)


# Contact wear. Cluster shallow scuffs along edges and around the fasteners.
def abrasion(material, count, raised):
    verts, faces = [], []

    def flake(x, y, z, angle, size, weight):
        sx, sy = cos(angle), sin(angle)
        k = len(verts)
        for fraction, offset in (
            (-0.5, 0),
            (-0.1, -0.48),
            (0.38, -0.21),
            (0.5, 0),
            (0.04, 0.55),
            (-0.3, 0.4),
        ):
            a, b = fraction * size, offset * weight
            verts.append((x + sx * a - sy * b, y + sy * a + sx * b, z))
        faces.append(tuple(range(k, k + 6)))

    for _ in range(count):
        side = rng.choice([-1, 1])
        set_ = rng.randrange(5)
        if set_ == 0:
            x, y = rng.uniform(-3.41, 3.41), (3.264 - rng.expovariate(12)) * side
            angle = rng.gauss(0, 0.3)
        elif set_ == 1:
            x, y = (3.825 - rng.expovariate(14)) * side, rng.uniform(-2.89, 2.89)
            angle = rng.gauss(pi / 2, 0.23)
        elif set_ == 2:
            x, y = rng.gauss(3.37 * side, 0.23), rng.gauss(rng.choice([-2.83, 2.83]), 0.21)
            angle = rng.random() * pi
        else:
            x, y = rng.uniform(-3.7, 3.7), rng.uniform(-3.18, 3.18)
            angle = rng.gauss(0.8, 1.2)
        if abs(x) > 3.8 or abs(y) > 3.24 or x * x + (y - 0.44) ** 2 < 5.84:
            continue
        if abs(x) < 2.3 and abs(y + 2.56) < 0.41:
            continue
        width = rng.uniform(0.002, 0.017) * (0.58 if set_ > 2 else 1)
        length = rng.expovariate(14) + 0.009
        if abs(x) + length * 0.5 > 3.859 or abs(y) + length * 0.5 > 3.295:
            continue
        flake(x, y, 0.286 + raised, angle, length, width)
        if rng.random() < 0.27:
            flake(x + 0.023, y + 0.032, 0.286 + raised, angle - 0.015, length * 0.72, width * 0.57)
    mesh("Abraded face", verts, faces, material)


abrasion(steel, 749, 0.0003)
abrasion(black, 692, 0.0006)
abrasion(bronze, 364, 0.0011)


def specks(material, count):
    vertices, faces = [], []
    for _ in range(count):
        x, y = rng.uniform(-3.78, 3.78), rng.uniform(-3.2, 3.2)
        r = sqrt(x * x + (y - 0.44) ** 2)
        z = 0.287
        if r < 2.417:
            if 2.065 < r < 2.316:
                z = 0.553
            else:
                continue
        scale = rng.uniform(0.0015, 0.012)
        start = len(vertices)
        vertices.extend(
            [
                (x - scale, y, z),
                (x, y - scale, z),
                (x + scale, y + scale * 0.45, z),
                (x + scale * 0.19, y + scale * 0.24, z + scale),
            ]
        )
        faces.extend([(start + i, start + (i + 1) % 3, start + 3) for i in range(3)])
    mesh("Workshop dust", vertices, faces, material)


specks(cream, 850)
specks(black, 1650)

# Lights and a physical lens.
scene.world = bpy.data.worlds.new("Cold workroom")
scene.world.use_nodes = True
world = scene.world.node_tree.nodes.get("Background").inputs
world[0].default_value = (0.11, 0.146, 0.19, 1)
world[1].default_value = 0.5


def area(name, loc, power, size, color, target=(0, 0.14, 0.4)):
    a = bpy.data.lights.new(name, "AREA")
    a.shape = "RECTANGLE"
    a.size, a.size_y = size
    a.energy = power
    a.color = color
    ob = bpy.data.objects.new(name, a)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return a


area("North window", (-5.4, 4.5, 6.8), 761, (2.65, 5.7), (0.773, 0.9, 1))
area("Desk lamp", (5.4, 3.2, 4.77), 409, (2.2, 4.3), (1, 0.646, 0.362))
area("White card", (5.97, -4.88, 3.41), 279, (0.92, 4.35), (1, 0.869, 0.73))
area("Bounce", (-0.48, -5.91, 6.21), 112, (6, 0.98), (0.519, 0.671, 1))
area("Cyan edge", (-6.62, -2.3, 1.36), 146, (0.32, 2.83), (0.29, 0.706, 1))
optics = bpy.data.cameras.new("Close focus")
cam = bpy.data.objects.new("Camera", optics)
scene.collection.objects.link(cam)
scene.camera = cam
aim = Vector((0, 0.06, 0.468))
cam.location = (1.26, -9.1, 15.93)
cam.rotation_euler = (aim - cam.location).to_track_quat("-Z", "Y").to_euler()
optics.lens = 60.5
optics.dof.use_dof = True
optics.dof.focus_distance = (cam.location - Vector((0, 0.44, 1.189))).length
optics.dof.aperture_fstop = 0.53
optics.dof.aperture_blades = 9


scene.use_nodes = True
tree = scene.node_tree
glare = tree.nodes.new("CompositorNodeGlare")
glare.glare_type = "FOG_GLOW"
glare.quality = "HIGH"
glare.inputs["Threshold"].default_value = 1.62
glare.inputs["Strength"].default_value = 0.42
glare.inputs["Saturation"].default_value = 1.1
glare.inputs["Size"].default_value = 0.72
tree.links.new(tree.nodes["Render Layers"].outputs["Image"], glare.inputs["Image"])
tree.links.new(glare.outputs["Image"], tree.nodes["Composite"].inputs["Image"])

if __name__ == "__main__":
    for lit in (False, True):
        tag = "lit" if lit else "idle"
        if args.state not in (tag, "both"):
            continue
        amber_pin["Emission Color"].default_value = (1, 0.227, 0.006, 1)
        amber_pin["Emission Strength"].default_value = 0.42 if lit else 0
        source["Emission Strength"].default_value = 23 if lit else 0
        path = args.out / (tag + (".png" if args.preview else ".webp"))
        scene.render.filepath = str(path.resolve())
        bpy.ops.render.render(write_still=True)
