"""A moving child, an enclosing shell and a shape key. Run inside a separate Blender process."""

from pathlib import Path
import sys
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "skills/realism-lab/scripts"))
import clearance as check  # noqa: E402


def block(name, location, size):
    bpy.ops.mesh.primitive_cube_add(size=size, location=location)
    obj = bpy.context.object
    obj.name = name
    return obj


def main():
    assert bpy.app.background
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    outer = block("Case", (1, 3, 2), 2)
    outer.scale = (1.0, 2.0, 0.8)
    inner = block("Ring", (0, 0, 0), 0.5)
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(1, 3, 2))
    parent = bpy.context.object
    inner.parent = parent
    for frame, x in [(0, -1), (1, 0), (2, 1), (3, 2), (4, 3)]:
        parent.location.x = x
        parent.keyframe_insert(data_path="location", frame=frame)
    pairs = check.checked_pairs([dict(label="in", a=["Ring"], b=["Case"])], ["Case", "Ring"])
    for fast in (False, True):
        out = check.run(scene, pairs, [0, 1, 2, 3, 4], fast)
        assert [bool(r["hits"]) for r in out] == [False, True, False, True, False], out
    parent.animation_data_clear()
    parent.location.x = 1.0
    inner.shape_key_add(name="Basis")
    key = inner.shape_key_add(name="Push")
    for pt in key.data:
        pt.co.x += 1.0
    for frame, v in ((0, 0), (1, 1)):
        key.value = v
        key.keyframe_insert(data_path="value", frame=frame)
    out = check.run(scene, pairs, [0, 1])
    assert [bool(r["hits"]) for r in out] == [False, True], out
    try:
        check.run(scene, pairs, [0, 1], True)
    except ValueError as e:
        assert "--rigid" in str(e)
    else:
        raise AssertionError("Cached a changing surface")
    print("CLEARANCE OK. Parent, containment, exact fractions and shape key")


if __name__ == "__main__":
    main()
