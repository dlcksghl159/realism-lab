"""Run in a fresh Blender background process. No external data, no save."""

import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts")
)
from normal_field import install


def reject(obj, *args):
    before = (len(obj.data.attributes), len(obj.modifiers), len(bpy.data.node_groups))
    try:
        install(obj, *args)
    except ValueError:
        assert before == (
            len(obj.data.attributes),
            len(obj.modifiers),
            len(bpy.data.node_groups),
        )
    else:
        raise AssertionError("Bad input was accepted")


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    p = np.array([(-1, 0, 0), (1, 0, 0), (0, 1, 0), (0, -1, 0)], dtype="f")
    mesh = bpy.data.meshes.new("Fin")
    mesh.from_pydata(p.tolist(), [], [(0, 1, 2), (1, 0, 3)])
    mesh.update()
    for face in mesh.polygons:
        face.use_smooth = True
    obj = bpy.data.objects.new("Fin", mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.shape_key_add(name="Basis")
    lift = obj.shape_key_add(name='Up "A"')
    lift.data[2].co.z += 0.5
    turn = obj.shape_key_add(name="Down · B")
    turn.data[3].co.z -= 0.42
    turn.slider_min = -1
    normal = np.tile([0, 0, 1.0], (len(p), 1))
    a = np.tile([0.48, 0, -0.13], (len(p), 1))
    b = np.tile([0, 0.71, -0.286], (len(p), 1))
    changes = {turn.name: b, lift.name: a}
    reject(obj, p[::-1], normal, changes)
    reject(obj, p, normal[:-1], changes)
    reject(obj, p, normal * 0.8, changes)
    reject(obj, p, normal, {"lost": b})
    reject(obj, p, normal, {turn.name: b * np.nan})
    reject(obj, p, normal, {"Basis": a})
    turn.mute = True
    reject(obj, p, normal, changes)
    turn.mute = False
    turn.relative_key = lift
    reject(obj, p, normal, changes)
    turn.relative_key = mesh.shape_keys.reference_key
    turn.vertex_group = "group"
    reject(obj, p, normal, changes)
    turn.vertex_group = ""
    mod = install(obj, p, normal, changes)
    assert len(mod.node_group.animation_data.drivers) == 2
    reject(obj, p, normal, changes)
    for u, v in [
        (0, 0),
        (1, 0),
        (0, 0.69),
        (0.78, 0.94),
        (0.92, -0.21),
        (0.06, 0.12),
        (0, 0),
    ]:
        lift.value = u
        turn.value = v
        bpy.context.view_layer.update()
        current = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        pos = np.array([tuple(x.co) for x in current.vertices])
        expected = p.copy()
        expected[2, 2] += 0.5 * u
        expected[3, 2] -= 0.42 * v
        np.testing.assert_allclose(pos, expected, atol=1e-5)
        d = normal + u * a + v * b
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        n = np.asarray([tuple(k.vector) for k in current.corner_normals])
        ids = [k.vertex_index for k in current.loops]
        np.testing.assert_allclose(n, d[ids], atol=1e-5)
    print("Verified 42 corners, 28 vertices, 10 rejected setups")


if __name__ == "__main__":
    main()
