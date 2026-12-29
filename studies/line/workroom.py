"""Build an original room around the workbench and render a floating-point probe.

Run in Blender 4.5 with factory settings. The saved EXR and linear RGB array
stay in the local staging directory. Only the filtered probe ships.
"""

from pathlib import Path
import math
import random
import sys
import bpy
from mathutils import Matrix, Vector
import numpy as np

WORK = Path(__file__).resolve().parents[2] / ".local" / "line"
WORK.mkdir(exist_ok=True, parents=True)
rng = random.Random(872521)
pi = math.pi
tau = pi * 2
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "OPEN_EXR"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "32"
scene.render.image_settings.exr_codec = "ZIP"
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 3
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = False
scene.cycles.sample_clamp_indirect = 12.0
scene.world = bpy.data.worlds.new("Open sky")
scene.world.use_nodes = True
world = scene.world.node_tree.nodes.get("Background")
world.inputs["Color"].default_value = (0.588, 0.741, 1.0, 1.0)
world.inputs["Strength"].default_value = 3.15


def surface(label, base, rough=0.55, metal=0.0, emit=0.0):
    s = bpy.data.materials.new(label)
    s.use_nodes = True
    b = s.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*base, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*base, 1.0)
        b.inputs["Emission Strength"].default_value = emit
    return s


brass = surface("Brass", (0.79, 0.381, 0.094), 0.31, 0.83)
copper = surface("Copper", (0.488, 0.143, 0.045), 0.367, 0.74)
cream = surface("China", (0.791, 0.676, 0.444), 0.258)
glow = surface("Bulb", (1.0, 0.516, 0.142), emit=11)
white = surface("Blinds", (0.88, 0.79, 0.62))
sash = surface("Sash", (0.493, 0.371, 0.196), 0.42)
plaster = surface("Lime", (0.523, 0.428, 0.287))
deep = surface("Green paint", (0.041, 0.117, 0.109))
green = surface("Lamp enamel", (0.027, 0.167, 0.112), 0.216)
red = surface("Glaze", (0.433, 0.041, 0.021), 0.262)
felt = surface("Desk", (0.033, 0.091, 0.072))
black = surface("Iron", (0.023, 0.021, 0.019), 0.314, 0.27)
base = surface("Shelving", (0.159, 0.064, 0.023))
edge = surface("Inlay", (0.314, 0.149, 0.043))
dark = surface("Inside", (0.043, 0.019, 0.011))
leaves = [
    surface("Leaf", c) for c in ((0.086, 0.213, 0.042), (0.038, 0.131, 0.027), (0.163, 0.296, 0.061))
]
books = [
    surface("Book", c)
    for c in (
        (0.206, 0.043, 0.021),
        (0.052, 0.126, 0.108),
        (0.237, 0.114, 0.03),
        (0.236, 0.176, 0.111),
        (0.09, 0.103, 0.114),
        (0.131, 0.025, 0.016),
        (0.283, 0.082, 0.034),
        (0.026, 0.037, 0.063),
        (0.405, 0.342, 0.206),
    )
]
# Assemble one mesh per finish, including the little shelf details.
groups = {}
origin = Vector((0.0, 0.0, 0.0))
basis = Matrix.Identity(3)


def piece(material, verts, faces):
    p, t = groups.setdefault(material, ([], []))
    n = len(p)
    p.extend(tuple(origin + basis @ Vector(v)) for v in verts)
    t.extend([n + i for i in face] for face in faces)


def box(x, y, z, w, d, h, mat):
    piece(
        mat,
        [
            (x + u * w * 0.5, y + v * d * 0.5, z + r * h * 0.5)
            for r in [-1, 1]
            for v in [-1, 1]
            for u in [-1, 1]
        ],
        [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)],
    )


def turn(x, y, z, profile, mat, n=20, rx=0.0, ry=0.0):
    r = Matrix.Rotation(rx, 3, "X") @ Matrix.Rotation(ry, 3, "Y")
    vertices = []
    faces = []
    for j, (radius, height) in enumerate(profile):
        for i in range(n):
            a = tau * i / n
            vertices.append(
                Vector((x, y, z)) + r @ Vector((radius * math.cos(a), radius * math.sin(a), height))
            )
            if j:
                k = (j - 1) * n
                a = k + i
                b = k + (i + 1) % n
                faces.append((a, b, b + n, a + n))
    m = len(vertices)
    faces.extend([tuple(reversed(range(n))), tuple(range(m - n, m))])
    piece(mat, vertices, faces)


def bulb(x, y, z, r, mat):
    turn(
        x,
        y,
        z,
        [(r * math.cos(fi), r * math.sin(fi)) for fi in np.linspace(-1.534, 1.534, 9)],
        mat,
        16,
    )


def beam(kind, place, target, colour, power, width, height=0.0):
    light = bpy.data.lights.new("Light", kind)
    lamp = bpy.data.objects.new("Light", light)
    scene.collection.objects.link(lamp)
    lamp.location = origin + basis @ Vector(place)
    lamp.rotation_euler = (
        (basis @ (Vector(target) - Vector(place))).to_track_quat("-Z", "Y").to_euler()
    )
    light.energy = power
    light.color = colour
    if kind == "AREA":
        light.shape = "RECTANGLE"
        light.size = width
        light.size_y = height or width
    elif kind == "SUN":
        light.angle = width
    else:
        light.shadow_soft_size = width


# X is right, Y points to the back wall, Z points up. Units are metres.
floor = -0.83
ceil = 2.473


def sill(x, w):
    for y, z, d, h, mat in [
        (-0.017, 0.073, 0.193, 0.058, cream),
        (-0.051, 0.016, 0.054, 0.067, sash),
        (-0.015, 1.885, 0.21, 0.056, white),
        (0.021, 1.851, 0.099, 0.083, sash),
    ]:
        box(x, y, z, w + 0.153, d, h, mat)
    for i in range(5):
        thickness = 0.044 if i in [0, 2, 4] else 0.021
        box(x + (i / 4 - 0.5) * w, 0.012, 0.962, thickness, 0.064, 1.814, sash)
    for i in [1, 2, 3]:
        box(x, 0.021, 0.087 + 0.439 * i, w, 0.048, 0.028 if i != 3 else 0.044, sash)
    # Slats stop just inside the top lights.
    for i in range(4):
        box(x, -0.079, 1.774 - 0.039 * i, w + 0.044, 0.071, 0.027, cream)


def wall(half, openings=()):
    left = -half
    for mid, w in [*openings, (half, 0.0)]:
        right = mid - 0.5 * w
        if left < right:
            box(
                (left + right) * 0.5,
                0.075,
                (floor + ceil) * 0.5,
                right - left,
                0.153,
                ceil - floor,
                plaster,
            )
        left = mid + w * 0.5
        if w:
            box(mid, 0.075, (floor + 0.081) * 0.5, w, 0.153, 0.081 - floor, plaster)
            box(mid, 0.075, (ceil + 1.84) * 0.5, w, 0.153, ceil - 1.84, plaster)
            sill(mid, w)
    box(0.0, -0.044, -0.406, half * 2, 0.097, 0.856, deep)
    box(0.0, -0.068, 0.012, half * 2, 0.118, 0.049, base)
    box(0.0, -0.066, 2.324, half * 2, 0.113, 0.138, base)


def vase(x, y, z):
    turn(x, y, z, [(0.071, 0), (0.103, 0.127), (0.11, 0.137), (0.11, 0.161)], copper, 16)
    for i in range(16):
        a = i * 2.39994
        r = rng.uniform(0.052, 0.218)
        dx = r * math.cos(a)
        dy = r * math.sin(a)
        h = 0.347 - r * 0.593 + rng.uniform(-0.061, 0.027)
        turn(
            x + 0.673 * dx,
            y + 0.673 * dy,
            z + h,
            [(0.011, -0.127), (0.06, -0.021), (0.039, 0.065), (0.007, 0.129)],
            rng.choice(leaves),
            6,
            -dy * 6.0,
            dx * 6.0,
        )


def clock(x, z, r):
    for d, q, c in [(-0.011, r, base), (-0.059, r * 0.917, brass), (-0.066, r * 0.824, white)]:
        turn(x, d, z, [(q, 0.0), (q, 0.049)], c, 42, pi * 0.5)
    for i in range(12):
        a = tau * i / 12
        box(
            x + math.sin(a) * r * 0.704,
            -0.123,
            z + math.cos(a) * r * 0.704,
            0.019,
            0.018,
            0.021,
            black,
        )
    for i in range(13):
        for hour, length in [(10.144, 0.41), (1.8, 0.611)]:
            a = tau * hour / 12
            d = length * r * i / 12
            box(x + d * math.sin(a), -0.145, z + d * math.cos(a), 0.019, 0.036, 0.018, black)


def ornament(x, z):
    # A simple blue enamel tank engine on a shelf.
    box(x, -0.208, z + 0.097, 0.513, 0.166, 0.054, black)
    box(x + 0.164, -0.21, z + 0.17, 0.132, 0.111, 0.117, deep)
    box(x + 0.171, -0.21, z + 0.238, 0.183, 0.189, 0.023, black)
    turn(x - 0.21, -0.216, z + 0.169, [(0.07, 0.0), (0.07, 0.297)], green, 16, 0.0, pi * 0.5)
    turn(x - 0.155, -0.213, z + 0.234, [(0.035, 0.0), (0.029, 0.049), (0.047, 0.063)], copper)
    for i in [-0.128, -0.025, 0.072, 0.174]:
        turn(x + i, -0.295, z + 0.051, [(0.047, 0.0), (0.047, 0.018)], red, 16, pi * 0.5)
        turn(x + i, -0.31, z + 0.051, [(0.017, 0.0), (0.017, 0.018)], brass, 16, pi * 0.5)
    box(x + 0.013, -0.337, z + 0.062, 0.331, 0.013, 0.011, brass)


def hutch(mid, width, height, bays, rows):
    left = mid - width * 0.5
    wide = width / bays
    box(mid, -0.098, (height + floor) * 0.5, width, 0.062, height - floor, dark)
    box(mid, -0.233, (floor + 0.024) * 0.5, width, 0.412, 0.024 - floor, base)
    for i in range(bays):
        x = left + (i + 0.5) * wide
        for j in range(4):
            z = -0.095 - j * 0.198
            box(x, -0.454, z, wide - 0.035, 0.045, 0.175, edge)
            box(x, -0.478, z, wide - 0.064, 0.037, 0.139, base)
            turn(x, -0.497, z, [(0.027, 0), (0.022, 0.041)], brass, 10, pi * 0.5)
    for i in range(bays + 1):
        x = left + i * wide
        box(x, -0.197, 0.5 * height, 0.049, 0.357, height, base)
        box(x, -0.378, 0.5 * height, 0.066, 0.031, height, edge)
    for j in range(rows + 1):
        z = 0.038 + (height - 0.038) * j / rows
        box(mid, -0.224, z, width + 0.031, 0.324, 0.039, base)
        box(mid, -0.385, z, width + 0.042, 0.018, 0.026, edge)
        if j == rows:
            continue
        for i in range(bays):
            x = left + i * wide
            b = x + 0.053
            top = (height - 0.038) / rows
            y = z + 0.022
            d = rng.random()
            if i == bays // 2 and j == 1 and wide > 0.671:
                ornament(x + wide * 0.5, y)
            elif d < 0.11 and top > 0.397:
                vase(x + 0.5 * wide, -0.241, y)
            elif d < 0.37:
                for k in range(3):
                    u = x + (0.5 + k) * wide / 3
                    turn(
                        u,
                        -0.221,
                        y,
                        [(0.073, 0), (0.083, 0.152), (0.05, 0.183), (0.047, 0.216)],
                        rng.choice((green, cream, red)),
                        13,
                    )
                    turn(u, -0.221, y + 0.214, [(0.05, 0), (0.05, 0.031)], brass, 13)
            else:
                while b < x + wide - 0.102:
                    w = rng.uniform(0.032, 0.081)
                    h = top * rng.uniform(0.542, 0.866)
                    v = -0.297 - rng.random() * 0.069
                    box(b + w * 0.5, v + 0.093, y + h * 0.5, w, 0.186, h, rng.choice(books))
                    if rng.random() < 0.719:
                        box(
                            b + w * 0.5,
                            v - 0.006,
                            y + h * 0.736,
                            w * 0.786,
                            0.008,
                            0.046,
                            cream if w > 0.06 else brass,
                        )
                    b += w + 0.0067
    box(mid, -0.228, height + 0.028, width + 0.138, 0.403, 0.069, base)
    box(mid, -0.228, height + 0.071, width + 0.196, 0.447, 0.038, edge)


def hang(x, y, h, mat, wide=0.268):
    turn(x, y, h, [(0.017, 0.04), (0.011, ceil - h)], black)
    turn(
        x,
        y,
        h,
        [
            (wide, 0),
            (0.99 * wide, 0.048),
            (0.423 * wide, 0.185),
            (0.19 * wide, 0.191),
            (0.18 * wide, 0.243),
        ],
        mat,
        32,
    )
    turn(x, y, h, [(wide * 1.025, -0.006), (wide, 0.026)], brass, 32)
    turn(x, y, h, [(wide * 0.993, -0.017), (wide * 0.923, -0.007)], glow, 32)
    bulb(x, y, h - 0.023, 0.066, glow)
    beam("POINT", (x, y, h - 0.104), (x, y, 0.0), (1.0, 0.551, 0.227), 16.0, 0.081)


halfX = 2.455
halfY = 2.199
box(0.0, 0.0, ceil + 0.104, halfX * 2, halfY * 2, 0.212, plaster)
box(0.0, 0.0, floor - 0.061, halfX * 2, halfY * 2, 0.123, base)
for x in [-1.815, -0.62, 0.62, 1.815]:
    box(x, 0.0, ceil - 0.106, 0.147, 4.411, 0.213, base)
# A broad light well in the ceiling on the same side as the model's key.
sky = surface("Light well", (0.83, 0.919, 1.0), emit=3.912)
box(-1.21, 0.664, 2.446, 0.981, 1.824, 0.027, sky)
for i in range(4):
    box(-1.21, 0.664 + (i - 1.5) * 0.606, 2.397, 0.996, 0.049, 0.137, edge)
box(-1.21, 0.664, 2.397, 0.041, 1.838, 0.135, edge)
box(0.0, 0.0, -0.086, 2.372, 1.733, 0.063, base)
box(0.0, 0.0, -0.054, 2.168, 1.531, 0.016, felt)
for x, y, h, t in [
    (-1.681, 1.628, 0.931, copper),
    (1.557, 1.43, 1.133, green),
    (1.426, -1.66, 0.837, red),
    (-1.327, -1.493, 1.415, brass),
]:
    hang(x, y, h, t)
# The small window high on the back wall breaks up the darker spills.
origin = Vector((0.0, halfY, 0.0))
wall(halfX, [(-1.78, 0.889)])
hutch(0.958, 2.535, 1.642, 3, 4)
hutch(-0.757, 0.693, 0.631, 1, 2)
clock(-0.757, 1.315, 0.316)
# Lamps just under the cap wash the little collection in amber.
for x in (0.122, 0.955, 1.804):
    bulb(x, -0.414, 1.54, 0.039, glow)
    beam("POINT", (x, -0.517, 1.468), (x, -0.24, 0.84), (1.0, 0.464, 0.192), 6.2, 0.112)
vase(-0.729, -0.268, 0.721)
beam("AREA", (-1.722, -0.128, 1.169), (0.2, -1.877, 0.067), (1, 0.849, 0.697), 71.0, 0.712, 1.392)

origin = Vector((halfX, 0.0, 0.0))
basis = Matrix.Rotation(-pi * 0.5, 3, "Z")
wall(halfY, [(1.148, 1.312)])
hutch(-0.759, 2.04, 1.849, 3, 5)
beam(
    "AREA", (1.228, -0.157, 0.936), (0.251, -2.399, 0.112), (0.686, 0.811, 1.0), 139.0, 1.011, 1.461
)

origin = Vector((0.0, -halfY, 0.0))
basis = Matrix.Rotation(pi, 3, "Z")
wall(halfX, [(1.377, 1.071)])
hutch(-0.689, 2.967, 1.29, 4, 3)
for x in (-1.887, -0.29, 0.519):
    vase(x, -0.245, 1.39)
beam("AREA", (1.43, -0.217, 1.193), (0.226, -1.631, 0.094), (1.0, 0.85, 0.576), 128.0, 1.136, 1.181)

origin = Vector((-halfX, 0.0, 0.0))
basis = Matrix.Rotation(pi * 0.5, 3, "Z")
wall(halfY, [(-1.172, 1.347), (0.623, 1.698)])
beam("AREA", (0.616, -0.192, 0.977), (0.104, -2.276, 0.0), (1.0, 0.831, 0.714), 216.0, 1.661, 1.467)
beam(
    "AREA", (-1.225, -0.191, 1.132), (-0.127, -2.333, -0.014), (0.85, 0.931, 1.0), 145.0, 1.19, 1.184
)
basis = Matrix.Identity(3)
origin = Vector((0.0, 0.0, 0.0))
beam("SUN", (-3.8, -1.328, 1.29), (0, 0, 0), (1.0, 0.782, 0.47), 5.971, 0.026)

for mat, (verts, faces) in groups.items():
    mesh = bpy.data.meshes.new(mat.name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    mesh.materials.append(mat)
    ob = bpy.data.objects.new(mat.name, mesh)
    scene.collection.objects.link(ob)

lens = bpy.data.cameras.new("At the workbench")
lens.type = "PANO"
lens.panorama_type = "EQUIRECTANGULAR"
lens.clip_start = 0.005
camera = bpy.data.objects.new("Capture", lens)
scene.collection.objects.link(camera)
camera.location = (0.0, 0.0, 0.05)
camera.rotation_euler = (pi * 0.5, 0.0, 0.0)
scene.camera = camera
quick = "--test" in sys.argv
w = 640 if quick else 1536
h = w // 2
scene.render.resolution_x = w
scene.render.resolution_y = h
scene.cycles.samples = 4 if quick else 32
dst = WORK / ("workroom-test.exr" if quick else "workroom.exr")
scene.render.filepath = str(dst)
bpy.ops.render.render(write_still=True)
image = bpy.data.images.load(str(dst))
data = np.empty(w * h * 4, dtype="f")
image.pixels.foreach_get(data)
data = data.reshape(h, w, 4)[:, :, :3].copy()
print("Radiance", data.mean(axis=(0, 1)), np.percentile(data, [0, 1, 50, 80, 99, 100]))
assert np.isfinite(data).all()
data.astype("<f4").tofile(dst.with_suffix(".rgbf"))
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_depth = "8"
image.save_render(str(dst.with_suffix(".png")), scene=scene)
