"""Still photography for Mulberry. Blender 4.5 LTS. All authored distances below in mm."""
import argparse
import json
import math
import random
import sys
from math import cos, sin, pi, tau, sqrt, radians
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--dir", type=Path, default=Path(".local/shade"))
parser.add_argument("--output", default="still.png")
parser.add_argument("--width", type=int, default=1280)
parser.add_argument("--height", type=int, default=720)
parser.add_argument("--samples", type=int, default=40)
parser.add_argument("--device", default="CPU")
parser.add_argument("--shape", choices=("taper", "cylinders"), default="cylinders")
parser.add_argument("--fold", type=int, choices=range(61), default=16)
parser.add_argument("--method", choices=("scale", "chord", "pleat"), default="chord")
parser.add_argument("--camera", choices=("room", "letter", "flower", "collar", "edge", "portrait"), default="room")
parser.add_argument("--turn", type=float, default=0)
parser.add_argument("--lamp", type=float, default=1.0)
parser.add_argument("--exposure", type=float, default=0.0)
parser.add_argument("--save", type=Path)
parser.add_argument("--film", help="Subfolder for a sequence exported by edit.mjs")
parser.add_argument("--frames", type=int, nargs="+")
parser.add_argument("--start", type=int, default=0)
parser.add_argument("--stop", type=int, default=480)
parser.add_argument("--step", type=int, default=1)
parser.add_argument("--resume", action="store_true")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])

rng = random.Random(103)
jitter = rng.uniform
directory = args.dir.resolve()
record = json.loads((directory / "rings.json").read_text(encoding="utf8"))
profile = record[args.shape + "-" + args.method][args.fold]
top, bottom = profile[0]["y"], profile[-1]["y"]
mid = (top + bottom) / 2

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = .008
scene.cycles.max_bounces = 7
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 4
scene.cycles.transmission_bounces = 4
scene.cycles.transparent_max_bounces = 8
scene.cycles.sample_clamp_indirect = 8
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
if args.device != "CPU":
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = args.device
    prefs.get_devices()
    for card in prefs.devices:
        card.use = card.type == args.device
    if not any(card.use for card in prefs.devices):
        raise ValueError("This machine does not offer " + args.device)
    scene.cycles.device = "GPU"
scene.render.resolution_x = args.width
scene.render.resolution_y = args.height
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "8"
scene.render.filepath = str(directory / args.output)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = args.exposure
scene.world = bpy.data.worlds.new("A thread of sky")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes.get("Background")
sky.inputs["Color"].default_value = (.16, .26, .38, 1)
sky.inputs["Strength"].default_value = .05
collection = scene.collection
V = Vector


def m(p):
    return V(p) * .001


def polar(r, a, z, at=(0, 0, 0)):
    x0, y0, z0 = at
    return x0 + r*sin(a), y0 - r*cos(a), z0 + z


def rgb(s):
    def linear(k):
        c = int(s[k:k+2], 16) / 255
        return c / 12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return [linear(i) for i in (0, 2, 4)] + [1]


def instance(name, data, at, mat=None):
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.location = m(at)
    if mat:
        obj.data.materials.append(mat)
    return obj


def shade_parts():
    return [o for o in bpy.data.objects if o.type in ("CURVE", "MESH")]


def mesh(name, points, faces, mat, at=(0, 0, 0), smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata([m(p) for p in points], [], faces)
    data.update()
    if smooth:
        data.polygons.foreach_set("use_smooth", [True]*len(faces))
    return instance(name, data, at, mat)


def lathe(name, steps, mat, at=(0, 0, 0), segments=96, close=False, smooth=True):
    # Outside wall travels up. A closed section returns down its inner wall.
    n = segments
    points = [polar(r, tau*i/n, z) for r, z in steps for i in range(n)]
    loops = len(steps)
    faces = []
    for j in range(loops - 1 + int(close)):
        a, b = j*n, (j+1) % loops * n
        for i in range(n):
            k = (i+1) % n
            faces.append((a+i, a+k, b+k, b+i))
    return mesh(name, points, faces, mat, at, smooth)


def turned(name, center, r, height, mat, wall=None, rounding=.42, segments=96):
    d = wall or r*.99
    lo, hi = -height/2, height/2
    e = min(rounding, d*.32, height*.33)
    cross = [(r-e, lo), (r-.24*e, lo+.24*e), (r, lo+e), (r, hi-e), (r-.24*e, hi-.24*e),
             (r-e, hi), (r-d+e, hi), (r-d, hi-e), (r-d, lo+e), (r-d+e, lo)]
    return lathe(name, cross, mat, center, segments, True)


def hoop(name, r, z, tube, mat, segments=144, sides=8, at=(0, 0, 0)):
    steps = [(r+tube*cos(tau*j/sides), z+tube*sin(tau*j/sides)) for j in range(sides)]
    return lathe(name, steps, mat, at, segments, True)


def drop(name, center, radii, mat, segments=16):
    x, y, z = radii if isinstance(radii, tuple) else (radii,)*3
    steps = [(cos(a), sin(a)) for a in [-pi/2 + pi*j/10 for j in range(11)]]
    obj = lathe(name, steps, mat, center, segments)
    obj.scale = (x, y, z)
    return obj


def block(name, center, side, mat, edge=0, angles=(0, 0, 0)):
    dx, dy, dz = (v/2 for v in side)
    points = [(x, y, z) for z in (-dz, dz) for y in (-dy, dy) for x in (-dx, dx)]
    faces = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)]
    obj = mesh(name, points, faces, mat, center, False)
    obj.rotation_euler = angles
    if edge:
        bevel = obj.modifiers.new("Soft worn edges", "BEVEL")
        bevel.width = edge*.001
        bevel.segments = 3
        bevel.harden_normals = True
    return obj


def aim(obj, normal, axis="Z"):
    obj.rotation_euler = V(normal).to_track_quat(axis, "Y").to_euler()
    return obj


def bar(name, a, b, r, mat, segments=18, round_cap=.11):
    d = V(b)-V(a)
    obj = turned(name, (V(a)+V(b))*.5, r, d.length, mat, None, round_cap, segments)
    return aim(obj, d)


def threads(name, lines, radius, mat, detail=1):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_resolution = detail
    curve.bevel_depth = radius * .001
    curve.use_fill_caps = True
    for strand in lines:
        spl = curve.splines.new("POLY")
        spl.points.add(len(strand)-1)
        for point, p in zip(spl.points, strand):
            point.co = (*m(p[:3]), 1)
            if len(p) == 4:
                point.radius = p[-1]
    return instance(name, curve, (0, 0, 0), mat)


def mat_base(name, color, rough=.48, metal=0, coat=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    b = mat.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = rgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .22
    return mat


def bsdf(mat):
    return mat.node_tree.nodes.get("Principled BSDF")


def add(mat, kind, loc):
    n = mat.node_tree.nodes.new("ShaderNode" + kind)
    n.location = loc
    return n


def wire(mat, start, end):
    mat.node_tree.links.new(start, end)


def grain(mat, scale, detail=3, rough=.54, warp=.15, ratio=None, offset=0):
    coord = add(mat, "TexCoord", (-1160, offset))
    socket = coord.outputs["Object"]
    if ratio:
        mul = add(mat, "VectorMath", (-980, offset))
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = ratio
        wire(mat, socket, mul.inputs[0])
        socket = mul.outputs[0]
    tex = add(mat, "TexNoise", (-730, offset))
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = detail
    tex.inputs["Roughness"].default_value = rough
    tex.inputs["Distortion"].default_value = warp
    wire(mat, socket, tex.inputs["Vector"])
    return tex.outputs["Fac"]


def colors(mat, fac, palette, start=.22, stop=.78):
    node = add(mat, "ValToRGB", (-470, 95))
    knots = node.color_ramp.elements
    knots[0].position = start
    knots[1].position = stop
    for i, s in enumerate(palette):
        e = knots[0] if i == 0 else knots[-1] if i == len(palette)-1 else knots.new(start+(stop-start)*i/(len(palette)-1))
        e.color = rgb(s)
    wire(mat, fac, node.inputs[0])
    wire(mat, node.outputs[0], bsdf(mat).inputs["Base Color"])


def bump(mat, height, distance=.08, power=.28):
    b = add(mat, "Bump", (-380, -290))
    b.inputs["Strength"].default_value = power
    b.inputs["Distance"].default_value = distance*.001
    wire(mat, height, b.inputs["Height"])
    wire(mat, b.outputs["Normal"], bsdf(mat).inputs["Normal"])


def worn(name, palette, scale, rough, metal=0, coat=0, ratio=None, size=.032):
    mat = mat_base(name, palette[0], rough, metal, coat)
    fac = grain(mat, scale, 3.2, .57, .34, ratio)
    colors(mat, fac, palette)
    bump(mat, grain(mat, 1850, 2, .54, .1, None, -390), size)
    return mat


def glow(name, col, strength):
    mat = mat_base(name, col)
    bsdf(mat).inputs["Emission Color"].default_value = rgb(col)
    bsdf(mat).inputs["Emission Strength"].default_value = strength
    return mat


def light(name, loc, rgb_hex, energy, size, target=None, h=None):
    data = bpy.data.lights.new(name=name, type="AREA" if target else "POINT")
    obj = instance(name, data, loc)
    data.color = rgb(rgb_hex)[:3]
    data.energy = energy
    if target:
        data.shape = "RECTANGLE" if h else "DISK"
        data.size = size*.001
        if h:
            data.size_y = h*.001
        aim(obj, V(target)-V(loc), "-Z")
    else:
        data.shadow_soft_size = size*.001
    return obj


def shade_stock():
    paper = mat_base("Camellias | mulberry pulp", "ffe4ad", .72)
    ink = add(paper, "TexImage", (-1050, 265))
    ink.image = bpy.data.images.load(str(directory/"paper.png"))
    ink.interpolation = "Cubic"
    leaf = ink.outputs["Color"]
    wire(paper, leaf, bsdf(paper).inputs["Base Color"])
    bsdf(paper).inputs["Specular IOR Level"].default_value = .18
    bsdf(paper).inputs["Sheen Weight"].default_value = .1
    bump(paper, grain(paper, 1680, 3.5, .46, .18, (.82, .81, 1.51), -405), .125, .63)
    back = add(paper, "BsdfTranslucent", (0, 320))
    wire(paper, leaf, back.inputs["Color"])
    mix = add(paper, "MixShader", (326, 108))
    mix.inputs[0].default_value = .51
    wire(paper, bsdf(paper).outputs[0], mix.inputs[1])
    wire(paper, back.outputs[0], mix.inputs[2])
    out = paper.node_tree.nodes.get("Material Output")
    out.location = (586, 108)
    wire(paper, mix.outputs[0], out.inputs["Surface"])
    return paper


lacquer = worn("Smoked plum lacquer", ("0d090d", "200e12", "361a16", "582a1c"), 144, .26, .02, .39, (1, 1, 4.3))
black = worn("Blackened brass", ("161020", "181717", "54352c", "151b1c"), 133, .29, .72, .13)
gold = worn("Polished brass", ("553119", "935322", "de943f", "fad688"), 97, .25, .87, .12)
bamboo = worn("Split bamboo", ("7d461f", "b77539", "d6964f", "f1b868"), 88, .58, ratio=(.62, .65, 4.1))
vinyl = mat_base("Red over black", "831913", .32, .11, .42)
linen = mat_base("Tied ramie", "ccad80", .68)
cap_band = mat_base("Warm undercoat", "573428", .55)
rope = mat_base("Smoked cord", "362024", .56)
silk = [mat_base("Thread", c, .54) for c in ("a92716", "701815", "971e12", "b8351a", "7c130f", "ea622c")]
for s in silk:
    bsdf(s).inputs["Sheen Weight"].default_value = .19


def make_paper(profile, existing=None):
    sides, splits = 352, 5
    n = len(profile)-1
    points, faces, uv = [], [], []
    for j in range(n*splits+1):
        k = min(j//splits, n-1)
        a, b = profile[k:k+2]
        t = j/splits-k
        r = a["r"]+(b["r"]-a["r"])*t
        z = a["y"]+(b["y"]-a["y"])*t
        v = j / (n*splits)
        # Damp the pasted edge. The mathematical study uses the unperturbed section.
        flex = sin(pi*j/(splits*2))**2
        for i in range(sides):
            angle = (i/sides-.5)*tau
            roll = sin(13*angle + 12*v) + .6*sin(7*angle - 9*v)
            corrugation = sin(39*angle + 8*v)*cos(91*v + 13*angle)
            wave = .33*roll + .17*corrugation + .095*sin(97*angle + 104*v)
            drum = .11*sin(15*angle+3*v)
            points.append(polar(r+flex*wave+drum, angle, z + flex*.19*roll))
    if existing:
        vertices = existing.data.vertices
        assert len(vertices) == len(points)
        vertices.foreach_set("co", [v*.001 for p in points for v in p])
        existing.data.update()
        return existing
    paper = shade_stock()
    for j in range(n*splits):
        v1, v2 = 1-j/(n*splits), 1-(j+1)/(n*splits)
        for i in range(sides):
            k = (i+1) % sides
            p, q = j*sides+i, j*sides+k
            faces.append((p, p+sides, q+sides, q))
            u, w = i/sides, (i+1)/sides
            uv.extend((u, v1, u, v2, w, v2, w, v1))
    obj = mesh("All fourteen bands | one continuous block print", points, faces, paper)
    uv_layer = obj.data.uv_layers.new(name="Printed side")
    uv_layer.data.foreach_set("uv", uv)
    return obj


def tie(name, axis, center, height, radius, mat, turns, width, strands=3):
    direction = V(axis).normalized()
    a = direction.orthogonal().normalized()
    b = direction.cross(a).normalized()
    lines = []
    segments = max(int(turns*16), 32)
    for k in range(strands):
        line = []
        for i in range(segments+1):
            u = i/segments
            theta = tau * (turns*u + k/strands)
            d = (u-.5)*height
            line.append(V(center)+direction*d+radius*(a*cos(theta)+b*sin(theta)))
        lines.append(line)
    threads(name, lines, width, mat)


def tie_back(a, b, mat, width):
    d = V(b)-V(a)
    tie("Braided cord", d, (V(a)+V(b))/2, d.length, width*.5, mat, d.length/11, width*.5)


def ring_band(up):
    z = top if up else bottom
    r = profile[0 if up else -1]["r"]
    sign = 1 if up else -1
    def f(v):
        return z+sign*v
    height = 13 if up else 10.6
    turned("Lacquer collar", (0, 0, f(height/2-3)), r+2.3, height, lacquer, 7, 1.1, 192)
    for dz, size, material in [(-2, .43, gold), (-.4, .41, vinyl), (height-5.2, .48, gold),
                               (height-3, 1.02, black)]:
        hoop("Collar edge", r+2.19, f(dz), size, material)
    turned("Seat", (0, 0, f(height-2.5)), r+1.7, 2.65, black, 14, .82, 192)
    turned("Rolled lip", (0, 0, f(height-.4)), r-4.8, 2.6, lacquer, 6.4, .64, 192)
    hoop("Inside lip", r-10.9, f(height+.62), .54, gold)
    hoop("Inner shadow", r-5.9, f(-2.1), .81, cap_band)
    for i in range(24):
        a = (i+.45)*tau/24
        h = f(height*.5-3)
        p = polar(r+2.31, a, h)
        nail = drop("Peened stud", p, (1.18, .55, 1.18), gold)
        nail.rotation_euler[2] = a
        if i % 6 == 0:
            plate = block("Keeper", polar(r+2.42, a, h), (9.5, 1, height-2.5), black, .48, (0, 0, a))
            drop("Rivet", polar(r+3, a, h), (1.6, 1.6, 1.55), gold)
            for v in (-3.12, 3.12):
                block("Bead", polar(r+3.03, a, h+v*sign), (7.6, .24, .68), gold, .1, (0, 0, a))
    if up:
        for a in [-.78, .96, pi]:
            start = polar(r-8, a, f(height+5.3))
            eye = hoop("Bail ring", 4, 0, .98, gold, 32, at=start)
            eye.rotation_euler = (pi/2, 0, a)
            tie_back(V(start)+V((0, 0, 3)), (0, 0, 254), rope, 1.62)
        turned("Bail clasp", (0, 0, 254), 5.6, 12, black)
        hoop("Ferrule", 5.59, 258, .57, gold)
        tie_back((0, 0, 256), (0, 0, 480), rope, 3.24)
    else:
        for i in range(6):
            a = tau*i/6
            bar("Guard", (0, 0, f(height-2)), polar(r-9, a, f(height-2)), .92, black)
        for rr in (17, 37, 72):
            hoop("Wire guard", rr, f(height-2), .91, black)
        turned("Holder", (0, 0, f(height-1.6)), 12, 5, black)
        turned("Brass button", (0, 0, f(height+1.5)), 5.6, 4, gold)


def fringe(center):
    x, y, z = center
    tie_back((x, y, z), (x, y, z-13), silk[2], 1.65)
    drop("Cinnabar", (x, y, z-12), 4.18, vinyl)
    turned("Knot cap", (x, y, z-18.3), 3.9, 5.7, gold)
    tie("Silk knot", (0, 0, 1), (x, y, z-23), 5.6, 3.3, silk[1], 6.5, .47, 1)
    hoop("Binding", 3.5, z-21, .49, gold, 28, at=(x, y, 0))
    for j, mat in enumerate(silk):
        lines = []
        for i in range(28):
            a = jitter(0, tau)
            r = sqrt(jitter(0, 1))
            h = jitter(32, 39)
            w = jitter(-1, 1)
            def point(t):
                rad = r*(2.4+3.9*t+.6*sin(15*t+a))
                xx, yy, zz = polar(rad, a+.25*t, -23-t*h, center)
                return xx-2.8*t*t+w*sin(t*5), yy+.59*cos(11*t+a), zz, 1.1-.52*t
            lines.append([point(k/16) for k in range(17)])
        threads("Silk fringe", lines, .21, mat, 0)


def assemble():
    fabric = make_paper(profile)
    ribs, stitches, cords, bulbs = [], [], [], []
    for item in profile[::2]:
        r, z = item["r"], item["y"]
        ribs.append((hoop("Bamboo", r-.69, z, .89, bamboo, 224),
                     hoop("Paper around the rib", r-.21, z, .49, linen, 224)))
    for a in (1.35, -1.65, 2.74):
        pts = [polar(d["r"]-.87, a, d["y"]) for d in profile]
        cords.append((a, threads("Longitudinal thread", [pts], .48, linen)))
        ties = []
        for d in profile[2:-1:2]:
            r, z = d["r"], d["y"]
            for sign in (1, -1):
                ties.append([polar(r-.35+.94*sin(t*pi/8), a+sign*(t-4)*.0041, z-1.1+t*.275) for t in range(9)])
        stitches.append((a, threads("Crossed ties", ties, .29, linen, 1)))
    ring_band(True)
    fixed = set(shade_parts())
    ring_band(False)
    fringe((0, 0, bottom-14))
    sliding = [(part, part.location.z) for part in shade_parts() if part not in fixed]
    mount = instance("Shade assembly | angle " + str(args.fold), None, (0, 0, 0))
    for obj in shade_parts():
        obj.parent = mount
    mount.rotation_euler[2] = radians(args.turn)
    height = top-bottom
    for i, f in enumerate([-.09, .04]):
        bulbs.append((f, light("Inside", (0, 0, mid+height*f), ("ff881f", "ffba56")[i], args.lamp*1.24, 31)))
    return fabric, ribs, mount, sliding, cords, stitches, bulbs


fabric, ribs, mount, sliding, cords, stitches, bulbs = assemble()


# A copyist's room by the window. The camera sees the horizontal fibers on the long tabletop.
desk_z = -256


def boards(name, shades, grain_axis):
    item = mat_base(name, shades[0], .41, .024, .12)
    g = grain(item, 25, 4.8, .56, .64, grain_axis)
    colors(item, g, shades, .24, .76)
    bump(item, g, .12, .26)
    return item


sapele = ("180f0c", "532718", "6e301b", "a06437", "78351c", "31160e")
aged = ("160e12", "331914", "46221b", "75412d", "4f2216", "27180f")
woods = [boards("Oiled boards", s, (.24, 4.44, 3.88)) for s in (sapele, aged)]
oak = boards("Rails", ("191419", "291717", "4e2920", "3e2726"), (5.1, 1.4, .37))
paper_wood = boards("Lighter wood", ("4d2f22", "9f6433", "a78260", "653b27"), (5.1, 1.4, .37))
ash = worn("Weathered indigo", ("07181e", "142b30", "2c4644", "4c524a"), 7, .8, size=.19)
bristle = mat_base("Goat hair", "d9af84", .64)
ink_tip = mat_base("Dried ink", "180f13", .54)
clay = worn("Crazed celadon", ("0f3131", "28514b", "668e7c", "9aa275", "9a7148"), 25, .26, .04, .63, (1, 1, 2.5), .056)
jade = worn("White glaze", ("64756f", "88a49d", "b8bca0", "d0b577"), 19, .23, .02, .6)
chalk = worn("Made paper", ("ac8857", "d0a571", "dcbe88", "d8ccb2"), 31, .66)
blue = mat_base("Cobalt wash", "193641", .36, .06, .37)
red_dust = worn("Seal paste", ("4a140f", "7d180d", "d43015", "ed6b30"), 42, .64)
cinnabar = mat_base("Seal stone", "84231a", .27, .12, .38)
for i in range(12):
    depth = jitter(100, 113)
    y = -523+106*i
    block("Trestle board", (jitter(-200, 200), y, desk_z-18+jitter(-.2, .2)), (1730, 105, 36), woods[int(i in (0, 3, 5, 9))], 1.33)
    for p in (-386, 399):
        turned("Nail", (p+jitter(-2, 2), y-30, desk_z-.34), 2.42, .5, black, segments=24)
    hair = []
    for j in range(15):
        u, v = jitter(-477, 495), y+jitter(-50, 50)
        length = jitter(12, 67)
        hair.append([(u+j*length/6, v+jitter(-.3, .3), desk_z+.055, sin(pi*j/6)) for j in range(7)])
    threads("Scrape", hair, .13, oak, 0)

# Tall paper panels and a sliver of open dusk through the sliding frame.
block("Back wall", (670, 903, 206), (995, 31, 1520), ash)
block("Lintel", (0, 803, 444), (1790, 96, 88), woods[1], 3)
for x in (-760, -429, -95, 223):
    block("Jamb", (x, 755, 155), (36, 43, 1240), oak, 1.8)
for i in range(18):
    x = -765+i*55
    block("Window stave", (x, 810, 140), (6, 9, 1170), oak, .89)
for z in range(-297, 413, 101):
    block("Rail", (-260, 803, z), (978, 11, 7.5), woods[1], 1)
    for x in range(-687, 202, 110):
        if (z+297)//101 in (1, 5):
            block("Sill", (x, 801, z+32), (39, 9, 5), woods[0], .8)
            block("Detail", (x+17, 801, z+17), (5, 9, 33), oak, .76)
            block("Detail", (x-17, 801, z+17), (5, 9, 33), oak, .76)
for x in (-600, -261):
    pane = glow("A tree through paper", "497484", .44)
    colors(pane, grain(pane, 8, 4, .66, .25, None), ("162533", "2a4554", "496d7e", "80afba"))
    wire(pane, bsdf(pane).inputs["Base Color"].links[0].from_socket, bsdf(pane).inputs["Emission Color"])
    block("Lattice paper", (x, 843, 135), (329, 5, 1180), pane)
block("Haze", (-56, 1640, 237), (2440, 50, 1820), glow("Winter sky", "35536b", .32))
flecks = [glow("Window glints", c, e) for c, e in (("84d1dd", 4.2), ("aedbea", 1.4), ("ff9b44", 2.7), ("ffde91", 3.5))]
for i in range(34):
    x = jitter(23, 452)
    z = jitter(-58, 161)+.16*x
    r = jitter(2.5, 10)
    drop("Distant glint", (x, jitter(1190, 1561), z), (r, r, r*.85), flecks[rng.randrange(len(flecks))], 12)
# Dark shelves in the background give a second light somewhere to land.
for x in (254, 627):
    block("Dresser leg", (x, 538, -30), (37, 64, 602), oak, 1.8)
for z in (-172, 16, 233):
    block("Plinth", (450, 607, z), (576, 209, 26), woods[1], 2.2)
for x in (312, 426, 539):
    block("Drawer", (x, 623, -79), (111, 201, 153), woods[1], 1.17)
    block("Lock", (x, 520, -68), (24, 4, 32), black, 1.52)
    drop("Knob", (x, 514, -68), (5, 7, 5), gold, 24)
for i in range(9):
    x = 507+i*16
    block("Book", (x, jitter(527, 555), 88), (15, 106, jitter(106, 139)), (oak, blue, lacquer, chalk)[i%4], .65)
    block("Title strip", (x, 488, 81), (9, 1, 62), chalk, .43)

def vase(at, size, material):
    outline = [(1, 0), (28, 0), (30, 1), (30, 6), (34, 8), (41, 17), (48, 34), (50, 53),
               (48, 69), (45, 78), (39, 88), (32, 95), (26, 99), (22, 104), (19, 110),
               (18, 119), (19, 126), (21, 131), (24, 132), (24, 134), (21, 136), (16, 136),
               (15, 133), (14, 115), (17, 102), (24, 84), (29, 60), (0, 31)]
    body = lathe("Porcelain", [(r*size, h*size) for r, h in outline], material, at, 96)
    soften = body.modifiers.new("Throwing", "SUBSURF")
    soften.levels = 1
    soften.render_levels = 2
    for r, z, thickness, mat in [(23.14, 132, 1, gold), (20, 108, .64, blue), (19.37, 110, .37, blue),
                                (47.8, 69, .7, blue), (48.3, 66, .33, blue), (31, 7, .94, gold)]:
        hoop("Brush line", r*size, z*size, thickness*size, mat, 108, at=at)

vase((494, 501, 246), 1.15, lacquer)
vase((307, 588, 29), 1.02, jade)
vase((435, 581, 29), .77, blue)
for i in range(3):
    x, h = [(296, 150), (361, 103), (458, 172)][i]
    base = (x, 500-i*23, 250)
    turned("Pendant", (x, base[1], 250+h/2), 4, h, gold)
    drop("Little light", (x, base[1], 250+h), (6, 6, 14), flecks[3])
light("Back of desk", (397, 382, 159), "ff902f", .43, 120)

# A slender branch set beside the work. The buds repeat the dot of red on the paper.
oxblood = mat_base("Blade", "172321", .42, .02, .38)
blade = mat_base("Old blade", "2d3e2b", .51, .02, .24)
stamen = mat_base("Pollen", "d99032", .61)
bark = worn("Bark", ("261720", "402117", "522d1b", "855b35"), 384, .73, size=.25)
petals = [mat_base("Quince", c, .71) for c in ("971017", "b11e12", "e35235", "c53b2c", "ce3328")]
for petal in petals:
    bsdf(petal).inputs["Subsurface Weight"].default_value = .012


def bloom(p, size):
    center = V(p)
    drop("Bud", center, (size*.41, size*.36, size*.39), rng.choice(petals))
    if size < 8:
        return
    n = V((jitter(-.63, .55), -1, jitter(-.12, .82))).normalized()
    u = n.orthogonal().normalized()
    v = n.cross(u)
    for i in range(7):
        a = tau*i/7+jitter(-.11, .17)
        ray = u*cos(a)+v*sin(a)
        t = center+ray*size*.46+n*jitter(-.13, .17)*size
        part = drop("Paper blossom", t, (size*.42, size*.14, size*.62), rng.choice(petals))
        part.rotation_euler = (ray+n*jitter(-.04, .4)).to_track_quat("Z", "Y").to_euler()
    for i in range(8):
        p = center+size*(n*jitter(.38, .5)+v*jitter(-.21, .21)+u*jitter(-.21, .21))
        drop("Pollen", p, size*.063, stamen, 9)


def sprig(knots, thickness, flowers=True):
    spans = []
    for k, (a, b) in enumerate(zip(knots, knots[1:])):
        weight = 1-k/len(knots)
        for j in range(5):
            v = V(a).lerp(V(b), j/5)
            if j:
                v += V((jitter(-.77, .77), jitter(-.94, .94), jitter(-.71, .71)))
            spans.append((*v, weight*jitter(.92, 1.27)))
    spans.append((*knots[-1], .1))
    threads("Woody stem", [spans], thickness, bark, 2)
    if flowers:
        bloom(knots[-1], jitter(6, 12))
        for a in knots[1:-1]:
            d = V((jitter(-1, 1), jitter(-1, .78), jitter(-.13, 1.6))).normalized()
            b = V(a)+d*jitter(7.6, 14)
            bar("Stem", a, b, .74, bark, 7)
            bloom(b, jitter(4.8, 14))
            for i in range(2):
                r = jitter(14, 25)
                normal = V((jitter(-1, 1), jitter(-1, 1), jitter(-.22, .65))).normalized()
                leaf = drop("Sprig", V(a)+normal*r, (r*.29, 1.6, r), (oxblood, blade)[i], 12)
                aim(leaf, normal)

vase((-303, 63, desk_z), 1.31, clay)
sprig([(-301, 58, -134), (-301, 45, -51), (-330, 69, -6), (-346, 54, 38), (-382, 47, 74),
       (-399, 36, 141), (-472, 68, 195)], 5.6, False)
sprig([(-330, 69, -6), (-333, 53, 47), (-292, 62, 137), (-312, 58, 166), (-301, 46, 225)], 3.7)
sprig([(-292, 62, 137), (-260, 42, 158), (-208, 60, 162), (-165, 55, 214)], 1.6)
sprig([(-345, 54, 38), (-360, 10, 102), (-344, -1, 144)], 2.28)
sprig([(-315, 58, -29), (-288, 54, 9), (-236, 32, 20), (-219, 8, 42)], 2.01)
sprig([(-294, 52, -111), (-284, 55, -67), (-272, 44, -31), (-243, 35, -15), (-194, 14, -18), (-154, 38, 1)], 2.83)
sprig([(-346, 54, 38), (-402, 17, 23), (-438, 29, 47)], 2.4)
sprig([(-399, 36, 141), (-378, 54, 214), (-397, 32, 266)], 2.2)


def brush(a, b, r, case, hairs):
    d = (V(b)-V(a)).normalized()
    bar("Brush", a, b, r, case, 25, .31)
    for offset, length, size, mat in ((-5, 18, 1.04, lacquer), (-12, .7, 1.1, gold), (1, .68, 1.09, gold),
                                      (4.5, 2.6, 1.06, black)):
        p = V(b)+d*offset
        bar("Mount", p, p+d*length, r*size, mat, 24)
    point = [(r*.83, 4), (r*.96, r+6), (r*.85, 6+2*r), (r*.54, 7+3.3*r), (r*.09, 7+6*r)]
    obj = lathe("Bristles", point, hairs, b, 26)
    aim(obj, d)
    tip = lathe("Ink", [(r*.57, 7+3.28*r), (r*.35, 7+4.52*r), (0, 7+r*6.4)], ink_tip, b, 20)
    aim(tip, d)


# Brushes in a jar, a chop and the red paste dish.
holder = (302, 103, desk_z)
turned("Brush holder", (302, 103, desk_z+52), 38, 104, bamboo, 4, 2.4)
for i in range(34):
    a = tau*i/34
    block("Reed", polar(37, a, 52, holder), (6, 3, 96), rng.choice((paper_wood, paper_wood, bamboo)), 1.1, (0, 0, a))
for z in (8, 88, 93):
    hoop("Ring", 39, z, 1.31, black, 86, at=holder)
for i in range(11):
    angle = i*2.4
    r = jitter(3.25, 6.5)
    tip = polar(jitter(22, 75), angle, jitter(142, 261), holder)
    a = polar(12, angle+pi, 8, holder)
    brush(a, tip, r, rng.choice((bamboo, paper_wood, black, lacquer)), bristle)
for x, y, r in [(159, -19, 37), (358, -81, 44)]:
    at = (x, y, desk_z+.33)
    turned("Dish", (x, y, desk_z+7), r, 14, jade, 5, 2.8)
    hoop("Band", r, 10.82, .57, blue, 72, at=at)
    turned("Sealing paste", (x, y, desk_z+11), r-3, 5, red_dust if r == 37 else ink_tip, segments=66)
block("Maker's mark", (223, 8, desk_z+22), (25, 25, 44), cinnabar, 2.26, (0, 0, -.39))
drop("Seal finial", (223, 8, desk_z+50), 10, cinnabar, 19)
block("Rest", (240, -146, desk_z+8), (44, 54, 16), jade, 4.2)
brush((392, -129, desk_z+5), (138, -152, desk_z+28), 5, lacquer, bristle)
brush((453, -122, desk_z+5), (173, -133, desk_z+25), 4.7, paper_wood, ink_tip)
for i in range(4):
    book = (253+i*3, 272-i*4, desk_z+11+i*22)
    tilt = (0, 0, -.2+jitter(-.1, .1))
    block("Folio", book, (191, 124, 20.5), chalk, 1.42, tilt)
    for k in (-1, 1):
        block("Binding", V(book)+V((0, 0, k*10.3)), (195, 126, 1.3), blue, .48, tilt)

# Trimmings, spent flowers and soft shadows in front of the focal plane.
for i in range(29):
    x = rng.choice((-216, 136)) + jitter(-76, 75)
    y = jitter(-217, 120)
    fleck = drop("Spent petal", (x, y, desk_z+jitter(.4, 1)), (jitter(2, 5.4), jitter(4, 9), .8), rng.choice(petals))
    fleck.rotation_euler[2] = jitter(0, tau)
for h, row in enumerate([3, 2]):
    for i in range(row):
        axis = V((1, -.3, 0)).normalized()
        side = V((.3, 1, 0)).normalized()
        pos = V((-223, -105, desk_z+16.2+h*27.72)) + side*(i-row/2)*32 + axis*jitter(-23, 17)
        obj = turned("Paper roll", pos, 16, 243, chalk, 10, .24)
        aim(obj, axis)
        for a in [1, -1]:
            aim(hoop("Knot", 16.3, 0, 1.07, rope, 38, at=pos+axis*a*71), axis)
            for k in range(4):
                aim(hoop("Ply", 7.2+2.5*k, 0, .13, bamboo, 36, at=pos+axis*a*121.5), axis)


light("Fall of the twig", (-251, -45, 61), "ff9245", .18, 75)
light("A sliver on the fold", (291, -38, 210), "ffbd82", 1.6, 66, (0, -62, 0), 174)
light("Sunken glow", (-47, -138, -172), "f48c40", .13, 42, (0, 1, -149), 90)
def spill(name, pos, target, watt, size, angle, blend, shade):
    lamp = bpy.data.lights.new(name, "SPOT")
    lamp.energy = watt
    lamp.shadow_soft_size = size/1000
    lamp.color = rgb(shade)[:3]
    lamp.spot_size = radians(angle)
    lamp.spot_blend = blend
    aim(instance(name, lamp, pos), V(target)-V(pos), "-Z")

spill("Moon on the sleeve", (-420, -123, 600), (-93, -20, 46), 11, 90, 37, .88, "82bffe")
spill("Apricot edge", (630, -13, 170), (222, 0, -200), 5, 70, 31, .77, "ff9737")

# Motes with a low mean radiance in the reflected light.
dust = [
    glow("Fiber", "ffc374", 1.36), glow("Fiber", "f19760", .74),
    glow("Fiber", "ace1fa", .77), glow("Fiber", "ffecb3", .86)
]
for i in range(205):
    x, y, z = jitter(-453, 453), jitter(-367, 475), jitter(-197, 234)
    if x*x+y*y < 150**2 or abs(x) < 101 and y < 0:
        continue
    radius = jitter(.15, .63)
    drop("Fiber in the air", (x, y, z), (radius, radius*.62, radius*.66), rng.choice(dust), 6)


# A diffuse strip reflected along the rim and a cold window on camera left.
light("Sky through a lattice", (-625, 280, 426), "9edfff", 9.5, 475, (0, 0, -60), 632)
light("Table side", (506, -250, 316), "ffb685", 1.06, 213, (0, 0, -80), 122)
light("Eyelight", (-267, -385, 278), "ffd7be", .72, 156, (0, 0, 0), 83)
light("Blue seam", (350, 370, 322), "89c1ff", 2.29, 185, (0, 0, 0))

poses = {
    "room": ((-327, -1250, -29), (-75, 0, -18), 56, (-21, -89, 31), 2.5),
    "letter": ((-412, -1140, 16), (-112, 0, -9), 53, (-24, -85, 38), 2.1),
    "flower": ((-216, -402, 84), (-16, -66, mid+12), 79, (-25, -96, mid+22), 8),
    "collar": ((226, -543, 218), (46, -60, 121), 88, (53, -86, 146), 7.5),
    "edge": ((640, -213, 161), (55, -16, 41), 70, (86, -46, 66), 5.6),
    "portrait": ((103, -902, -39), (0, 0, -11), 55, (6, -93, 13), 3.8),
}
eye, toward, lens, focus, fstop = poses[args.camera]
camera = bpy.data.cameras.new("Still camera")
scene.camera = aim(instance("Camera", camera, eye), V(toward)-V(eye), "-Z")
camera.lens = lens
camera.sensor_width = 36
camera.clip_start = .008
camera.dof.use_dof = True
camera.dof.aperture_fstop = fstop
camera.dof.focus_distance = m(V(focus)-V(eye)).length
camera.dof.aperture_blades = 9
camera.dof.aperture_rotation = .26
if args.save:
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(args.save.resolve()))


def place_shade(frame):
    new = frame["profile"]
    assert abs(frame["bottom"] - new[-1]["y"]) < 1e-8
    assert new[0]["y"] == profile[0]["y"]
    assert new[0]["r"] == new[-1]["r"] == 100
    make_paper(new, fabric)
    for j, parts in enumerate(ribs):
        for part in parts:
            part.location.z = (new[2*j]["y"] - profile[2*j]["y"]) * .001
    for angle, cord in cords:
        for point, d in zip(cord.data.splines[0].points, new):
            point.co = (*m(polar(d["r"]-.87, angle, d["y"])), 1)
    for angle, stitches_obj in stitches:
        for j, strand in enumerate(stitches_obj.data.splines):
            d = new[2*(j//2+1)]
            sign = -1 if j%2 else 1
            for t, point in enumerate(strand.points):
                y = d["y"]-1.1+t*.275
                a = angle+sign*(t-4)*.0041
                point.co = (*m(polar(d["r"]-.35+.94*sin(t*pi/8), a, y)), 1)
    for part, z in sliding:
        part.location.z = z+(frame["bottom"]-bottom)*.001
    mount.rotation_euler[2] = radians(frame["turn"])
    for fraction, bulb in bulbs:
        bulb.location.z = .001*(frame["center"]+(top-frame["bottom"])*fraction)
        bulb.data.energy = frame["lamp"] * 1.24


def render_film(folder):
    if args.shape != "cylinders" or args.method != "chord":
        raise ValueError("The film follows the circular chord section.")
    output = (directory / folder).resolve()
    if directory not in output.parents:
        raise ValueError("Use a film subfolder beneath --dir.")
    output.mkdir(parents=True, exist_ok=True)
    record = json.loads((directory / "edit.json").read_text(encoding="utf8"))
    frames = record["frames"]
    scene.render.fps = record["rate"]
    scene.render.use_persistent_data = True
    # Light samples stay correlated across views. Denoising remains per picture.
    scene.cycles.use_animated_seed = False
    for index in args.frames or range(args.start, args.stop, args.step):
        view = frames[index]
        assert view["frame"] == index
        path = output / f"{index:04}.png"
        if args.resume and path.is_file():
            continue
        print(f"Exposure {index} in shot {view['shot']}", flush=True)
        place_shade(view)
        scene.camera.location = m(view["eye"])
        aim(scene.camera, V(view["look"])-V(view["eye"]), "-Z")
        camera.lens = view["lens"]
        camera.dof.aperture_fstop = view["fstop"]
        camera.dof.focus_distance = m(V(view["focus"])-V(view["eye"])).length
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)


if args.film:
    render_film(args.film)
else:
    bpy.ops.render.render(write_still=True)
