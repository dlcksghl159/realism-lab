"""A camera-distance feather layer. Bind to the existing Solo wing geometry.
Run inside Blender after building the studio set. All data are stored in the file.
"""

from pathlib import Path
import sys
import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from coverts import scatter, teeth
from normal_field import node


def sample_graph(detail, guide, bind, height):
    group = bpy.data.node_groups.new(
        "Short coverts · " + guide.name, "GeometryNodeTree"
    )
    group.interface.new_socket(
        name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry"
    )
    group.interface.new_socket(
        name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry"
    )
    link = group.links.new

    def at(typ, x, y, label=""):
        return node(group, typ, x, y, label)

    def field(name, values, kind, x, y):
        a = detail.data.attributes.new(name, kind, "POINT")
        label, dt = {
            "FLOAT_VECTOR": ("vector", "f"),
            "INT": ("value", "i"),
            "FLOAT": ("value", "f"),
        }[kind]
        a.data.foreach_set(label, np.ascontiguousarray(values, dtype=dt).ravel())
        attr = at("GeometryNodeInputNamedAttribute", x, y)
        attr.data_type = kind
        attr.inputs["Name"].default_value = a.name
        return attr.outputs[0]

    def math(op, a, b, x, y, label=""):
        m = at("ShaderNodeVectorMath", x, y, label)
        m.operation = op
        link(a, m.inputs[0])
        if b:
            link(b, m.inputs["Scale"] if op == "SCALE" else m.inputs[1])
        m.hide = True
        return m.outputs[0]

    data = at("GeometryNodeObjectInfo", -1460, 670, "Animated guide")
    data.inputs["Object"].default_value = guide
    data.transform_space = "ORIGINAL"
    pos = at("GeometryNodeInputPosition", -1430, 200).outputs[0]
    normal = at("GeometryNodeInputNormal", -1430, -250).outputs["Normal"]
    weights = field("Barycentric", bind.weights, "FLOAT_VECTOR", -1240, 1020)
    split = at("ShaderNodeSeparateXYZ", -980, 1020)
    link(weights, split.inputs[0])
    vectors = [[], []]
    for k in range(3):
        y = 584 - 386 * k
        index = field(f"Corner {k + 1}", bind.ids[:, k], "INT", -1020, y)
        for j, signal in enumerate([pos, normal]):
            out = at(
                "GeometryNodeSampleIndex",
                -765,
                y - j * 134,
                "Position" if not j else "Direction",
            )
            out.data_type = "FLOAT_VECTOR"
            out.domain = "POINT"
            out.hide = True
            link(data.outputs["Geometry"], out.inputs["Geometry"])
            link(signal, out.inputs["Value"])
            link(index, out.inputs["Index"])
            vectors[j].append(
                math("SCALE", out.outputs[0], split.outputs[k], -483, y - j * 134)
            )

    def total(row, y):
        s = math("ADD", row[0], row[1], -248, y)
        return math("ADD", s, row[2], -28, y - 103)

    p = total(vectors[0], 414)
    n = math("NORMALIZE", total(vectors[1], 10), None, 182, -140, "Unit direction")
    reach = field("Height", 0.001 * height, "FLOAT", 75, -325)
    lift = math("SCALE", n, reach, 391, -70, "Feather lift")
    source = at("NodeGroupInput", 305, 606)
    move = at("GeometryNodeSetPosition", 643, 408)
    link(source.outputs[0], move.inputs["Geometry"])
    link(p, move.inputs["Position"])
    link(lift, move.inputs["Offset"])
    free = at("GeometryNodeSetMeshNormal", 866, 404)
    free.mode = "FREE"
    free.domain = "POINT"
    link(move.outputs[0], free.inputs["Mesh"])
    link(n, free.inputs["Custom Normal"])
    dst = at("NodeGroupOutput", 1102, 404)
    link(free.outputs[0], dst.inputs[0])
    mod = detail.modifiers.new("Along the leading edge", "NODES")
    mod.node_group = group


def vane_texture():
    # Greyscale microstructure on the per-card blue and orange field. Sixteen
    # masks with staggered teeth, small splits, unequal edges and a thin shaft.
    image = bpy.data.images.new("Short barbs · local", 512, 768, alpha=True)
    image.colorspace_settings.name = "Non-Color"
    atlas = teeth()
    image.pixels.foreach_set(atlas.ravel())
    image.pack()
    return image


def material():
    mat = bpy.data.materials.new("Short coverts")
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    link = tree.links.new
    color = node(tree, "ShaderNodeVertexColor", -421, 206)
    color.layer_name = "Barbs"
    uv = node(tree, "ShaderNodeTexCoord", -1117, -23)
    tile = node(tree, "ShaderNodeTexImage", -705, -33)
    tile.image = vane_texture()
    link(uv.outputs["UV"], tile.inputs[0])
    mask = node(tree, "ShaderNodeMath", -117, -347, "Thin edges")
    mask.operation = "GREATER_THAN"
    mask.inputs[1].default_value = 0.46
    link(tile.outputs["Alpha"], mask.inputs[0])
    strength = node(tree, "ShaderNodeMapRange", -348, -74)
    strength.inputs["To Min"].default_value = 0.43
    strength.inputs["To Max"].default_value = 1.105
    link(tile.outputs[0], strength.inputs[0])
    mix = node(tree, "ShaderNodeMixRGB", -109, 180)
    mix.blend_type = "MULTIPLY"
    mix.inputs[0].default_value = 1
    link(color.outputs[0], mix.inputs[1])
    link(strength.outputs[0], mix.inputs[2])
    bump = node(tree, "ShaderNodeBump", -61, -79)
    bump.inputs["Distance"].default_value = 0.000025
    bump.inputs["Strength"].default_value = 0.46
    link(tile.outputs[0], bump.inputs["Height"])
    coat = node(tree, "ShaderNodeBsdfPrincipled", 154, 173)
    coat.inputs["Roughness"].default_value = 0.65
    coat.inputs["Specular IOR Level"].default_value = 0.23
    coat.inputs["Sheen Weight"].default_value = 0.041
    link(mask.outputs[0], coat.inputs["Alpha"])
    link(mix.outputs[0], coat.inputs["Base Color"])
    link(bump.outputs[0], coat.inputs["Normal"])
    link(coat.outputs[0], node(tree, "ShaderNodeOutputMaterial", 480, 177).inputs[0])
    return mat


def build(folder, apply_limits=True):
    mat = material()
    collection = bpy.data.collections.new("04   Short coverts")
    bpy.context.scene.collection.children.link(collection)
    pieces = []
    for side, name in [(1, "Left wing"), (-1, "Right wing")]:
        guide = bpy.data.objects[name]
        bind, tri, color, uv = scatter(side)
        height = bind.height
        if apply_limits:
            cap = np.load(folder / (name.split()[0].lower() + "-guard.npy"))
            height = height * np.repeat(cap, 24)
        mesh = bpy.data.meshes.new("Covert · " + name)
        # A stable reference grid for inspection when the node group is disabled.
        p = np.empty(len(guide.data.vertices) * 3, dtype="f")
        guide.data.vertices.foreach_get("co", p)
        mesh.from_pydata(bind.interpolate(p.reshape(-1, 3)).tolist(), [], tri.tolist())
        mesh.update()
        mesh.polygons.foreach_set("use_smooth", np.ones(len(tri), dtype=bool))
        rgb = mesh.color_attributes.new("Barbs", "FLOAT_COLOR", "POINT")
        rgb.data.foreach_set(
            "color", np.c_[color, np.ones(len(color))].astype("f").ravel()
        )
        layer = mesh.uv_layers.new(name="Shaft")
        layer.uv.foreach_set("vector", uv[tri.ravel()].astype("f").ravel())
        detail = bpy.data.objects.new("Coverts · " + name, mesh)
        collection.objects.link(detail)
        detail.parent = guide
        mesh.materials.append(mat)
        sample_graph(detail, guide, bind, height)
        pieces.append(detail)
    bpy.context.view_layer.update()
    return pieces
