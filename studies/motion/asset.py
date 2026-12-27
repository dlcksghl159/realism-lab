"""Make a self-contained animated glTF prop in Blender. No external set or light sources."""

import argparse
from collections import defaultdict
from pathlib import Path
import json
import struct
import sys

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / "cycles")]
import fan
import hardware
from core import ROOT, principled

TARGET = ROOT / ".local" / "motion" / "air-04.glb"
AXES = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], dtype="f8")
PARTS = {"Base and motor": hardware.PART, "Wire guard": hardware.GUARD, "Rotor": hardware.ROTOR}
HUB = np.array([0, 0.263, 0])


def model():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Fewer radial segments for smaller turned parts. This changes only the exported prop.
    original = hardware.lathe

    def turned(
        name,
        origin,
        contour,
        material,
        axis=hardware.FRONT,
        group=hardware.PART,
        steps=96,
        cap=True,
    ):
        radius = max(point[1] for point in contour)
        budget = 16 if radius < 4 else 24 if radius < 12 else 48 if radius < 32 else 80
        return original(name, origin, contour, material, axis, group, min(budget, steps), cap)

    fan.lathe = hardware.lathe = turned
    try:
        fan.build()
    finally:
        fan.lathe = hardware.lathe = original
    for ob in bpy.context.scene.objects:
        if ob.type == "CURVE":
            ob.data.bevel_resolution = 1
            ob.data.resolution_u = 8
            if ob.name == "Fabric power lead":
                # Flatten the tangent where the cord settles on the floor.
                for i, p in enumerate(ob.data.splines[0].bezier_points):
                    if not i:
                        continue
                    left, right = p.handle_left.copy(), p.handle_right.copy()
                    p.handle_left_type = p.handle_right_type = "FREE"
                    if i >= 2:
                        p.co.z = 0.00383
                    left.z = right.z = p.co.z
                    p.handle_left, p.handle_right = left, right
        elif ob.type == "FONT":
            ob.data.resolution_u = 5
            ob.data.bevel_resolution = 0
    bpy.context.view_layer.update()


def array(items, property, width, dtype):
    out = np.empty(len(items) * width, dtype=dtype)
    items.foreach_get(property, out)
    return out.reshape(-1, width)


def triangles(ob, graph, part):
    runtime = ob.evaluated_get(graph)
    data = runtime.to_mesh()
    try:
        data.calc_loop_triangles()
        mat = np.asarray(runtime.matrix_world, dtype="f8")
        coords = array(data.vertices, "co", 3, "f4")
        indices = array(data.loops, "vertex_index", 1, "i4").ravel()
        directions = array(data.corner_normals, "vector", 3, "f4")
        faces = array(data.loop_triangles, "loops", 3, "i4")
        if len(indices) != len(directions) or len(data.materials) != 1:
            raise ValueError("Expected one material and a normal per corner")
        vert = (coords @ mat[:3, :3].T + mat[:3, 3]) @ AXES.T
        if part == hardware.ROTOR:
            vert -= HUB
        n = directions @ np.linalg.inv(mat[:3, :3]) @ AXES.T
        verts = vert[indices].astype("<f4")
        a, b, c = verts[faces].transpose(1, 0, 2)
        mag = np.linalg.norm(np.cross(b - a, c - a), axis=1)
        faces = faces[mag > 1e-16]
        norms = np.linalg.norm(n, axis=1, keepdims=True)
        if (norms[faces] < 0.2).any():
            raise ValueError("Invalid normals on " + ob.name)
        packed = np.concatenate((verts, n / np.maximum(norms, 1e-12)), axis=1).astype("<f4")
        return data.materials[0], packed[faces.ravel()]
    finally:
        runtime.to_mesh_clear()


def surface(mat):
    node = principled(mat)
    base = list(node.inputs["Base Color"].default_value)
    # The first ramp contains the two endpoints of the original patina.
    # Use an average here. Vertex tint is a separate low-frequency approximation.
    ramps = [s for s in mat.node_tree.nodes if s.type == "VALTORGB"]
    if ramps:
        stops = ramps[0].color_ramp.elements
        base = [round(float(x), 6) for x in np.mean([tuple(v.color) for v in stops], axis=0)]
        base[:3] = [min(1, k * 1.19) for k in base[:3]]
    pbr = dict(
        baseColorFactor=base,
        roughnessFactor=round(node.inputs["Roughness"].default_value, 5),
        metallicFactor=round(node.inputs["Metallic"].default_value, 5),
    )
    out = dict(name=mat.name, pbrMetallicRoughness=pbr)
    coat = node.inputs["Coat Weight"].default_value
    if coat:
        out["extensions"] = {
            "KHR_materials_clearcoat": dict(
                clearcoatFactor=round(coat, 5),
                clearcoatRoughnessFactor=round(node.inputs["Coat Roughness"].default_value, 5),
            )
        }
    return out


def patina(positions):
    # Subtle spatial variation, in local coordinates so that the finish follows a blade.
    x, y, z = positions.T
    a = np.sin(x * 207 + np.sin(y * 164)) * np.cos(y * 172 + z * 199) + np.sin(
        z * 262 + y * 55
    ) * np.sin(x * 58)
    b = np.sin(x * 881 + y * 734 + z * 524) * np.cos(356 * x - 611 * y + 275 * z)
    v = np.clip(np.rint(213 + 15 * a + 17 * b), 138, 255).astype("u1")
    return np.stack((v, v, v, np.full_like(v, 255)), axis=1)


def build():
    model()
    graph = bpy.context.evaluated_depsgraph_get()
    grouped = defaultdict(list)
    for ob in bpy.context.scene.objects:
        if ob.type not in ("MESH", "CURVE", "FONT"):
            continue
        group = ob.pass_index or hardware.PART
        if group not in PARTS.values():
            raise ValueError("Unexpected set geometry")
        mat, data = triangles(ob, graph, group)
        grouped[group, mat].append(data)
    binary = bytearray()
    doc = dict(
        asset=dict(
            version="2.0",
            generator="Realism Lab / Air 04",
            copyright="Realism Lab contributors, CC BY 4.0, https://github.com/dlcksghl159/realism-lab",
        ),
        scene=0,
        scenes=[dict(name="Air 04", nodes=[])],
        nodes=[],
        meshes=[],
        materials=[],
        extensionsUsed=["KHR_materials_clearcoat"],
        accessors=[],
        bufferViews=[],
    )

    def accessor(values, kind, target=None, limits=False, normalized=False):
        view = dict(buffer=0, byteOffset=len(binary), byteLength=values.nbytes)
        binary.extend(values.tobytes())
        binary.extend(b"\0" * (-len(binary) % 4))
        if target:
            view["target"] = target
        component = {"f": 5126, "H": 5123, "I": 5125, "B": 5121}[values.dtype.char]
        item = dict(
            bufferView=len(doc["bufferViews"]),
            componentType=component,
            count=len(values),
            type=kind,
        )
        if limits:
            item.update(min=values.min(axis=0).tolist(), max=values.max(axis=0).tolist())
        if normalized:
            item["normalized"] = True
        doc["bufferViews"].append(view)
        doc["accessors"].append(item)
        return len(doc["accessors"]) - 1

    materials = {}
    total = 0
    for label, group in PARTS.items():
        primitives = []
        for (which, mat), arrays in grouped.items():
            if which != group:
                continue
            if mat not in materials:
                materials[mat] = len(doc["materials"])
                doc["materials"].append(surface(mat))
            flat = np.concatenate(arrays)
            points, indices = np.unique(flat, axis=0, return_inverse=True)
            indices = indices.ravel().astype("<u2" if len(points) < 65535 else "<u4")
            total += len(indices) // 3
            attr = dict(
                POSITION=accessor(points[:, :3], "VEC3", 34962, True),
                NORMAL=accessor(points[:, 3:], "VEC3", 34962),
            )
            if any(s.type == "VALTORGB" for s in mat.node_tree.nodes):
                attr["COLOR_0"] = accessor(patina(points[:, :3]), "VEC4", 34962, normalized=True)
            primitives.append(
                dict(
                    attributes=attr,
                    indices=accessor(indices, "SCALAR", 34963),
                    material=materials[mat],
                    mode=4,
                )
            )
        print(label, len(primitives), "primitives", flush=True)
        node = dict(name=label, mesh=len(doc["meshes"]))
        if group == hardware.ROTOR:
            node["translation"] = HUB.tolist()
            rotor_node = len(doc["nodes"])
        doc["scenes"][0]["nodes"].append(len(doc["nodes"]))
        doc["nodes"].append(node)
        doc["meshes"].append(dict(name=label, primitives=primitives))
    # Four quarter turns avoid shortest-arc ambiguity. The fifth key closes the loop.
    keys = np.linspace(0, np.pi, 5)
    zero = np.zeros_like(keys)
    rotations = np.stack((zero, zero, -np.sin(keys), np.cos(keys)), axis=1).astype("<f4")
    times = np.linspace(0, 2.4, 5, dtype="<f4")[:, None]
    states = dict(
        input=accessor(times, "SCALAR", limits=True),
        output=accessor(rotations, "VEC4"),
        interpolation="LINEAR",
    )
    channel = dict(sampler=0, target=dict(node=rotor_node, path="rotation"))
    doc.update(
        buffers=[dict(byteLength=len(binary))],
        animations=[dict(name="Spin 25 rpm", samplers=[states], channels=[channel])],
    )
    body = json.dumps(doc, allow_nan=False, separators=(",", ":")).encode()
    body += b" " * (-len(body) % 4)
    size = len(body) + len(binary) + 28
    print(total, "triangles", size, "bytes", flush=True)
    return (
        struct.pack("<4sIII4s", b"glTF", 2, size, len(body), b"JSON")
        + body
        + struct.pack("<I4s", len(binary), b"BIN\0")
        + binary
    )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, default=TARGET)
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    output = build()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_bytes(output)
