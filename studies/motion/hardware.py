"""Original lathed and bent parts for the wire-guard study. Dimensions in mm."""

import math
from math import sin, cos, tau

import bpy
from mathutils import Vector

from core import matte, obj, principled

FRONT = (0, -1, 0)
UP = (0, 0, 1)
SIDE = (1, 0, 0)
PART = 1
ROTOR = 2
GUARD = 3
SET = 4


def metric(v):
    return Vector(v) * 0.001


def polar(r, theta, y=0, z=0):
    return r * cos(theta), y, z + r * sin(theta)


def offset(origin, vector):
    return tuple(Vector(origin) + Vector(vector))


def mesh(name, points, faces, material, group=PART, smooth=True):
    shape = bpy.data.meshes.new(name)
    shape.from_pydata([metric(p) for p in points], [], faces)
    shape.update()
    body = obj(name, shape)
    shape.materials.append(material)
    for face in shape.polygons:
        face.use_smooth = smooth
    body.pass_index = group
    return body


def lathe(name, origin, contour, material, axis=FRONT, group=PART, steps=96, cap=True):
    """Rotate a list of (axial distance, radius) pairs around the chosen axis."""
    n = Vector(axis).normalized()
    u = Vector((1, 0, 0)) if abs(n.x) < 0.95 else Vector((0, 1, 0))
    u = (u - n * u.dot(n)).normalized()
    v = n.cross(u)
    circle = [u * cos(tau * j / steps) + v * sin(tau * j / steps) for j in range(steps)]
    points = [Vector(origin) + d * n + r * w for d, r in contour for w in circle]
    faces = []
    for i in range(len(contour) - 1):
        for j in range(steps):
            a = i * steps + j
            b = i * steps + (j + 1) % steps
            faces.append((a, b, b + steps, a + steps))
    if cap:
        faces += [tuple(reversed(range(steps))), tuple(range(len(points) - steps, len(points)))]
    o = mesh(name, points, faces, material, group)
    if cap:
        for p in o.data.polygons[-2:]:
            p.use_smooth = False
    return o


def drum(name, origin, a, b, r, material, bevel=0.4, axis=FRONT, group=PART, steps=96):
    t = min(bevel, (b - a) * 0.45, r * 0.48)
    return lathe(
        name,
        origin,
        [
            (a, r - t),
            (a + 0.32 * t, r - 0.25 * t),
            (a + t, r),
            (b - t, r),
            (b - 0.32 * t, r - 0.25 * t),
            (b, r - t),
        ],
        material,
        axis,
        group,
        steps,
    )


def wire(name, paths, radius, material, group=PART, closed=False, segments=2, bezier=False):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 12
    data.bevel_depth = radius * 0.001
    data.bevel_resolution = segments
    data.use_fill_caps = True
    for row in paths:
        spline = data.splines.new("BEZIER" if bezier else "POLY")
        dots = spline.bezier_points if bezier else spline.points
        dots.add(len(row) - 1)
        for dot, point in zip(dots, row):
            if bezier:
                dot.co = metric(point)
                dot.handle_left_type = dot.handle_right_type = "AUTO"
            else:
                dot.co = (*metric(point), 1.0)
        spline.use_cyclic_u = closed
    o = obj(name, data)
    o.data.materials.append(material)
    o.pass_index = group
    return o


def hoop(name, origin, radius, wire_radius, material, group=PART, steps=192):
    path = [offset(origin, polar(radius, j * tau / steps)) for j in range(steps)]
    return wire(name, [path], wire_radius, material, group, closed=True)


def lettering(
    label, location, size, material, depth=0.1, angles=(math.pi / 2, 0, 0), group=PART, tracking=1.0
):
    face = bpy.data.curves.new("Stamp", "FONT")
    face.body = label
    face.size = size * 0.001
    face.align_x = "CENTER"
    face.align_y = "CENTER"
    face.space_character = tracking
    face.extrude = depth * 0.001
    face.bevel_depth = 0.000018
    face.bevel_resolution = 2
    o = obj("Stamp · " + label, face)
    o.location = metric(location)
    o.rotation_euler = angles
    o.data.materials.append(material)
    o.pass_index = group
    return o


def coating(name, low, high, roughness, metal, clear=0.0, grain=1.0, aging=0.0):
    """Broad color drift, sparse oxidation, fine relief and variable roughness."""
    mat = matte(name, low, roughness, metal)
    stack = mat.node_tree
    link = stack.links.new
    shader = principled(mat)
    shader.inputs["Coat Weight"].default_value = clear
    shader.inputs["Coat Roughness"].default_value = 0.21
    source = stack.nodes.new("ShaderNodeTexCoord").outputs["Object"]

    def noise(scale, detail, rough=0.63):
        n = stack.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = rough
        link(source, n.inputs["Vector"])
        return n.outputs["Fac"]

    def gradient(fac, stops):
        ramp = stack.nodes.new("ShaderNodeValToRGB")
        elements = ramp.color_ramp.elements
        elements.remove(elements[1])
        for i, (k, rgb) in enumerate(stops):
            st = elements.new(k) if i else elements[0]
            st.position = k
            st.color = (*rgb, 1)
        link(fac, ramp.inputs["Fac"])
        return ramp.outputs["Color"]

    broad = noise(39, 6)
    tint = gradient(broad, [(0.24, low), (0.71, high)])
    if aging:
        mask = gradient(
            noise(650, 3, 0.68), [(0.824 - aging, (0, 0, 0)), (0.847 - aging, (1, 1, 1))]
        )
        chips = stack.nodes.new("ShaderNodeMixRGB")
        link(mask, chips.inputs[0])
        link(tint, chips.inputs[1])
        chips.inputs[2].default_value = (0.072, 0.036, 0.018, 1.0)
        tint = chips.outputs[0]
    link(tint, shader.inputs["Base Color"])
    fine = noise(610, 4, 0.52)
    variation = gradient(
        fine, [(0.25, (max(0.08, roughness - 0.085),) * 3), (0.7, (roughness + 0.112,) * 3)]
    )
    link(variation, shader.inputs["Roughness"])
    bump = stack.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22 * grain
    bump.inputs["Distance"].default_value = 0.00009
    link(noise(1920, 2), bump.inputs["Height"])
    link(bump.outputs[0], shader.inputs["Normal"])
    if clear:
        link(bump.outputs[0], shader.inputs["Coat Normal"])
    return mat
