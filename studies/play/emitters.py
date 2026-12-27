"""Make the four area lights visible along probe rays, without lighting the scene twice."""

import math
import bpy


def camera_cards(scene):
    lights = [o for o in scene.objects if o.type == "LIGHT" and o.data.type == "AREA"]
    assert len(lights) == 4
    for light in lights:
        a = light.data
        assert a.shape == "RECTANGLE" and a.normalize and abs(a.spread - math.pi) < 1e-5
        w, h = a.size, a.size_y
        mesh = bpy.data.meshes.new("Card")
        # A Blender area light faces local -Z.
        mesh.from_pydata(
            [
                (w * x, h * y, 0)
                for x, y in ((-0.5, -0.5), (-0.5, 0.5), (0.5, 0.5), (0.5, -0.5))
            ],
            [],
            [(0, 1, 2, 3)],
        )
        ob = bpy.data.objects.new("Probe | " + light.name, mesh)
        scene.collection.objects.link(ob)
        ob.matrix_world = light.matrix_world.copy()
        for ray in ("diffuse", "glossy", "shadow", "transmission", "volume_scatter"):
            setattr(ob, "visible_" + ray, False)
        mat = bpy.data.materials.new(ob.name)
        mat.use_nodes = True
        mat.cycles.emission_sampling = "NONE"
        nodes = mat.node_tree.nodes
        link = mat.node_tree.links.new
        add = nodes.new
        nodes.remove(nodes["Principled BSDF"])
        front = add("ShaderNodeMath")
        front.operation = "SUBTRACT"
        front.inputs[0].default_value = 1
        link(add("ShaderNodeNewGeometry").outputs["Backfacing"], front.inputs[1])
        emit = add("ShaderNodeEmission")
        emit.inputs["Color"].default_value = tuple(
            v * a.energy / (math.pi * w * h) for v in a.color
        ) + (1.0,)
        link(front.outputs[0], emit.inputs["Strength"])
        blend = add("ShaderNodeAddShader")
        link(emit.outputs[0], blend.inputs[0])
        link(add("ShaderNodeBsdfTransparent").outputs[0], blend.inputs[1])
        link(blend.outputs[0], nodes["Material Output"].inputs[0])
        mesh.materials.append(mat)
        print(
            "EMITTER",
            light.name,
            tuple(round(v, 3) for v in emit.inputs[0].default_value),
            flush=True,
        )
