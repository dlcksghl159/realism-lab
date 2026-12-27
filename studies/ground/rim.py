"""Original pressed wheel center, drawn in millimeters around the tire axis."""

from math import tau, cos, sin
import math

import bpy
from mathutils import Matrix, Vector

from core import matte
from hardware import lathe, drum, metric, polar, hoop, coating, lettering


def rim():
    """Build a recessed steel dish and separate lug and seam details at the origin."""
    O = (0, 0, 0)
    grey = coating(
        "Hot rolled steel", (0.102, 0.096, 0.079), (0.36, 0.34, 0.292), 0.32, 0.88, 0.04, 0.94, 0.06
    )
    enamel = coating(
        "Warm ivory enamel",
        (0.266, 0.208, 0.139),
        (0.79, 0.712, 0.547),
        0.296,
        0.21,
        0.45,
        0.84,
        0.055,
    )
    bright = coating(
        "Burnished nickel",
        (0.38, 0.345, 0.275),
        (0.81, 0.797, 0.77),
        0.214,
        0.96,
        0.12,
        0.43,
        0.022,
    )
    oxide = coating(
        "Cast iron", (0.013, 0.014, 0.015), (0.096, 0.075, 0.054), 0.541, 0.63, 0, 1.63, 0.137
    )
    seal = coating(
        "Hardened seam", (0.003, 0.004, 0.003), (0.018, 0.022, 0.019), 0.62, 0.06, grain=0.98
    )
    blue = coating(
        "Ocean enamel", (0.012, 0.038, 0.036), (0.036, 0.135, 0.133), 0.245, 0.12, 0.43, 0.94, 0.037
    )
    gold = coating(
        "Spun brass", (0.242, 0.131, 0.039), (0.67, 0.402, 0.143), 0.3, 0.82, 0.05, 0.62, 0.068
    )
    inset = matte("Stamped recess", (0.007, 0.006, 0.004), 0.6, 0.08)
    # The barrel's closed radial section leaves real empty space behind the vents.
    cylinder = [
        (-70, 171),
        (-69, 174),
        (-66, 175),
        (-63, 174),
        (-60, 168),
        (-57, 164),
        (-43, 161),
        (-32, 152),
        (28, 152),
        (37, 157),
        (42, 163),
        (55, 164),
        (59, 167),
        (63, 173),
        (65, 174.3),
        (68, 174.2),
        (71, 172.7),
        (72.5, 170.6),
        (71, 168.2),
        (65, 166),
        (60, 164.1),
        (58, 161.8),
        (55, 160.1),
        (47, 159),
        (44, 156.7),
        (38, 153.7),
        (30, 149.8),
        (24, 145.3),
        (18, 142.9),
        (13, 143),
        (3, 145.8),
        (-34, 146),
        (-39, 150),
        (-46, 154.4),
        (-55, 155),
        (-60, 156),
        (-63, 161),
        (-67, 165.2),
        (-70, 169),
        (-70, 171),
    ]
    lathe("Rolled barrel", O, cylinder, enamel, steps=200, cap=False)
    hoop("Nickel lip", (0, -69.7, 0), 172.8, 1.35, bright)
    hoop("Bead shadow", (0, -62.4, 0), 164.7, 0.96, oxide)
    hoop("Balance line", (0, -39.1, 0), 154, 0.55, oxide)
    # One spun blank with eight true openings. The slope changes under each stamped vent.
    pressing = [
        (-20, 146),
        (-17, 149),
        (1, 149),
        (9, 147.7),
        (18, 143),
        (22, 137.7),
        (24, 133),
        (25, 124),
        (31, 119),
        (34, 114),
        (36, 102),
        (36, 94),
        (34, 87),
        (30, 82),
        (29, 77),
        (32, 72),
        (38, 69),
        (42, 66),
        (43.5, 61),
        (43, 55),
        (39.2, 47),
        (38, 33),
        (40, 29),
        (44, 25),
        (45, 21),
    ]
    dish = lathe("Pressed wheel", O, pressing, enamel, steps=192)
    bpy.context.view_layer.objects.active = dish
    for j in range(8):
        theta = tau * (j + 0.5) / 8
        # Cut only through the broad slope of the dish.
        x, _, z = polar(102.7, theta)
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=48, radius=1, depth=1, location=metric((x, -5, z))
        )
        tool = bpy.context.object
        tool.data.transform(
            Matrix.Rotation(-theta, 4, "Y")
            @ Matrix.Rotation(math.pi / 2, 4, "X")
            @ Matrix.Diagonal(Vector((0.0152, 0.0284, 0.124, 1.0)))
        )
        mod = dish.modifiers.new("Vent", "BOOLEAN")
        mod.object = tool
        mod.operation = "DIFFERENCE"
        mod.solver = "EXACT"
        bpy.context.view_layer.objects.active = dish
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(tool, do_unlink=True)
    edge = dish.modifiers.new("Pressed edges", "BEVEL")
    edge.width = 0.00174
    edge.segments = 4
    edge.limit_method = "ANGLE"
    edge.angle_limit = 0.945
    edge.harden_normals = True
    hoop("Paint break", (0, -23.8, 0), 133.1, 0.74, grey)
    hoop("Pressed ridge", (0, -31.6, 0), 72.38, 0.57, grey)
    # Disc behind the wheel and through-holes, clear of the outer rolling surface.
    drum("Dark inner barrel", O, -55, -19.9, 141, oxide, 1.35, steps=160)
    hoop("Rear edge", (0, 55.8, 0), 138, 1.4, grey)
    for i in range(5):
        a = i * tau / 5 + 0.2
        p = polar(53.0, a)
        drum("Bolt seat", p, 39, 44.2, 12.3, oxide, 0.68, steps=44)
        drum("Washer", p, 43.5, 45.3, 10.6, grey, 0.63, steps=44)
        bolt = drum("Wheel nut", p, 44.6, 59.9, 9.75, bright, 1.3, steps=6)
        for f in bolt.data.polygons:
            f.use_smooth = False
        drum("Stud", p, 59.3, 60.7, 5.5, grey, 0.54, steps=32)
        drum("End mark", p, 60.4, 60.75, 2.05, oxide, 0.1, steps=17)
    lathe(
        "Dust cap",
        O,
        [
            (37.4, 29),
            (40, 32.1),
            (43, 32.5),
            (46, 31.65),
            (49, 29.9),
            (50, 27.8),
            (53, 27.5),
            (58, 26.6),
            (61, 24.4),
            (63, 22),
            (64.2, 16),
            (65.1, 7),
            (65.3, 1),
        ],
        bright,
        steps=96,
    )
    drum("Center enamel", O, 63, 65.63, 20.2, blue, 0.7, steps=80)
    hoop("Insignia", (0, -65.67, 0), 18.1, 0.57, gold, steps=105)
    lettering("07", (0, -65.92, 0), 22.0, bright, 0.21)
    for angle in [2.91, 5.34]:
        v = polar(140, angle, y=-20)
        drum("Peened balance", v, 0, 4.53, 3.7, grey, 0.3, steps=20)
    # Offset valve and brass collar identify rotation on a still symmetric rim.
    a = tau * 0.706
    p = polar(136, a, y=-22)
    axis = Vector((-0.34 * cos(a), -1, -0.34 * sin(a))).normalized()
    drum("Valve seating", p, -1.5, 6.2, 7.85, seal, 0.55, axis, steps=28)
    drum("Valve", p, 3, 28, 4.56, seal, 0.43, axis, steps=28)
    drum("Collar", p, 27, 31, 4.04, gold, 0.35, axis, steps=28)
    drum("Dust seal", p, 30, 39.4, 4.1, inset, 0.5, axis, steps=28)
    for j in range(6):
        drum("Knurl", p, 30.5 + 1.4 * j, 31.1 + 1.4 * j, 4.39, seal, 0.12, axis, steps=26)
