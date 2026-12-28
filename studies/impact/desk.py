"""Render an original field notebook and its ink drawing. See cues.md for the command."""

from math import atan2, sin, cos, pi
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lamp import (  # noqa: E402
    args,
    cam,
    optics,
    scene,
    material,
    plate,
    block,
    turned,
    ring,
    cord,
    bronze,
    brass,
    iron,
    black,
    steel,
    panel,
    ink,
    orange,
    mesh,
    nickel,
    glare,
    area,
    amber_pin,
    source,
)

rng = Random(71)


def group(name, parent=None):
    ob = bpy.data.objects.new(name, None)
    scene.collection.objects.link(ob)
    ob.parent = parent
    return ob


def place(objects, parent):
    for ob in objects:
        if ob.type in ("MESH", "CURVE") and ob.parent is None:
            ob.parent = parent


# Keep the signal instrument on the bench to the left of the pad.
machine = group("Warning light")
place(list(scene.objects), machine)
machine.location = (-10.75, 2.81, 0.94)
machine.rotation_euler.z = 0.39
machine.scale = (0.49,) * 3
for light in bpy.data.lights:
    light.energy *= 0.12
source["Emission Strength"].default_value = 3.5
amber_pin["Emission Color"].default_value = (1, 0.23, 0.02, 1)
amber_pin["Emission Strength"].default_value = 0.12

# Deep clouded walnut with narrow pores along the grain.
wood = material("Black walnut", (0.14, 0.05, 0.019), 0.02, 0.49, 0.012, 0.15)
nodes, link = wood.node_tree.nodes, wood.node_tree.links.new
grain = nodes.new("ShaderNodeVectorMath")
grain.operation = "MULTIPLY"
grain.inputs[1].default_value = (0.27, 9.3, 11)
coord = next(n for n in nodes if n.type == "TEX_COORD")
link(coord.outputs["Object"], grain.inputs[0])
for n in [n for n in nodes if n.type == "TEX_NOISE"]:
    link(grain.outputs[0], n.inputs["Vector"])
    n.inputs["Distortion"].default_value = 0.51
for j in range(-5, 6):
    block("Worktop", (0, j * 2.82, -0.261), (38, 2.817, 0.52), wood, 0.016)
leather = material("Leather mat", (0.044, 0.022, 0.015), 0, 0.53, 0.012, 0.07)
plate("Bench mat", (0.4, 0, 0.022), (12.7, 18, 0.06), leather, 0.51, 0.018).rotation_euler.z = 0.08
paper = material("Ivory paper", (0.763, 0.683, 0.53), 0.01, 0.78, 0.0021)
for node in paper.node_tree.nodes:
    if node.type == "VALTORGB":
        node.color_ramp.elements[0].color = (0.614, 0.523, 0.373, 1)
        node.color_ramp.elements[1].color = (0.823, 0.765, 0.631, 1)
dot = material("Grid", (0.36, 0.4, 0.34), 0.06, 0.78)
drawing = material("Fountain pen", (0.025, 0.073, 0.109), 0, 0.61)
red = material("Red ink", (0.476, 0.043, 0.014), 0, 0.66)
rule = material("Pencil outline", (0.19, 0.208, 0.17), 0, 0.64)
mustard = material("Cadmium lacquer", (0.827, 0.405, 0.025), 0.08, 0.32, 0.003, 0.55)
beech = material("End grain", (0.599, 0.308, 0.113), 0.0, 0.69, 0.012)
lead = material("Lead", (0.083, 0.085, 0.075), 0.65, 0.32, 0.0022)

pad = group("Field pad")
plate("Cloth back", (0, 0, 0.137), (7.53, 10.02, 0.145), panel, 0.24, 0.033).parent = pad
for k in range(21):
    p = plate(
        "Page",
        (rng.uniform(-0.023, 0.025), rng.uniform(-0.067, 0.069), 0.222 + k * 0.024),
        (7.18, 9.69, 0.023),
        paper,
        0.093,
        0.005,
    )
    p.rotation_euler.z = rng.uniform(-0.009, 0.009) if k < 20 else 0
    p.parent = pad
for i, mat in enumerate([orange, panel, mustard, orange]):
    plate(
        "Index tab",
        (3.57, 2.85 - i * 1.84, 0.36 + i * 0.071),
        (0.61, 1.08, 0.046),
        mat,
        0.093,
        0.013,
    ).parent = pad
z = 0.715
for i in range(23):
    y = -4.4 + i * 0.4
    ring("Piercing", -3.21, y, z - 0.003, 0.123, 0, 0.005, ink, 0, 40).parent = pad
    ring("Wear", -3.21, y, z - 0.002, 0.141, 0.12, 0.006, rule, 0, 40).parent = pad
    for j in (-1, 1):
        pts = []
        for v in range(37):
            angle = 0.41 + (2 * pi - 0.81) * v / 36
            pts.append((-3.619 + 0.524 * cos(angle), y + j * 0.072, 0.42 + 0.602 * sin(angle)))
        cord("Wire binding", pts, brass, 0.052, False).parent = pad
# Laying down geometry for the ink keeps all linework editable in 3D.
marks = {}


def line(points, color=drawing, width=0.016, shake=0):
    verts, faces = marks.setdefault(color, ([], []))
    elev = z + {dot: 0, rule: 0.00055, drawing: 0.0011, red: 0.0017}[color]
    prev = None
    for x, y in points:
        if shake:
            x += rng.uniform(-shake, shake)
            y += rng.uniform(-shake, shake)
        if prev:
            a, b = prev
            angle = atan2(y - b, x - a)
            u, v = sin(angle) * width * 0.5, -cos(angle) * width * 0.5
            i = len(verts)
            verts.extend(
                [
                    (a + u, b + v, elev),
                    (x + u, y + v, elev),
                    (x - u, y - v, elev),
                    (a - u, b - v, elev),
                ]
            )
            faces.append((i, i + 1, i + 2, i + 3))
        prev = (x, y)


def arc(x, y, r, color=drawing, width=0.017, span=(0, 2 * pi), noise=0.0018):
    n = max(19, int(118 * r * (span[1] - span[0]) / (2 * pi)))
    angles = [span[0] + i * (span[1] - span[0]) / n for i in range(n + 1)]
    line([(x + r * cos(a), y + r * sin(a)) for a in angles], color, width, noise)


def box(x, y, w, h, color=drawing, width=0.018):
    line(
        [
            (x - w / 2, y - h / 2),
            (x + w / 2, y - h / 2),
            (x + w / 2, y + h / 2),
            (x - w / 2, y + h / 2),
            (x - w / 2, y - h / 2),
        ],
        color,
        width,
    )


def arrow(x1, y1, x2, y2):
    a = atan2(y1 - y2, x1 - x2)
    line([(x1, y1), (x2, y2)], red, 0.017)
    line(
        [
            (x2 + 0.109 * cos(a - 0.39), y2 + 0.109 * sin(a - 0.39)),
            (x2, y2),
            (x2 + 0.109 * cos(a + 0.39), y2 + 0.109 * sin(a + 0.39)),
        ],
        red,
        0.03,
    )


for i in range(27):
    x = -2.89 + i * 0.236
    line([(x, -4.57), (x, 4.59)], dot, 0.008)
for i in range(39):
    y = -4.51 + i * 0.236
    line([(-2.89, y), (3.25, y)], dot, 0.008)
line([(-2.66, -4.57), (-2.66, 4.53)], red, 0.012)
x, y = -0.32, 0.127
for i, r in enumerate(
    [
        1.924,
        1.868,
        1.72,
        1.63,
        1.588,
        1.42,
        1.37,
        1.345,
        1.308,
        1.235,
        1.175,
        1.108,
        1.045,
        0.976,
        0.911,
        0.849,
        0.785,
        0.719,
        0.652,
        0.584,
        0.554,
    ]
):
    arc(x, y, r, drawing if i < 8 or i >= 18 else rule, 0.031 if i in [0, 4, 5, 8, 18] else 0.014)
arc(x + 0.008, y - 0.017, 1.96, rule, 0.009, (-0.97, 4.43), 0.012)
for j in range(96):
    a = j * pi / 48
    mark = j % 8 == 0
    edge = 1.755 if mark else (1.79 if j % 2 == 0 else 1.824)
    line(
        [(x + r * cos(a), y + r * sin(a)) for r in (edge, 1.865)],
        red if j % 24 == 0 else drawing,
        0.022 if mark else 0.012,
    )
for j in range(6):
    a = j * pi / 3 + pi / 6
    i, k = x + cos(a) * 1.491, y + sin(a) * 1.491
    arc(i, k, 0.077, drawing, 0.023)
    line([(i + 0.067 * t * cos(a), k + 0.067 * t * sin(a)) for t in (-1, 1)])
for j in range(55):
    a = pi * 1.07 + j * pi * 0.007
    line(
        [
            (x + 1.439 * cos(a), y + 1.439 * sin(a)),
            (x + 1.55 * cos(a - 0.061), y + 1.55 * sin(a - 0.061)),
        ],
        rule,
        0.013,
    )
for a, b in [(1, 0), (0, 1)]:
    line([(x - 2.16 * a, y - 2.219 * b), (x - 0.56 * a, y - 0.56 * b)], rule, 0.014)
    line([(x + 2.16 * a, y + 2.219 * b), (x + 0.56 * a, y + 0.56 * b)], rule, 0.014)

shield = [
    (0, 0.421),
    (0.33, 0.304),
    (0.31, -0.024),
    (0.169, -0.287),
    (0, -0.402),
    (-0.184, -0.28),
    (-0.325, -0.031),
    (-0.32, 0.304),
    (0, 0.421),
]
line([(x + i, y + j) for i, j in shield], red, 0.049, 0.006)
line([(x, y + 0.226), (x, y - 0.037)], red, 0.081)
arc(x, y - 0.16, 0.032, red, 0.06)
# Exploded pieces and the side profile.
for i, r in enumerate((0.421, 0.304, 0.184)):
    u = 2.403
    v = 2.73 - i * 0.958
    arc(u, v, r, drawing, 0.027)
    arc(u, v, r * 0.76, drawing, 0.012)
    line([(u - 0.53, v), (u + 0.53, v)], rule, 0.008)
    line([(u, v - 0.54), (u, v + 0.55)], rule, 0.008)
    for j in range(11):
        a = pi * 1.15 + j * 0.068
        line(
            [
                (u + r * 0.832 * cos(a), v + r * 0.832 * sin(a)),
                (u + r * cos(a - 0.11), v + r * sin(a - 0.11)),
            ],
            rule,
            0.012,
        )
arrow(2.046, 0.876, 1.309, 0.656)
arrow(-1.835, 2.48, -1.219, 1.512)
arrow(0.805, -2.278, 0.548, -1.467)
arc(x - 0.081, y, 2.137, red, 0.019, (0.527, 1.237), 0.005)
line([(-0.817, 2.27), (-0.817, 3.7)], rule, 0.012)
for i, (w, h) in enumerate(((2.4, 0.098), (2.24, 0.183), (1.871, 0.235), (1.66, 0.201))):
    box(-0.814, 2.65 + i * 0.166, w, h)
arc(-0.814, 1.286, 2.126, drawing, 0.028, (1.166, 1.978))
box(-0.44, -2.971, 3.414, 0.344)
for j in range(27):
    u = -2.001 + j * 0.121
    line([(u, -3.104), (u, -2.983 if j % 5 else -2.856)])
for j in range(3):
    box(-1.65 + j * 1.328, -3.83, 1.21, 0.97)
    for i in range(4):
        a = -2.17 + j * 1.328
        line([(a, -3.492 - i * 0.19), (a + rng.uniform(0.46, 1.03), -3.492 - i * 0.19)], rule, 0.023)
for mat, (verts, faces) in marks.items():
    mesh("Ink", verts, faces, mat).parent = pad

pad.rotation_euler.z = -0.143
pad.location = (0.142, -0.12, 0.0)
# Pencil, graphite tip and a crimped ferrule.
pencil = group("Yellow pencil", pad)


def along(profile, mat, n=64, smooth=False):
    ob = turned("Pencil part", profile, mat, (0, 0), n, smooth)
    ob.parent = pencil
    ob.rotation_euler.y = pi / 2
    return ob


along([(0.012, 0), (0.061, 0.221), (0.033, 0.254), (0, 0.267)], lead, 32, True)
along([(0.055, 0.201), (0.226, 0.921), (0.201, 0.972), (0, 0.77)], beech, 48, True)
along([(0.206, 0.822), (0.247, 0.995), (0.247, 5.981), (0.01, 5.989), (0.01, 0.88)], mustard, 6)
for j in range(6):
    a = j * pi / 3
    block(
        "Strake", (3.36, 0.21 * cos(a), 0.21 * sin(a)), (4.65, 0.021, 0.015), orange, 0.006
    ).parent = pencil
along([(0.231, 5.88), (0.239, 5.91), (0.239, 6.46), (0.215, 6.47), (0.166, 5.97)], steel, 48)
for j in range(5):
    t = 5.914 + j * 0.11
    along([(0.243, t), (0.245, t + 0.02), (0.211, t + 0.027)], brass, 64)
along([(0.203, 6.41), (0.205, 6.721), (0.185, 6.75), (0.01, 6.753), (0.01, 6.43)], orange)
pencil.rotation_euler.z = 0.716
pencil.location = (1.179, -1.402, 0.94)

# A drafting divider with an adjustment wheel.
compass = group("Dividers")
for sign in (-1, 1):
    foot = group("Foot", compass)
    foot.rotation_euler.z = sign * 0.211
    block("Leg", (0, -1.89, 0.0), (0.233, 3.673, 0.141), brass, 0.029).parent = foot
    block("Leg inset", (0, -2.14, 0.076), (0.052, 2.606, 0.016), bronze, 0.009).parent = foot
    block("Clamp", (0, -3.702, 0.006), (0.256, 0.427, 0.207), steel, 0.022).parent = foot
    head = turned(
        "Spike", [(0.092, 0), (0.048, 0.419), (0.006, 0.88), (0, 0)], nickel, (0, 0), 48, True
    )
    head.rotation_euler.x = pi / 2
    head.location = (0, -3.872, 0)
    head.parent = foot
    ring("Rivet", 0, -3.653, 0.103, 0.059, 0, 0.038, bronze, 0.013, 32).parent = foot
block("Bar", (0, -2.201, 0.074), (1.525, 0.068, 0.068), steel, 0.019).parent = compass
for j in range(7):
    block(
        "Thread", (-0.118 + j * 0.038, -2.201, 0.067), (0.033, 0.351, 0.317), brass, 0.014
    ).parent = compass
ring("Hinge", 0, 0, -0.18, 0.451, 0, 0.37, bronze, 0.065, 80).parent = compass
ring("Hinge", 0, 0, 0.18, 0.378, 0, 0.073, brass, 0.028, 80).parent = compass
ring("Hinge", 0, 0, 0.251, 0.237, 0, 0.027, iron, 0.014, 80).parent = compass
ring("Hinge", 0, 0, 0.259, 0.133, 0, 0.086, steel, 0.031, 8).parent = compass
block("Knob", (0, 0.69, 0), (0.239, 0.711, 0.21), black, 0.034).parent = compass
compass.location = (4.875, 2.072, 0.231)
compass.rotation_euler.z = 0.228

area("Tall window", (-3.441, 4.12, 7.67), 785, (3.625, 4.2), (1, 0.878, 0.791), (0.31, 0, 0))
area("Sun edge", (7.4, 2.2, 3.7), 495, (1.02, 3.87), (1, 0.672, 0.387), (2, 0.32, 0))
area("Cool card", (1, -4.72, 6.2), 103, (4.5, 3), (0.58, 0.727, 1))
aim = Vector((-0.439, -0.002, 0.811))
cam.location = (1.49, -9.081, 16.503)
cam.rotation_euler = (aim - cam.location).to_track_quat("-Z", "Y").to_euler()
optics.lens = 49
optics.dof.focus_distance = (cam.location - Vector((0, 0, 0.82))).length
optics.dof.aperture_fstop = 0.162
scene.view_settings.exposure = -1.04
scene.render.resolution_y = round(args.width / 2.247)
glare.inputs["Strength"].default_value = 0.281
path = args.out / ("field.png" if args.preview else "field.webp")
scene.render.filepath = str(path.resolve())
bpy.ops.render.render(write_still=True)
