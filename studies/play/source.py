"""Evaluate the seated counter. Write local-space vertex and index streams for analysis."""

from pathlib import Path
import json, sys
import numpy as np
import bpy
from mathutils import Matrix

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local" / "bar-play"
sys.path.insert(0, str(HERE.parent / "light" / "bar"))
from shoot import compose
from core import reset
from brew import update
from mount import seat
from pottery import milk

# Rotates Blender's Z-up right-handed frame to glTF Y-up. The machine root is the stage origin.
AXES = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
PRIORITY = {
    "Gauge seat",
    "Turned escutcheon",
    "Fine knurl",
    "Gauge shade",
    "Recessed face",
    "Printed minute ring",
    "Pressure graduation",
    "Safety bands",
    "Pressure hand",
    "Gauge center pin",
    "Gauge center jewel",
    "Crystal",
    "Crystal retainer",
    "Lip",
    "Valve seat",
    "Packing nut",
    "Steam spindle",
    "Carved wheel",
    "Finger flute",
    "Cap gasket",
    "Steam cap",
    "Toggle seat",
    "Switch nut",
    "Pivot recess",
    "Toggle lever",
    "Pilot light rim",
    "Curved indicator",
}
BREAKFAST = {
    "croissant",
    "Side plate",
    "Gilting",
    "Pastry flakes",
    "Tasting spoon",
    "Spoon grip",
    "Roast",
}
WOOD = {"american_walnut_veneer": 0.362, "kitchen_wood": 0.635, "grey_plaster_02": 1.21}
ROTATE = {
    "Steam spindle",
    "Carved wheel",
    "Finger flute",
    "Cap gasket",
    "Steam cap",
    "Stamp · S",
}


def barlow():
    font = bpy.data.fonts.load(str(CACHE / "barlow.ttf"))
    letters = [o for o in bpy.context.scene.objects if o.type == "FONT"]
    assert len(letters) == 30

    def dims(o):
        return np.ptp(np.array(o.bound_box), axis=0)[:2]

    bpy.context.view_layer.update()
    sizes = [dims(o) for o in letters]
    for o in letters:
        o.data.font = font
        o.data.bevel_resolution = 0
        o.data.bevel_depth = 0.000009
        o.data.resolution_u = 5
    bpy.context.view_layer.update()
    for o, wh in zip(letters, sizes):
        # Fit the cap height and width while preserving the depths of the stamps.
        sx, sy = wh / dims(o)
        o.scale.x = float(sx)
        o.scale.y = float(sy)
    return seat(1, strict=True)


def assemble():
    m, base, needle, spout = compose(thin=True)
    update(m, needle, 0.0, enabled=False)
    # The playable component applies the needle rotation relative to twelve o'clock.
    needle.rotation_euler.y = 0.0
    rows = barlow()
    bpy.context.view_layer.update()
    assert list(spout) == [0.0, -99.0, 142.9]
    return m, base, rows


def all_parents(o):
    branch = []
    while o.parent:
        o = o.parent
        branch.append(o.name)
    return branch


def assign(o, base):
    ancestors = all_parents(o)
    n = o.name.split(".")[0]
    if base.name in ancestors:
        level = "controls" if n in PRIORITY or n.startswith("Stamp · ") else "unit"
        if "Manometer pivot" in ancestors:
            return level, "needle"
        if n in ROTATE:
            return level, "knob"
        if o.name == "Toggle lever":
            return level, "switch"
        if n == "Crystal":
            return level, "lens"
        if n == "Curved indicator":
            return level, "pilot" if o.name == n else "heat"
        if "Liquid level" in ancestors:
            return level, "pool" if n == "Crema surface" else "bubbles"
        if "Demitasse.003" in ancestors:
            return level, "cup"
        return level, "machine"
    if "Coffee service" in ancestors or n in BREAKFAST:
        return "breakfast", "table"
    if n == "Counter":
        return "room", "worktop"
    return "room", "room"


def array(items, member, n, t="f"):
    a = np.empty((len(items), n), dtype=t)
    items.foreach_get(member, a.ravel())
    return a


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1.0e-18)


def corners(data, xform):
    data.calc_loop_triangles()
    pos = array(data.vertices, "co", 3)
    vi = array(data.loops, "vertex_index", 1, "i")[:, 0]
    normals = array(data.corner_normals, "vector", 3)
    li = array(data.loop_triangles, "loops", 3, "i")
    material = array(data.loop_triangles, "material_index", 1, "i")[:, 0]
    xyz = pos[vi]
    upper = np.array(xform.to_3x3())
    world = xyz @ upper.T + np.array(xform.translation)
    normals_yup = unit(normals @ np.linalg.inv(upper))
    if np.linalg.det(upper) < 0:
        li = li[:, [0, 2, 1]]
    tc = np.zeros((len(vi), 2), dtype="f")
    if data.uv_layers.active:
        tc = array(data.uv_layers.active.data, "uv", 2)
        tc[:, 1] = 1 - tc[:, 1]
    return xyz, world, normals_yup, li, material, tc


def project(n, xyz, tri):
    if n in WOOD:
        a, b, c = xyz[tri].transpose(1, 0, 2)
        face = np.cross(b - a, c - a)
        axis = np.argmax(np.abs(face), axis=1)
        pt = xyz[tri] / WOOD[n] + np.array([0.384, 0.277, 0.729])
        uv = pt[:, :, :2].copy()
        uv[axis == 0] = pt[axis == 0][:, :, [1, 2]]
        uv[axis == 1] = pt[axis == 1][:, :, [0, 2]]
        uv[:, :, 1] = 1 - uv[:, :, 1]
        return uv.reshape(-1, 2)
    if n in ("Flat white", "Crema"):
        local = xyz[:, :2]
        uv = (local - local.min(0)) / np.ptp(local, axis=0)
        uv[:, 1] = 1 - uv[:, 1]
        return uv[tri.ravel()]


def blocks(o, g, base):
    e = o.evaluated_get(g)
    data = e.to_mesh()
    if data is None:
        return
    try:
        if not len(data.polygons):
            return
        xform = AXES @ base.matrix_world.inverted() @ e.matrix_world
        xyz, p, n, tri, mat, uv = corners(data, xform)
        for k in sorted(np.unique(mat)):
            title = data.materials[k].name
            q = tri[mat == k]
            tex = project(title, xyz, q)
            if tex is None:
                tex = uv[q.ravel()]
            v = np.column_stack((p[q.ravel()], n[q.ravel()], tex)).astype("<f4")
            assert np.isfinite(v).all(), o.name
            # Exact split vertices, positive zero. Keep hard edges and UV seams.
            v[v == 0] = 0
            _, sel, i = np.unique(
                v.view("V32").reshape(-1), return_index=True, return_inverse=True
            )
            attrs = v[sel].copy()
            indices = i.reshape(-1, 3).astype("<u4")
            a, b, c = attrs[indices, :3].transpose(1, 0, 2)
            valid = np.linalg.norm(np.cross(b - a, c - a), axis=1) > 0
            if valid.any():
                yield title, attrs, indices[valid]
    finally:
        e.to_mesh_clear()


def material(mat):
    nodes = mat.node_tree.nodes
    p = next((m for m in nodes if m.type == "BSDF_PRINCIPLED"), None)
    defaults = {}
    if p:
        for name in (
            "Base Color",
            "Metallic",
            "Roughness",
            "Coat Weight",
            "Coat Roughness",
            "Emission Color",
            "Emission Strength",
            "IOR",
            "Anisotropic",
        ):
            if p.inputs.get(name):
                value = p.inputs[name].default_value
                defaults[name] = (
                    float(value) if isinstance(value, (int, float)) else list(value)[:3]
                )
    ramps = [
        [
            [round(stop.position, 6), *list(stop.color)[:3]]
            for stop in node.color_ramp.elements
        ]
        for node in nodes
        if node.type == "VALTORGB"
    ]
    return dict(defaults=defaults, ramps=ramps)


def main():
    scene = reset(768, 1, "CPU")
    m, root, rows = assemble()
    g = bpy.context.evaluated_depsgraph_get()
    records = []
    materials = {}
    with (CACHE / "source.bin").open("wb") as dest:
        for o in sorted(scene.objects, key=lambda x: x.name):
            if o.type not in ("MESH", "CURVE", "FONT") or o.hide_render:
                continue
            grade, group = assign(o, root)
            for name, verts, indices in blocks(o, g, root):
                materials.setdefault(name, material(bpy.data.materials[name]))
                record = dict(
                    object=o.name,
                    material=name,
                    rate=grade,
                    part=group,
                    start=dest.tell(),
                    vertices=len(verts),
                    triangles=len(indices),
                )
                records.append(record)
                dest.write(verts.tobytes())
                dest.write(indices.tobytes())

    def save(obj, name):
        (CACHE / name).write_bytes(
            (
                json.dumps(obj, ensure_ascii=False, indent=1, allow_nan=False) + "\n"
            ).encode("utf8")
        )

    save(records, "source.json")
    save(materials, "materials.json")
    save(
        [dict(name=r["name"], after=r["after"], front=r["front_min_mm"]) for r in rows],
        "type.json",
    )
    np.save(CACHE / "milk.npy", milk().astype("f"))
    np.save(CACHE / "transform.npy", np.array(AXES @ root.matrix_world.inverted()))
    print("PARTS", len(records), len(materials), sum(x["triangles"] for x in records))


if __name__ == "__main__":
    main()
