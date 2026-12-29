"""Check the packed Blender file in a fresh process, after saving and closing."""

from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_read import GROUPS, write


def verify(clock, destination):
    sc = bpy.context.scene
    assert sc.render.fps == 120
    assert all(image.packed_file for image in bpy.data.images if image.source == "FILE")
    assert not bpy.data.libraries
    assert not any(text.use_module for text in bpy.data.texts)
    for k in GROUPS:
        obj = bpy.data.objects[k]
        assert any(
            mod.type == "NODES" and mod.show_render and mod.show_viewport
            for mod in obj.modifiers
        )
    t = list(map(float, clock.read_text().splitlines()))
    with destination.open("wb") as f:
        write(sc, t, f)
    print("Sampled", len(t), "poses after reopening")


if __name__ == "__main__":
    verify(*map(Path, sys.argv[sys.argv.index("--") + 1 :]))
