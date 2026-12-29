"""A movable camera and a small backlit set for the Reedlight character.

Use a fresh Blender 4.5 process. See studio.md for invocations. Rendered
plates keep the importer materials identical on both sides of a pair.
"""

from argparse import ArgumentParser
from pathlib import Path
import sys

import bpy
from mathutils import Vector
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_read import Y_UP, load
from blender_normals import fix, node


def xyz(x):
    return Vector((x[0] * 0.001, -x[2] * 0.001, x[1] * 0.001))


def batch(mesh):
    tree = mesh.node_tree
    tree.nodes.clear()
    return tree, tree.links.new


def bark(obj):
    material = bpy.data.materials.new("Split bark")
    material.use_nodes = True
    obj.data.materials.append(material)
    tree, link = batch(material)
    info = node(tree, "ShaderNodeVertexColor", -250, 220)
    info.layer_name = "Bark"
    uv = node(tree, "ShaderNodeTexCoord", -1020, -100)
    mapping = node(tree, "ShaderNodeVectorMath", -820, -100)
    mapping.operation = "MULTIPLY"
    mapping.inputs[1].default_value = (43, 0.205, 0)
    link(uv.outputs["UV"], mapping.inputs[0])
    grain = node(tree, "ShaderNodeTexNoise", -575, -90)
    grain.inputs["Scale"].default_value = 1.17
    grain.inputs["Detail"].default_value = 4
    grain.inputs["Distortion"].default_value = 0.48
    link(mapping.outputs[0], grain.inputs["Vector"])
    colors = node(tree, "ShaderNodeValToRGB", -300, -80)
    ramp = colors.color_ramp
    ramp.elements[0].position = 0.32
    ramp.elements[0].color = (0.028, 0.023, 0.021, 1)
    ramp.elements[1].position = 0.68
    ramp.elements[1].color = (1, 0.96, 0.83, 1)
    ramp.elements.new(0.54).color = (0.38, 0.63, 0.56, 1)
    link(grain.outputs[0], colors.inputs[0])
    combine = node(tree, "ShaderNodeMixRGB", 80, 170)
    combine.blend_type = "MULTIPLY"
    combine.inputs[0].default_value = 0.92
    link(info.outputs[0], combine.inputs[1])
    link(colors.outputs[0], combine.inputs[2])
    bump = node(tree, "ShaderNodeBump", 80, -70)
    bump.inputs["Distance"].default_value = 0.00056
    bump.inputs["Strength"].default_value = 0.74
    link(grain.outputs[0], bump.inputs["Height"])
    rough = node(tree, "ShaderNodeBsdfPrincipled", 314, 160)
    rough.inputs["Roughness"].default_value = 0.87
    link(bump.outputs[0], rough.inputs["Normal"])
    link(combine.outputs[0], rough.inputs["Base Color"])
    link(rough.outputs[0], node(tree, "ShaderNodeOutputMaterial", 650, 160).inputs[0])


def willow(path, group):
    with path.open("rb") as f:
        count, length = map(int, np.fromfile(f, "<u4", 2))
        index = np.fromfile(f, "<u4", length).reshape(-1, 3)

        def vectors(w=3):
            return np.fromfile(f, "<f", count * w).reshape(count, w)

        p, n, c, m, uv = vectors(), vectors(), vectors(), vectors(4), vectors(2)
        assert not f.read(1)
    s = np.cross(p[index[:, 1]] - p[index[:, 0]], p[index[:, 2]] - p[index[:, 0]])
    rev = (s * n[index].sum(1)).sum(1) < 0
    index[rev] = index[rev][:, [0, 2, 1]]
    data = bpy.data.meshes.new("Willow")
    data.from_pydata((0.001 * p @ Y_UP).tolist(), [], index.tolist())
    data.update()
    data.polygons.foreach_set("use_smooth", np.ones(len(index), dtype=bool))
    data.normals_split_custom_set_from_vertices((n @ Y_UP).tolist())
    linear = (
        np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) * m[:, 3, None]
    )
    rgba = np.c_[linear, np.ones(count)]
    color = data.color_attributes.new("Bark", "FLOAT_COLOR", "POINT")
    color.data.foreach_set("color", rgba.astype("f").ravel())
    layer = data.uv_layers.new(name="Growth")
    layer.uv.foreach_set("vector", uv[index.ravel()].ravel())
    obj = bpy.data.objects.new("Willow · grip", data)
    group.objects.link(obj)
    bark(obj)


def focus(group, name, parent, offset):
    obj = bpy.data.objects.new(name, None)
    group.objects.link(obj)
    obj.parent = parent
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.003
    obj.location = xyz(offset)
    return obj


def follow(group, name, data, target, delta, offset=(0, 0, 0)):
    obj = bpy.data.objects.new(name, data)
    group.objects.link(obj)
    axis = xyz(delta)
    obj.location = axis + xyz(offset)
    obj.rotation_euler = (-axis).to_track_quat("-Z", "Y").to_euler()
    if target is None:
        return obj
    track = obj.constraints.new("COPY_LOCATION")
    track.target = target
    track.use_offset = True
    return obj


def light(group, center, name, delta, color, power, x, y):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.color = color
    data.shape = "RECTANGLE"
    data.size = x
    data.size_y = y
    return follow(group, name, data, center, delta)


def camera(group, title, target, aim, lens, aperture, offset, eye):
    data = bpy.data.cameras.new(title)
    data.lens = lens
    data.clip_start = 0.009
    data.clip_end = 24
    data.display_size = 0.021
    data.dof.use_dof = True
    data.dof.focus_object = eye
    data.dof.aperture_fstop = aperture
    data.dof.aperture_blades = 9
    data.passepartout_alpha = 1
    return follow(group, title, data, target, aim, offset)


def gradient(sc):
    world = bpy.data.worlds.new("Willow bank · overcast")
    sc.world = world
    world.use_nodes = True
    tree, link = batch(world)
    tex = node(tree, "ShaderNodeTexCoord", -840, 0)
    separate = node(tree, "ShaderNodeSeparateXYZ", -650, 0)
    link(tex.outputs["Normal"], separate.inputs[0])
    remap = node(tree, "ShaderNodeMapRange", -445, 0)
    remap.inputs["From Min"].default_value = -0.67
    remap.inputs["From Max"].default_value = 0.62
    remap.inputs["To Min"].default_value = 0
    remap.inputs["To Max"].default_value = 1
    link(separate.outputs["Z"], remap.inputs["Value"])
    pal = node(tree, "ShaderNodeValToRGB", -210, 0)
    ramp = pal.color_ramp
    ramp.elements[0].color = (0.51, 0.72, 1, 1)
    ramp.elements[1].color = (0.107, 0.134, 0.108, 1)
    ramp.elements.new(0.43).color = (0.15, 0.228, 0.22, 1)
    link(remap.outputs[0], pal.inputs[0])
    light = node(tree, "ShaderNodeBackground", 120, 0)
    light.inputs[1].default_value = 0.57
    link(pal.outputs[0], light.inputs[0])
    link(light.outputs[0], node(tree, "ShaderNodeOutputWorld", 340, 0).inputs[0])


def scenery(group):
    rng = np.random.default_rng(615241)
    # Actual silhouettes at varying distance behind the actor. Gloss and
    # out-of-focus highlights are evaluated through the camera aperture.
    v = []
    f = []
    c = []

    def add(p, color):
        start = len(v)
        for k in p:
            v.append(k)
            c.append((*color, 1))
        f.append(tuple(range(start, len(v))))

    # Long soft gradients behind reeds, seen from a narrow cone at 3-5 m.
    for _ in range(288):
        x, y, z = rng.uniform([-3.1, 1.58, -1.97], [3.1, 3.55, -1.24])
        length = rng.uniform(0.9, 3.76)
        w = rng.uniform(0.003, 0.015)
        tilt = rng.normal(0, 0.15)
        wind = rng.normal(-0.036, 0.135)
        hue = rng.uniform(0.02, 0.65)
        high = np.array([0.219, 0.18, 0.064])
        low = np.array([0.017, 0.057, 0.038])
        color = ((1 - hue) * low + hue * high) * 10 ** rng.uniform(-0.51, 0.19)

        def point(t, edge):
            drift = length * (wind * t * t + tilt * t)
            return (
                x + drift + edge * w * (1 - t) ** 0.53,
                y + t * 0.019,
                z + length * t,
            )

        for i in range(12):
            bottom, r = i / 12, (i + 1) / 12
            add(
                [point(bottom, -1), point(bottom, 1), point(r, 1), point(r, -1)],
                color * (0.42 + 0.58 * bottom),
            )
    for _ in range(880):
        x, y, z = rng.uniform([-2.2, 1.7, -1.05], [2.2, 3.72, 1.57])
        r = rng.uniform(0.0013, 0.0082)
        color = np.array([0.74, 0.786, 0.607]) * 10 ** rng.uniform(-1.3, 0.41)
        # Small holes in the canopy, in perspective.
        add(
            [
                (x + r * np.cos(t), y, z + 0.71 * r * np.sin(t))
                for t in np.linspace(0, np.pi * 2, 12, endpoint=False)
            ],
            color,
        )
    sky = bpy.data.meshes.new("Water and canopy")
    sky.from_pydata(
        [(-5, 4, -3), (5, 4, -3), (5, 4, 4), (-5, 4, 4)], [], [(0, 1, 2, 3)]
    )
    horizon = bpy.data.objects.new("Far bank", sky)
    group.objects.link(horizon)
    horizon.visible_shadow = False
    horizon.visible_diffuse = False
    mat = bpy.data.materials.new("Distant leaves")
    mat.use_nodes = True
    tree, link = batch(mat)
    tex = node(tree, "ShaderNodeTexCoord", -970, 0)
    shape = node(tree, "ShaderNodeVectorMath", -742, 0)
    shape.operation = "MULTIPLY"
    shape.inputs[1].default_value = (1.15, 1, 0.655)
    link(tex.outputs["Object"], shape.inputs[0])
    noise = node(tree, "ShaderNodeTexNoise", -520, 0)
    noise.inputs["Scale"].default_value = 2.37
    noise.inputs["Detail"].default_value = 5.7
    noise.inputs["Roughness"].default_value = 0.53
    noise.inputs["Distortion"].default_value = 0.39
    link(shape.outputs[0], noise.inputs[0])
    colors = node(tree, "ShaderNodeValToRGB", -271, 0)
    ramp = colors.color_ramp
    ramp.elements[0].position = 0.21
    ramp.elements[0].color = (0.005, 0.013, 0.013, 1)
    ramp.elements[1].position = 0.77
    ramp.elements[1].color = (0.18, 0.14, 0.038, 1)
    ramp.elements.new(0.456).color = (0.025, 0.059, 0.038, 1)
    ramp.elements.new(0.57).color = (0.054, 0.092, 0.051, 1)
    link(noise.outputs[0], colors.inputs[0])
    emit = node(tree, "ShaderNodeEmission", 75, 0)
    link(colors.outputs[0], emit.inputs[0])
    link(emit.outputs[0], node(tree, "ShaderNodeOutputMaterial", 310, 0).inputs[0])
    sky.materials.append(mat)
    mesh = bpy.data.meshes.new("Riparian light")
    mesh.from_pydata(v, [], f)
    mesh.update()
    attr = mesh.color_attributes.new("Canopy", "FLOAT_COLOR", "POINT")
    attr.data.foreach_set("color", np.array(c, dtype="f").ravel())
    obj = bpy.data.objects.new("Out of focus · near bank", mesh)
    group.objects.link(obj)
    obj.visible_shadow = False
    obj.visible_diffuse = False
    mat = bpy.data.materials.new("Leaf shadows")
    mat.use_nodes = True
    tree, link = batch(mat)
    info = node(tree, "ShaderNodeVertexColor", -240, 0)
    info.layer_name = "Canopy"
    emit = node(tree, "ShaderNodeEmission", 0, 0)
    link(info.outputs[0], emit.inputs[0])
    link(emit.outputs[0], node(tree, "ShaderNodeOutputMaterial", 220, 0).inputs[0])
    mesh.materials.append(mat)


def stage(sc, branch):
    def group(name):
        g = bpy.data.collections.new(name)
        sc.collection.children.link(g)
        return g

    setpieces = group("01   Willow bank")
    lights = group("02   Daylight")
    cameras = group("03   Cameras")
    sc.render.engine = "CYCLES"
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.filepath = "//frames/kingfisher-"
    sc.cycles.samples = 64
    sc.cycles.use_denoising = True
    sc.cycles.use_adaptive_sampling = False
    sc.cycles.max_bounces = 5
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 3
    sc.cycles.transparent_max_bounces = 20
    sc.cycles.sample_clamp_indirect = 8
    sc.cycles.seed = 216
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    root = bpy.data.objects["Alcedo"]
    head = bpy.data.objects["Head"]
    origin = focus(cameras, "Follow · shoulder", root, (0, 32, 0))
    eye = focus(cameras, "Focus · nearer eye", head, (-13.071888, 14.558945, 18.48272))
    gradient(sc)
    scenery(setpieces)
    willow(branch, setpieces)
    light(
        lights,
        origin,
        "Through the alder",
        (-338, 386, 236),
        (1, 0.904, 0.769),
        6,
        0.205,
        0.307,
    )
    light(
        lights,
        origin,
        "Waterline",
        (22, -195, 316),
        (0.639, 0.808, 1),
        0.63,
        0.498,
        0.153,
    )
    light(lights, origin, "Rim", (216, 219, -260), (1, 0.819, 0.564), 4.7, 0.127, 0.265)
    light(lights, origin, "Sky", (-64, 272, -13), (0.46, 0.703, 1), 0.83, 0.526, 0.26)
    shots = {
        "portrait": camera(
            cameras,
            "01   Portrait",
            origin,
            (-139, 58, 1090),
            211,
            7.1,
            (-21, 15, 0),
            eye,
        ),
        "flight": camera(
            cameras, "02   Flight", origin, (-15, 99, 1396), 129, 7.2, (-10, 17, 0), eye
        ),
        "study": camera(
            cameras, "03   Wing", origin, (-47, 105, 1240), 138, 18, (-7, 22, 0), origin
        ),
        "turn": camera(
            cameras,
            "06   Crossing",
            origin,
            (-47, 105, 1240),
            135,
            13,
            (-6, -4, 0),
            origin,
        ),
        "bank": camera(
            cameras,
            "07   Sweep",
            origin,
            (-24, 87, 1140),
            183,
            14,
            (-5, -15, 0),
            origin,
        ),
        "macro": camera(
            cameras, "04   Eye", eye, (42, 47, 845), 269, 9.5, (-8, -1.8, 0), eye
        ),
        "feet": camera(
            cameras,
            "05   Contact",
            None,
            (-161, 79, 668),
            299,
            29,
            (0, -0.3, 0),
            origin,
        ),
    }
    sc.camera = shots["portrait"]
    return shots


def device(sc):
    preferences = bpy.context.preferences.addons["cycles"].preferences
    preferences.compute_device_type = "OPTIX"
    preferences.get_devices()
    found = False
    for part in preferences.devices:
        part.use = part.type == "OPTIX"
        found |= part.use
    assert found
    sc.cycles.device = "GPU"


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("model", type=Path)
    p.add_argument("branch", type=Path)
    p.add_argument("folder", type=Path)
    p.add_argument("--optix", action="store_true")
    p.add_argument("--poses", nargs="*", default=[])
    p.add_argument("--save")
    p.add_argument("--suffix")
    p.add_argument("--seed", type=int, default=216)
    p.add_argument("--coverts", action="store_true")
    p.add_argument("--scale", type=int, default=100)
    p.add_argument("--samples", type=int, default=64)
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    sc = load(args.model)
    fix(args.model)
    shots = stage(sc, args.branch)
    extras = []
    if args.coverts:
        from fletch import build

        extras = build(args.folder)
    if args.save:
        out = (args.folder / args.save).with_suffix(".blend")
        if out.exists():
            raise FileExistsError(out)
        sc.frame_set(0)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(out), compress=True)
    if args.optix:
        device(sc)
    sc.cycles.samples = args.samples
    sc.cycles.seed = args.seed
    sc.render.resolution_percentage = args.scale
    for pose in args.poses:
        camera, t, kind = pose.split("/")
        assert kind in ["raw", "fixed", "down"]
        if kind == "down":
            assert extras
        for obj in extras:
            obj.hide_render = kind != "down"
            obj.hide_viewport = obj.hide_render
        sc.camera = shots[camera]
        frame = float(t) * sc.render.fps
        sc.frame_set(int(frame), subframe=frame % 1)
        for obj in bpy.data.objects:
            for mod in obj.modifiers:
                if mod.type == "NODES":
                    mod.show_render = kind != "raw"
                    mod.show_viewport = mod.show_render
        sc.render.filepath = str(
            args.folder / (camera + "-" + t + "-" + (args.suffix or kind) + ".png")
        )
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
