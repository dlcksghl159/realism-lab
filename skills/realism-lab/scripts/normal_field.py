"""Restore additive vertex normals inside Blender 4.5+.

Call install(obj, positions, normals, changes) on a working copy, before
editing an unskinned mesh. All arrays are (V, 3) in Blender object space.
Positions identify the basis vertices. Changes maps relative key names
to additive direction deltas. See references/carrier.md.
"""

import bpy
import numpy as np


def install(obj, positions, normals, changes):
    """Attach one point-domain modifier. No external handler is required."""
    if bpy.app.version < (4, 5, 0):
        raise ValueError("Requires Set Mesh Normal with Free mode")
    if not obj or obj.type != "MESH" or obj.mode != "OBJECT" or obj.modifiers:
        raise ValueError("Start with a mesh in Object Mode, without modifiers")
    mesh = obj.data
    if mesh.users != 1 or not mesh.is_editable or not obj.is_editable:
        raise ValueError("Use an editable object with a single-user mesh")
    count = len(mesh.vertices)
    if count == 0:
        raise ValueError("No vertices")

    def field(data):
        arr = np.asarray(data, dtype="f")
        if arr.shape != (count, 3) or not np.isfinite(arr).all():
            raise ValueError("Supply finite (V,3) vectors in object space")
        return arr

    base = np.empty(3 * count, dtype="f")
    mesh.vertices.foreach_get("co", base)
    if not np.allclose(base.reshape(-1, 3), field(positions), atol=1e-6, rtol=1e-6):
        raise ValueError("Check the basis, vertex order, units and axes")
    normal = field(normals)
    if not np.allclose(np.linalg.norm(normal, axis=1), 1, rtol=1e-4):
        raise ValueError("Supply unit basis normals")
    keys = mesh.shape_keys
    if changes and (not keys or not keys.use_relative):
        raise ValueError("Use relative keys")
    directions = []
    for name, delta in changes.items():
        k = keys.key_blocks.find(name)
        if k <= 0:
            raise ValueError("Unknown key or basis key")
        key = keys.key_blocks[k]
        if key.mute or key.relative_key != keys.reference_key or key.vertex_group:
            raise ValueError("Unmute keys and use unmasked, basis-relative shapes")
        directions.append((k, field(delta)))
    return build(obj, normal, directions)


def node(tree, kind, x, y, label=""):
    n = tree.nodes.new(kind)
    n.location = (x, y)
    n.label = label
    n.select = False
    return n


def attribute(mesh, tree, label, x, y, data):
    a = mesh.attributes.new(label, "FLOAT_VECTOR", "POINT")
    a.data.foreach_set("vector", np.ascontiguousarray(data, dtype="f").ravel())
    n = node(tree, "GeometryNodeInputNamedAttribute", x, y)
    n.data_type = "FLOAT_VECTOR"
    n.inputs["Name"].default_value = a.name
    n.width = 172
    return n.outputs["Attribute"]


def follow(socket, keys, k):
    # One scalar comes straight from the corresponding animated shape key.
    driver = socket.driver_add("default_value").driver
    driver.type = "SUM"
    var = driver.variables.new()
    var.type = "SINGLE_PROP"
    var.name = "weight"
    target = var.targets[0]
    target.id_type = "KEY"
    target.id = keys
    target.data_path = keys.key_blocks[k].path_from_id("value")


def build(obj, normal, directions):
    mesh = obj.data
    tree = bpy.data.node_groups.new("Morph normals · " + obj.name, "GeometryNodeTree")
    tree.interface.new_socket(
        name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry"
    )
    tree.interface.new_socket(
        name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry"
    )
    link = tree.links.new
    terms = []
    for order, (k, data) in enumerate(directions, 1):
        y = 170 * (len(directions) * 0.5 - order)
        delta = attribute(mesh, tree, f"Delta {k:02}", -500, y, data)
        mul = node(
            tree, "ShaderNodeVectorMath", -260, y, mesh.shape_keys.key_blocks[k].name
        )
        mul.operation = "SCALE"
        link(delta, mul.inputs[0])
        follow(mul.inputs["Scale"], mesh.shape_keys, k)
        terms.append((mul.outputs[0], y))
    x = 0
    while len(terms) > 1:
        merged = []
        for j in range(0, len(terms), 2):
            a, ya = terms[j]
            if j + 1 == len(terms):
                merged.append((a, ya))
                continue
            b, yb = terms[j + 1]
            y = (ya + yb) / 2
            add = node(tree, "ShaderNodeVectorMath", x, y)
            add.operation = "ADD"
            add.hide = True
            link(a, add.inputs[0])
            link(b, add.inputs[1])
            merged.append((add.outputs[0], y))
        terms = merged
        x += 210
    out = attribute(mesh, tree, "Rest normal", x - 220, 140, normal)
    if terms:
        base = node(tree, "ShaderNodeVectorMath", x, 0, "Rest + weighted changes")
        base.operation = "ADD"
        link(out, base.inputs[0])
        link(terms[0][0], base.inputs[1])
        out = base.outputs[0]
        x += 220
    norm = node(tree, "ShaderNodeVectorMath", x, 0, "Normalize once")
    norm.operation = "NORMALIZE"
    link(out, norm.inputs[0])
    source = node(tree, "NodeGroupInput", x, 210)
    assign = node(tree, "GeometryNodeSetMeshNormal", x + 230, 190, "Local directions")
    assign.mode = "FREE"
    assign.domain = "POINT"
    link(source.outputs[0], assign.inputs["Mesh"])
    link(norm.outputs[0], assign.inputs["Custom Normal"])
    target = node(tree, "NodeGroupOutput", x + 465, 190)
    link(assign.outputs[0], target.inputs[0])
    modifier = obj.modifiers.new("Morph normals", "NODES")
    modifier.node_group = tree
    return modifier
