"""Place the toy with two-link arm solves. The pad marker is inside the mitten."""
from math import sin, cos, pi, sqrt, radians
from mathutils import Matrix, Quaternion
import bpy

from boots import stand
from felt import JOINTS, unit, V, setpose
from timing import play, slide, DROP


def aim(d):
    # Local -Z along the limb, local Y approximately across the table.
    z = -d.normalized()
    x = V((0, 1, 0)).cross(z).normalized()
    return Matrix((x, z.cross(x), z)).transposed().to_quaternion()


def relative(joint, parent, world):
    joint.rotation_mode = "QUATERNION"
    joint.rotation_quaternion = parent.inverted() @ world


def arm(side, s, pos, chest, settings, drop):
    a = JOINTS["Shoulder " + side]
    b = JOINTS["Elbow " + side]
    c = JOINTS["Wrist " + side]
    origin = a.matrix_world.translation / unit
    # The shoulder and elbow lengths are the existing pivot separations.
    l1, l2 = b.location.length / unit, c.location.length / unit
    pad = V((.22, -.84*s, -5.6))
    w, k, y, z = settings
    wrist = aim(V((w, (pos[1]-s*13)*k, -1.04+(pos[2]+drop-40)*.062)))
    target = V(pos) - wrist @ pad
    delta = target-origin
    span = delta.length
    if not abs(l1-l2) < span < l1+l2:
        raise ValueError(("Reach", side, span, tuple(pos), tuple(origin)))
    axis = delta.normalized()
    pole = V((-.39, y*s, z))
    pole = (pole-axis*axis.dot(pole)).normalized()
    u = (l1**2-l2**2+delta.length_squared) / (2*span)
    elbow = origin + axis*u + pole*sqrt(l1*l1-u*u)
    upper = aim(elbow-origin)
    lower = aim(target-elbow)
    relative(a, chest.matrix_world.to_quaternion(), upper)
    relative(b, upper, lower)
    relative(c, lower, wrist)
    return c, pad, span


LOW = (.64, .039, .99, -1.24)
WIDE = (.64, .039, 1.47, -.34)
HIGH = (.24, .01, 1.47, .23)
STAGE = (.2, .02, 1.47, -.36)


def tuck(height=3):
    # Press the scarf up under the chin without changing either knot.
    for o in JOINTS["Chest"].children:
        if o.name.split(".")[0] not in ("Twist", "Purl"):
            continue
        if "tailor_height" not in o:
            o["tailor_height"] = o.location.z
        original = o["tailor_height"]
        lower = original < .020
        o.location.z = original + unit*height*(1 if lower else .39)
        if not height:
            o.scale = (1, 1, 1)
        else:
            o.scale = (.925, .95, .82) if lower else (.94, .98, 1)


def perform(t, take, settings=STAGE, drop=DROP, forward=2, down=3.24, catch=40.47):
    p = play(t, take, catch)
    p["drop"] = drop
    for name in ("left", "right"):
        a, b, c = p[name]
        p[name] = (a, b, c-drop)
    x = .12 + .74 * p["bend"]
    z = 25.78 + .26*p["breath"] - .51*p["bend"] + .46*p["lift"]
    setpose("Hips", (x, 0, z))
    stand("Near", x, z, 4.25)
    stand("Far", x, z, -4.25)
    chest = setpose("Chest", (0, 0, 4), (0, p["lean"], 0))
    head = setpose("Head", (3.8, 0, 37.24))
    # Compose in world order so the head can turn around the upright axis.
    orientation = (Quaternion((0, 0, 1), radians(p["yaw"])) @
                   Quaternion((0, 1, 0), radians(p["pitch"])) @
                   Quaternion((1, 0, 0), radians(p["roll"])))
    relative(head, chest.rotation_euler.to_quaternion(), orientation)
    for s, k in [(-1, "Near"), (1, "Far")]:
        eye = JOINTS["Eye " + k]
        eye.scale.z = 1-.93*p["blink"]
        setpose("Ear " + k, angles=(-s*(76+1.34*p["breath"]-6.23*p["lift"]),
                                    -8.-2*p["lift"], -s*47+2.47*sin(t*.27)))
    setpose("Loose end", angles=(0, -17 + 2.26*sin(.11*t)-4*p["lift"], .73))
    setpose("Tail", angles=(0, 1.14*sin(.13*t), -4.21+3*sin(.08*t)))
    for name, s, key in [("Near", -1, "left"), ("Far", 1, "right")]:
        pos = p[key]
        reach = slide(pos[0], 16, 24.4)
        setpose("Shoulder " + name, loc=(.08+forward+4.17*reach, s*(12.85-reach*1.71), 14.97-down+.64*reach))
    bpy.context.view_layer.update()
    joints = []
    for side, s, key in [("Near", -1, "left"), ("Far", 1, "right")]:
        joints.append((arm(side, s, p[key], chest, settings, drop), key))
    bpy.context.view_layer.update()
    for (joint, pad, span), key in joints:
        tip = (joint.matrix_world @ (pad*unit)) / unit
        p[key+"_span"] = span
        p[key+"_error"] = (tip - V(p[key])).length
        if p[key+"_error"] > .0001:
            raise ValueError((t, take, key, tuple(tip), p[key]))
    p["head"] = list(head.matrix_world.translation / unit)
    p["nose"] = list((head.matrix_world @ (V((25.04, 0, -4.86))*unit)) / unit)
    return p
