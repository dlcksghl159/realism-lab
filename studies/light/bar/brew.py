"""Time-dependent mesh and materials. The model is intentionally a small falling jet, not CFD."""

from math import exp, cos, sin, tau
import numpy as np
from core import matte, principled, rad
from hardware import mesh, metric
from flow import stream, surface, flight, rise, FALL, RADIUS, WALL_SLOPE


N = 28
STEPS = 176


def liquid(m):
    material = matte("Extraction", (0.091, 0.016, 0.004), 0.132)
    nt = material.node_tree
    p = principled(material)
    p.inputs["IOR"].default_value = 1.34
    p.inputs["Coat Weight"].default_value = 0.46
    p.inputs["Coat Roughness"].default_value = 0.076
    p.inputs["Transmission Weight"].default_value = 0.34
    add = nt.nodes.new
    link = nt.links.new
    xyz = add("ShaderNodeTexCoord").outputs["Generated"]
    tr = add("ShaderNodeMapping")
    m.offset = tr.inputs["Location"]
    tr.inputs["Scale"].default_value = (1.83, 1.83, 2.2)
    link(xyz, tr.inputs[0])
    tex = add("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 4.31
    tex.inputs["Detail"].default_value = 3.3
    link(tr.outputs[0], tex.inputs[0])
    ramp = add("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = (0.022, 0.0012, 0.00014, 1)
    ramp.color_ramp.elements[1].position = 0.774
    ramp.color_ramp.elements[1].color = (0.717, 0.203, 0.029, 1)
    ramp.color_ramp.elements.new(0.562).color = (0.214, 0.032, 0.0039, 1)
    link(tex.outputs[0], ramp.inputs[0])
    link(ramp.outputs[0], p.inputs["Base Color"])
    return material


def shape(t):
    result = []
    for j in range(STEPS + 1):
        drop = (FALL + 3.2) * (j / STEPS) ** 1.52
        x, y, r = stream(drop, t)
        # Wetting the spout is a cosmetic flare limited to the first millimetres.
        r += 1.46 * exp(-drop * 1.16)
        phase = 8.11 * (t - flight(drop)) + 1.55 * sin(31.2 * t - 0.151 * drop)
        for k in range(N):
            a = tau * k / N
            radius = r * (1 + 0.021 * sin(4 * a + phase) + 0.043 * sin(2 * a - 2.06 * phase))
            result.append((x + radius * cos(a), y + radius * sin(a), -drop))
    return result


def pour(m, root, spout):
    faces = []
    for j in range(STEPS):
        for k in range(N):
            a = j * N + k
            b = j * N + (k + 1) % N
            faces.append((a, a + N, b + N, b))
    faces += [tuple(range(N)), tuple(range(N * STEPS, N * (STEPS + 1)))[::-1]]
    m.thread = mesh("Espresso", shape(0.0), faces, liquid(m))
    m.thread.parent = root
    m.thread.location = metric(spout)


def update(m, needle, t, enabled=True):
    m.thread.hide_render = not enabled
    m.offset.default_value = (0.411 * t, 0.275 * t, 14.39 * t)
    m.thread.data.vertices.foreach_set("co", np.array(shape(t), dtype=np.float32).ravel() * 0.001)
    m.thread.data.update()
    needle.rotation_euler.y = rad(55.2 + 0.83 * sin(t * 17.53) + 0.223 * sin(30.6 * t))
    h = rise(t)
    m.pool.location.z = h / 0.72 * 0.001
    m.pool.scale.x = m.pool.scale.y = 1.0 + WALL_SLOPE * h / RADIUS
    x, y, radius = stream(FALL - h, t)
    v = m.start.copy()
    r = np.hypot(v[:, 0] * 720 - x, v[:, 1] * 720 - y)
    # A shallow depression and two travelling rings. No splashes or viscosity solver.
    z = surface(r, t, sin=np.sin, exp=np.exp)
    if enabled:
        v[:, 2] += z / 720
    m.drop.data.vertices.foreach_set("co", v.ravel())
    m.drop.data.update()
