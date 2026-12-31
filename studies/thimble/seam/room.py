"""Quiet interior for a tailor's table. Millimetres, studio axes, Blender 4.5."""
from math import sin, cos, pi, tau, radians, exp
from random import Random

import bpy
from felt import (V, unit, object_at, shader, box, ellipsoid, ring, yarn, lathe, bezier,
                  rgb, sample, P)
from wardrobe import stitch
from show import light, point
from timing import DROP

DOOR = (28, 82, 62)
LOOK = 53
TARGET = (14, 6, 53.4)
SPAN = 171


def palette():
    shader("Timber", "302026 57372e 76492a 4c2c20 906442", .43,
           size=.67, scale=8.51, tooth=.051, grain=(3, .19, 1.54), coat=.06)
    shader("Lacquer", "5a2d1e 9d5130 6d381f bd753c 813e23", .42,
           size=.61, scale=7, tooth=.032, grain=(1, .14, 1.82), coat=.13)
    shader("Door", "0c2026 275459 14323b", .52, size=.76, scale=11,
           grain=(1.6, .84, .1), coat=.15)
    shader("Paper wall", "2f4442 445d59 59716b", .83, size=.4, scale=17)
    shader("Floor", "301913 43271e 68392b 352119", .5, size=.43, scale=7, grain=(2, .28, 1))
    shader("Night", "14202f", .85, shine=.68)
    shader("Gloaming", "618ca6", 1, shine=1.08)
    shader("Window", "9acdf4", .65, shine=2.0)
    shader("Lantern", "ffd77d", .53, shine=5.6)
    shader("Cream", "dcac77 f2d8a2 ffe5bd", .63, size=.23, scale=3.2)
    shader("Blue", "142240 223462 3f5995", .83, size=.25, scale=1.21, fuzz=.22, tooth=.11)
    shader("Velvet", "402447 522447 793857", .76, size=.24, scale=1.54, fuzz=.24)
    shader("Silk", "d68620 f7b42e ffe481", .42, size=.173, scale=1.51, fuzz=.14)
    shader("Pearl", "fff3c7", .22, coat=.7)
    shader("Hem", "c58235 f9c86d ffe59f", .75, size=.21, scale=1.2, fuzz=.15)
    shader("Mineral", "17202b 202632 111923", .54, size=.31)
    shader("Enamel", "1c3b47 165059 1f6664", .28, size=.3, scale=4, coat=.43)


def spool(at, hue, height=23, width=8, angles=(0, 0, 0)):
    bob = object_at(None, "Silk bobbin", at=at, angles=angles)
    h = height / 2
    lathe(bob, "Core", "Bobbin", [(-h, 1.3), (-h, 3.9), (h, 3.9), (h, 1.3)], close=True)
    for s in [-1, 1]:
        lathe(bob, "Turned maple", "Bobbin", [
            (-1, 1.3), (-1, width-.9), (-.86, width-.29), (-.58, width),
            (.59, width), (.93, width-.47), (1, width-.89), (1, 1.3)
        ], close=True, at=(0, 0, s*h))
        ring(bob, "Turned ring", "Patina", (0, 0, s*(h+.94)), width-1.2, .117)
        ring(bob, "Paper label", "Cream", (0, 0, s*(h+1.01)), width*.43, .81)
    r = width-1.29
    lathe(bob, "Wound", hue, [(-h+1, 3), (-h+1, r-.6), (-h+1.4, r), (h-1.4, r),
                              (h-1, r-.6), (h-1, 3)])
    rng = Random(16)
    m = int((height-2.8) / .37)
    for i in range(m):
        a = .15 * sin(i*.7)
        ring(bob, "Spun", hue, (0, 0, (i/(m-1)-.5)*(height-2.8)), r+rng.uniform(-.08, .1),
             .199, segments=48, sides=6, angles=(a, -2*cos(i*.3), 0))
    return bob


def pin(obj, x, y, z, a, hue):
    rod = object_at(obj, "Steel pin", at=(x, y, z), angles=(a, 11, 0))
    yarn(rod, "Nickel", "Silver", [(0, 0, 0), (0, 0, 10)], .14)
    ellipsoid(rod, "Pin head", hue, (0, 0, 10), (1.18, 1.18, 1.22), segments=24)


def cushion(at):
    node = object_at(None, "Tomato", at=at)
    def lobes(q, t, i):
        x, y, z = q
        r = 1 + .04*cos(6*t)
        return x*r, y*r, z-.78*exp(-.09*(x*x+y*y))
    ellipsoid(node, "Velvet", "Tartan", (0, 0, 6.39), (11.7, 11.7, 7), shape=lobes,
              wool=(4, .65, .022), segments=60)
    for i in range(6):
        t = (i+.5)*tau/6
        yarn(node, "Cording", "Poppy", sample(lambda s:
            (11.28*cos(s*pi)*cos(t), 11.28*cos(s*pi)*sin(t), 6.4+7*sin(pi*s)), 30), .17)
    ellipsoid(node, "Felt tuft", "Fir", (0, 0, 13.26), (4.2, 3, .95), segments=20)
    for i, hue in enumerate(["Pearl", "Silk", "Lagoon", "Pearl", "Chilli"]):
        pin(node, -2.5 + (5 if i%2 else 0), 2.9*(i-2), 8.04+1.38*((i+1)%3),
            -13.7*(i-2), hue)
    return node


def button(at, hue, angle=0, r=4.2):
    piece = object_at(None, "Spare button", at=at, angles=(0, 0, angle))
    lathe(piece, "Enamel", hue, [(0, .01), (0, r-.7), (.21, r-.16), (.46, r),
         (1.03, r), (1.4, r-.36), (1.4, r-.72), (1.08, r-1.24), (1.05, .01)])
    ring(piece, "Band", "Gold", (0, 0, 1.31), r-.71, .13)
    for x in [-1, 1]:
        for y in [-1, 1]:
            ellipsoid(piece, "Bore", "Sole", (.89*x, .89*y, 1.035), (.42, .42, .11), segments=14)


def cabinet():
    # The eye sits on the near side. Leave a narrow opening to the blue arcade.
    for i in range(-10, 12):
        box(None, "Plank", "Floor", (i*29, 0, -2.06), (28.86, 470, 4.1), bevel=.32)
    for x, w in [(-105, 196), (123, 146)]:
        box(None, "Plaster", "Paper wall", (x, 87, 83), (w, 6, 170))
        for z in [4, 39, 106]:
            box(None, "Moulding", "Door", (x, 82, z), (w, 4.5, 6), bevel=1)
        for j in range(7):
            box(None, "Rail", "Door", (x-w/2 + 2+j*24, 82, 21), (3.7, 2.6, 36), bevel=.69)
    box(None, "Lintel", "Door", (21.5, 85, 135.6), (66, 12, 37), bevel=1)
    box(None, "Architrave", "Lacquer", (21.5, 79, 116), (73, 7, 7), bevel=.78)
    for x in [-7, 50]:
        box(None, "Jamb", "Timber", (x, 84, 57), (6, 15, 114), bevel=.91)
        box(None, "Brass reveal", "Patina", (x, 75, 55.6), (1.13, 2.1, 111), bevel=.19)
    # An open door in the deep half of the room.
    door = object_at(None, "Door", at=(-4.4, 81, 0), angles=(0, 0, -25.5))
    box(door, "Painted door", "Door", (25.5, 0, 56), (51, 5, 111), bevel=1.1)
    for x in [3.7, 47]:
        box(door, "Stile", "Timber", (x, -3.3, 56), (5, 1.89, 108), bevel=.5)
    for z in [4, 44, 108]:
        box(door, "Rail", "Timber", (25, -3.3, z), (41, 1.89, 5.3), bevel=.5)
    ellipsoid(door, "Latch", "Gold", (47, -6.6, 54), (2.44, 2.8, 2.59))
    box(None, "Distant wall", "Gloaming", (-12, 167, 86), (260, 6, 172))
    for j in range(-7, 5):
        box(None, "Arcade", "Night", (j*21.7, 139, 61), (2.9, 6, 122))
    for j in range(7):
        box(None, "Transom", "Night", (-27, 139, 16+j*17.5), (244, 6, 1.7))
    for x in [-80, -41, -2, 37, 76]:
        ellipsoid(None, "Lantern", "Lantern", (x, 147, 88), (3.3, 3.3, 5.4))
    box(None, "Alcove", "Door", (-116, 5, 102), (8, 364, 205))
    for y in [-56, -19, 18, 56]:
        for x in [21.6, 82.2]:
            box(None, "Table leg", "Lacquer", (x, y, 12.23-DROP/2), (7.14, 6.8, 24.7-DROP), bevel=.8)
            box(None, "Brass shoe", "Patina", (x, y, 1.92), (7.37, 6.92, 3.84), bevel=.42)
    box(None, "Lower rail", "Timber", (52, -56, 20.8-DROP), (57, 4, 6.7), bevel=.52)
    # Pigeonholes and drawers on the other side.
    box(None, "Case", "Timber", (-91, -12, 61), (26, 99, 136), bevel=1.2)
    rng = Random(907)
    for i in range(3):
        for j in range(6):
            y, z = -44+i*32, 11+20*j
            box(None, "Drawer", "Door", (-76, y, z), (3.91, 31.1, 19), bevel=1.3)
            box(None, "Label holder", "Wax", (-73.6, y, z+2.8), (1.35, 16.1, 6.5), bevel=.5)
            box(None, "Blank", "Wax", (-72.8, y, z+2.8), (.27, 14, 4.98))
            for k in range(2):
                box(None, "Old ink", "Wax", (-72.61, y+.4, z+2.3+k*1.7),
                    (.19, rng.uniform(7, 12), .5))
            ellipsoid(None, "Knob", "Patina", (-72.06, y, z-4.2), (2.65, 2.54, 2.1))
    # The workbench runs across the picture.
    old = set(bpy.data.objects)
    box(None, "Bench", "Timber", (52.5, 0, 25.47), (71, 181, 5), bevel=1.21)
    for y in [-34, 0, 34]:
        box(None, "Old joint", "Timber", (52.5, y, 27.954), (70, .56, .11))
    box(None, "Edge band", "Lacquer", (17.6, 0, 24.82), (2.35, 182, 6.19), bevel=1.01)
    box(None, "Rule", "Gold", (19.35, 0, 28.05), (.59, 180, .21), bevel=.09)
    spool((48, -76, 40), "Spin", 22)
    spool((42, -64, 39), "Hem", 20, 6)
    spool((61, 48, 38), "Fir", 18, 10)
    spool((48, 68, 38), "Spin", 18, 8)
    cushion((37, 42, 28.02))
    for i, (x, y, hue) in enumerate([(24, -25, "Enamel"), (37, -33, "Poppy"),
                                     (43, -25, "Cream"), (37, -20, "Gold")]):
        button((x, y, 27.99), hue, 52*i, 3.76 + i*.29)
    yarn(None, "Loose silk", "Hem", bezier((41, -64, 34), (36, -44, 22),
         (62, -65, 34.4), (52, -16, 28.4), 50), .23)
    for obj in set(bpy.data.objects)-old:
        if not obj.parent:
            obj.location.z -= DROP*unit


def lamps():
    light("Amber awning", (121, -55, 166), (13, 0, 46), "ffe9cb", .457, 76, 55)
    light("Horizon", (-22, 46, 125), (2, 4, 57), "ffd196", .16, 35, 62)
    light("Silk card", (66, -150, 86), (5, 0, 61), "fff6dc", .049, 19, 61)
    light("Softbox", (-21, -94, 96), (0, 0, 53), "abcaed", .036, 60, 88)
    light("Door spill", (37, 89, 74), (9, 2, 57), "8fd4ff", .13, 27, 56)
    light("Blue edge", (-36, 42, 78), (0, -3, 61), "7dcaff", .095, 20, 40)
    light("Skylight", (44, 55, 50), (21, 4, 38), "91cbf8", .066, 27, 63)
    light("Silk fill", (54, -6, 37), (16, 0, 45), "ffe4bd", .012, 44, 12)


def lens(scene, width, az=LOOK, pitch=9, span=SPAN, distance=303, focus=TARGET,
         aperture=10, side=False):
    alpha, beta = radians(az), radians(pitch)
    normal = V((sin(alpha)*cos(beta), -cos(alpha)*cos(beta), sin(beta)))
    eye = V(focus) + distance * normal
    data = bpy.data.cameras.new("Quiet hands")
    node = object_at(None, "Camera", data, at=eye)
    scene.camera = node
    data.type = 'ORTHO' if side else 'PERSP'
    data.ortho_scale = unit * span
    data.lens = 36 * distance / span
    data.clip_start = .002
    data.clip_end = 4.
    data.dof.use_dof = not side and aperture > 0
    if data.dof.use_dof:
        data.dof.focus_distance = (distance-2) * unit
        data.dof.aperture_fstop = aperture
        data.dof.aperture_blades = 7
    point(node, focus)
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width * 9 / 16)
    return node
