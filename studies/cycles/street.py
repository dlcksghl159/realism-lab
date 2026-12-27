"""Street study. Displaced paving and an intersecting water/air interface, in metres."""

from random import Random

import bpy
from mathutils import Matrix, Vector
import numpy as np

from core import LIB, area, box, camera, matte, model, plane, principled, rad, shaders, sky, surface


def street(mode):
    # Keep geometry identical between treatments. Sample image and UVs in Blender's
    # bottom-up orientation. Tile two metres per repeat in both dimensions.
    image = bpy.data.images.load(str(LIB / "mossy_cobblestone" / "height.jpg"))
    image.colorspace_settings.name = "Non-Color"
    w, h = image.size
    data = np.empty(w * h * image.channels, dtype=np.float32)
    image.pixels.foreach_get(data)
    height = data.reshape(h, w, -1)[:, :, 0]
    extent = 6
    bpy.ops.mesh.primitive_grid_add(
        x_subdivisions=1000, y_subdivisions=1000, size=extent, location=(0, 0, 0)
    )
    mesh = bpy.context.object.data
    coords = np.empty(len(mesh.vertices) * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", coords)
    x, y, z = coords.reshape(-1, 3).T
    u, v = (x / 2 + 1.5 + 0.12) % 1, (y / 2 + 1.5 + 0.06) % 1
    local = height[(v * h).astype(int) % h, (u * w).astype(int) % w]
    # Uneven settlement and a slight crown. The height data is relative.
    z[:] = (
        (local - 0.445) * 0.067
        + 0.004 * np.sin(5 * x + 2 * y)
        + 0.004 * np.sin(4 * y + 2 * x)
        + 0.002 * np.cos(11 * x - 5 * y)
    )
    mesh.vertices.foreach_set("co", coords)
    mesh.polygons.foreach_set("use_smooth", np.ones(len(mesh.polygons), dtype=np.bool_))
    mesh.update()
    m = surface("mossy_cobblestone", 0.59, scale=3, shift=(0.12, 0.06))
    mesh.materials.append(m)
    paving = bpy.context.object
    if mode != "dry":
        tree = m.node_tree
        p = principled(m)
        base = p.inputs["Base Color"]
        color = base.links[0].from_socket
        mix = tree.nodes.new("ShaderNodeVectorMath")
        mix.operation = "SCALE"
        mix.inputs["Scale"].default_value = 0.41
        tree.links.new(color, mix.inputs[0])
        tree.links.new(mix.outputs[0], base)
        rough = p.inputs["Roughness"]
        if mode == "uniform":
            tree.links.remove(rough.links[0])
            rough.default_value = 0.06
        else:
            mul = tree.nodes.new("ShaderNodeMath")
            mul.operation = "MULTIPLY"
            mul.inputs[1].default_value = 0.37
            tree.links.new(rough.links[0].from_socket, mul.inputs[0])
            tree.links.new(mul.outputs[0], rough)
    extension = bpy.data.objects.new("Background paving", paving.data)
    bpy.context.scene.collection.objects.link(extension)
    extension.location = (0, 6, -0.003)
    if mode in ("pools", "ripples"):
        water = matte("Water", (0.993, 0.998, 1), 0.026)
        bs = principled(water)
        bs.inputs["IOR"].default_value = 1.333
        bs.inputs["Transmission Weight"].default_value = 1
        plane("Interface", (0, 2, 0.0006), 11.99, water)
        if mode == "ripples":
            tree = water.node_tree
            uv = tree.nodes.new("ShaderNodeTexCoord")
            scale = tree.nodes.new("ShaderNodeVectorMath")
            scale.operation = "SCALE"
            scale.inputs["Scale"].default_value = 1 / 2.3
            tree.links.new(uv.outputs["Object"], scale.inputs[0])
            texture = tree.nodes.new("ShaderNodeTexImage")
            texture.image = bpy.data.images.new("Puddle slopes", 1536, 1536, float_buffer=True)
            texture.image.colorspace_settings.name = "Non-Color"
            tree.links.new(scale.outputs[0], texture.inputs[0])
            bump = tree.nodes.new("ShaderNodeBump")
            bump.inputs["Distance"].default_value = 0.0011
            tree.links.new(texture.outputs[0], bump.inputs["Height"])
            tree.links.new(bump.outputs[0], bs.inputs["Normal"])
            impact_map(0)


def impact_map(seconds):
    """Analytic damped wake on the exposed interface. No fluid solver or curb reflection."""
    image = bpy.data.images["Puddle slopes"]
    size = image.size[0]
    period = 2.3
    rng = Random(410)
    field = np.zeros((size, size, 4), np.float32)
    field[:, :, 3] = 1
    # Evaluate one tile plus wrapped borders. There is no frame-to-frame accumulation.
    for i in range(256):
        x, y = rng.randrange(size), rng.randrange(size)
        age = (seconds + rng.uniform(0, 2.8)) % 2.8
        amp = rng.uniform(0.45, 1.0)
        speed = rng.uniform(0.22, 0.31)
        if age > 0.67:
            continue
        radius = speed * age
        bound = int((radius + 0.025) * size / period) + 1
        axis = np.arange(-bound, bound + 1)
        r = np.hypot(axis[:, None], axis[None, :]) * period / size
        d = r - radius
        # The leading crest has a short, dispersing train behind it.
        phase = d / (0.015 + 0.005 * age) + d * d * 82
        height = amp * np.sin(2 * np.pi * phase) * np.exp(-((d / (0.016 + 0.030 * age)) ** 2))
        height *= np.exp(-age * 4.8) * min(1.0, age * 42) * min(1.0, (0.67 - age) * 20)
        field[(axis[:, None] + y) % size, (axis[None, :] + x) % size, 0] += height
    field[:, :, 0] += 0.5
    field[:, :, 1:3] = field[:, :, :1]
    image.pixels.foreach_set(field.ravel())
    image.update()


def droplets(objects):
    """Small beads intersecting the enamel. Keep droplet positions for all floor variants."""
    rng = Random(8801)
    glass = matte("Beads", (0.992, 0.995, 1), 0.041)
    bs = principled(glass)
    bs.inputs["IOR"].default_value = 1.333
    bs.inputs["Transmission Weight"].default_value = 1
    shapes = []
    weights = []
    for src in objects:
        if src.type != "MESH" or src.hide_render:
            continue
        transform = src.matrix_world
        for tri in src.data.loop_triangles:
            a, b, c = [transform @ src.data.vertices[k].co for k in tri.vertices]
            cross = (b - a).cross(c - a)
            if cross.length < 1e-10:
                continue
            normal = cross.normalized()
            shapes.append((a, b, c, normal))
            weights.append(cross.length * max(0, 1 + normal.z) ** 2)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
    base = bpy.context.object
    points = [v.co.copy() for v in base.data.vertices]
    triangles = [tuple(f.vertices) for f in base.data.polygons]
    verts = []
    faces = []
    for a, b, c, normal in rng.choices(shapes, weights=weights, k=1870):
        u, v = rng.random(), rng.random()
        if u + v > 1:
            u, v = 1 - u, 1 - v
        size = 0.00035 + 0.00144 * rng.random() ** 2
        location = a + u * (b - a) + v * (c - a) - normal * size * 0.36
        index = len(verts)
        verts.extend(location + size * p for p in points)
        faces.extend(tuple(i + index for i in face) for face in triangles)
    base.data = bpy.data.meshes.new("Rain")
    base.data.from_pydata(verts, [], faces)
    base.data.polygons.foreach_set("use_smooth", np.ones(len(faces), dtype=np.bool_))
    base.data.materials.append(glass)


def build(mode):
    sky("courtyard_night", 0.44, rad(-47))
    street(mode)
    plane("Backlot", (0, 7, -0.04), 22, matte("Concrete", (0.018, 0.021, 0.024), 0.39))
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=48, radius=0.152, depth=0.059, location=(-0.416, 0.302, -0.014)
    )
    plinth = bpy.context.object
    plinth.data.materials.append(matte("Plinth", (0.062, 0.056, 0.049), 0.44, 0.46))
    edge = plinth.modifiers.new("Bevel", "BEVEL")
    edge.width = 0.003
    edge.segments = 3
    hydrant = model(
        "fire_hydrant",
        (-0.675, 0.152, 0.0154),
        rotation=(0, 0, rad(30)),
        keep=lambda n: "aged" in n,
    )
    droplets(hydrant)
    for bs in shaders(hydrant):
        bs.inputs["Coat Weight"].default_value = 0.34
        bs.inputs["Coat Roughness"].default_value = 0.12
    model("metal_trash_can", (-0.84, 1.27, 0), rotation=(0, 0, rad(-9)), keep=lambda n: "rust" in n)
    model("cardboard_box_01", (-1.14, 0.27, -0.005), rotation=(0, 0, rad(7)))
    model("concrete_road_barrier", (1.99, 1.74, 0.003), rotation=(0, 0, rad(38)))
    model("street_lamp_01", (-1.62, 2.38, 0))
    model("old_tyre", (-1.57, 0.39, 0.27), rotation=(rad(11), 0, rad(-12)))
    model("can_rusted", (0.63, 0.65, 0.064), rotation=(rad(-91), 0, rad(51)))
    rng = Random(23)
    for i in range(11):
        x, y = rng.choice([(-0.69, 0.25), (0.54, 0.66), (-0.74, -0.19), (0.91, 0.34)])
        model(
            "bark_debris_01",
            (x + rng.uniform(-0.22, 0.16), y + rng.uniform(-0.18, 0.18), 0.004),
            rng.uniform(0.058, 0.17),
            rotation=(0, 0, rng.random() * 6.28),
        )
    camera((0.046, -1.85, 0.427), (0.035, 0.15, 0.307), 36, 1.9, (-0.42, 0.074, 0.36))
    area("Cool key", (-0.89, -0.76, 1.39), (-0.35, 0.21, 0.32), 0.44, 27, (0.4, 0.76, 1.0), 0.99)
    area("Red rim", (0.85, 1.24, 0.81), (-0.46, 0.26, 0.3), 0.37, 49, (1.0, 0.082, 0.018), 0.84)
    area("Blue edge", (-0.5, 1.53, 1.33), (-0.46, 0.26, 0.5), 0.17, 43, (0.16, 0.67, 1.0), 0.85)
    area("Lantern", (-1.15, 2.03, 2.04), (-1.15, 1.3, 0), 0.31, 65, (1.0, 0.38, 0.16))
    area("Awning", (1.58, -0.1, 1.47), (-0.15, 0.57, 0.1), 0.99, 19, (0.38, 0.54, 1.0), 2.0)
    steel = matte("Paint", (0.032, 0.036, 0.043), 0.42, 0.42)
    # Two window bays flank a recessed entrance. Aim the row across the view.
    library = {o.name: o for o in model("modular_factory_facade") if o.type == "MESH"}
    for source in library.values():
        source.hide_render = True
    row = Matrix.Translation(Vector((-0.06, 6.1, 0))) @ Matrix.Rotation(rad(-12), 4, "Z")

    def bay(name, source_center, z, x, rgb=None):
        for prefix in ["wall_", ""]:
            original = library[prefix + name]
            part = original.copy()
            bpy.context.scene.collection.objects.link(part)
            part.hide_render = False
            part.matrix_world = (
                row @ Matrix.Translation(Vector((x - source_center, 0, -z))) @ original.matrix_world
            )
            for slot in part.material_slots:
                if "windows_glass" not in slot.material.name or not rgb:
                    continue
                slot.link = "OBJECT"
                slot.material = matte("Night shift", (0.028, 0.025, 0.019), 0.38)
                p = principled(slot.material)
                p.inputs["Emission Color"].default_value = (*rgb, 1)
                p.inputs["Emission Strength"].default_value = 1.161

    bay("window_tall_large_01", -10.5, 4, -2.83, (1.0, 0.21, 0.052))
    bay("door_recessed_small_01", 13.5, 0, 0.17)
    bay("window_tall_large_02", -10.5, 8, 3.17, (0.03, 0.49, 1.0))
    bay("window_tall_large_04", -10.5, 16, 6.17)
    for x, rgb in [(-1.32, (1, 0.21, 0.045)), (1.63, (0.026, 0.67, 1.0))]:
        y = 5.68 - x * 0.212
        area("Sconce", (x, y - 0.18, 1.66), (x, y + 0.14, 1.41), 0.13, 10, rgb, 0.38)
        fixture = matte("Marker", (0.02, 0.02, 0.02))
        p = principled(fixture)
        p.inputs["Emission Color"].default_value = (*rgb, 1)
        p.inputs["Emission Strength"].default_value = 9.0
        for h in [0.35, 1.4]:
            box("Pilot", (x, y, h), (0.046, 0.042, 0.18), fixture)
        box("Post", (x - 0.10, y + 0.06, 1.4), (0.12, 0.12, 2.8), steel)
    model("industrial_wall_lamp", (0.96, 5.818, 1.64), rotation=(0, 0, rad(-12)))
    area("Door", (0.94, 5.43, 1.59), (0.68, 5.89, 0.81), 0.31, 9, (1, 0.44, 0.16), 0.55)
    for i in range(5):
        x = -1 + i * 0.57
        y = 5.08 - 0.2 * x
        box(
            "Step",
            (x, y, 0.078),
            (0.565, 0.73, 0.17),
            steel,
            rotation=(0, 0, rad(-12)),
            bevel=0.017,
        )
    for x in [-3.17, -2.13, -0.84, 1.34, 2.5, 3.54]:
        box("Bollard", (x, 4.17, 0.38), (0.069, 0.069, 0.76), steel, bevel=0.009)
    for z in (0.33, 0.66):
        for x in [-2.86, 3.36]:
            box("Railing", (x, 4.17, z), (4.04, 0.068, 0.039), steel, bevel=0.007)
