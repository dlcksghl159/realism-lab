"""Gather diffuse irradiance at explicit world positions via invisible tangent triangles."""

import bpy
import numpy as np


def receivers(points, normals, radius=0.000061):
    # Every sensor gets three independent corners. Its first is at the requested point.
    side = np.zeros_like(points)
    side[:, 0] = 1.0
    side[np.abs(normals[:, 0]) > 0.8] = [0, 1.0, 0]
    tangent = np.cross(normals, side)
    tangent /= np.linalg.norm(tangent, axis=1, keepdims=True)
    binormal = np.cross(normals, tangent)
    vert = np.stack(
        (points, points + radius * tangent, points + radius * binormal), axis=1
    )
    n = len(points)
    data = bpy.data.meshes.new("Gather")
    data.vertices.add(3 * n)
    data.vertices.foreach_set("co", vert.astype("f").ravel())
    data.loops.add(3 * n)
    data.loops.foreach_set("vertex_index", np.arange(3 * n, dtype="i"))
    data.polygons.add(n)
    data.polygons.foreach_set("loop_start", np.arange(0, n * 3, 3, dtype="i"))
    data.update()
    data.color_attributes.new(name="Irradiance", type="FLOAT_COLOR", domain="CORNER")
    data.color_attributes.active_color = data.color_attributes["Irradiance"]
    mat = bpy.data.materials.new("White receiver")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    diffuse = nodes.new("ShaderNodeBsdfDiffuse")
    diffuse.inputs[0].default_value = (1.0, 1.0, 1.0, 1.0)
    mat.node_tree.links.new(diffuse.outputs[0], nodes["Material Output"].inputs[0])
    data.materials.append(mat)
    sensor = bpy.data.objects.new("Receivers", data)
    bpy.context.scene.collection.objects.link(sensor)
    for kind in ("shadow", "diffuse", "glossy", "transmission", "volume_scatter"):
        setattr(sensor, "visible_" + kind, False)
    return sensor


def bake(sensor, passes, samples):
    bpy.ops.object.select_all(action="DESELECT")
    sensor.select_set(True)
    bpy.context.view_layer.objects.active = sensor
    bpy.context.scene.cycles.samples = samples
    bpy.context.scene.cycles.use_denoising = False
    bpy.context.view_layer.update()
    state = bpy.ops.object.bake(
        type="DIFFUSE", pass_filter=set(passes), target="VERTEX_COLORS", use_clear=True
    )
    if state != {"FINISHED"}:
        raise RuntimeError(state)
    col = sensor.data.color_attributes["Irradiance"]
    dst = np.zeros(len(col.data) * 4, dtype="f")
    col.data.foreach_get("color", dst)
    return dst.reshape(-1, 3, 4)[:, :, :3].copy()
