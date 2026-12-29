"""Package an unpack-and-play version of the willow bank in Blender 4.5.

Run after studio.py --coverts --save feathers. See take.md for the full command.
"""

from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import camera, xyz
from keratin import bill, feet


CARD = """REEDLIGHT   /   One kingfisher, one return

0 – 1344 frames   •   120 frames per second   •   11.2 seconds

Render the current frame with F12. Scrub the timeline to move. For a quick preview,
switch to Solid and keep the camera view. Frame dropping follows elapsed
time during playback. Use the arrow keys to see every stored frame.
The first and final poses match. Leave out the last frame in a loop.

    0     study the feet on the willow
  209     inspect the eyelid
  906     toes release
 1084     wings cross
 1165     toes reach
 1169     grip returns

00   Return follows the full performance. Its lens pulls back before lift.
01 – 07 are independent inspection cameras. They can crop a fast wing.
Select one in the Outliner, then use View > Cameras > Set Active Object
as Camera. Select 00 to restore the full shot.

Hide collection 04 to see the original shoulder without the short feathers.
Inspect a wing in Geometry Nodes to see how light follows the shape keys.
The branch is fixed. The lights move with the shoulder for inspection.
The stage, moving camera and extra feathers are specific to this file.
Use the GLB for the single character with a small feather texture.

The file includes its textures and a procedural finish on beak and feet.
Playback uses no Python.
Rendered stills and image sequences write to //frames/ beside this file.

Reedlight by Realism Lab contributors   •   CC BY 4.0
https://github.com/dlcksghl159/realism-lab/tree/main/studies/reed/transfer
https://creativecommons.org/licenses/by/4.0/
Please credit the authors and note any changes when sharing a copy.
"""


def track(sc):
    pivot = sc.objects["Follow · shoulder"]
    eye = sc.objects["Focus · nearer eye"]
    aim = (-127, 86, 1396)
    cam = camera(
        bpy.data.collections["03   Cameras"],
        "00   Return",
        pivot,
        aim,
        192,
        10,
        (0, 0, 0),
        eye,
    )
    for frame, wide in (
        (0, False),
        (812, False),
        (919, True),
        (1162, True),
        (1282, False),
        (1344, False),
    ):
        cam.location = xyz(aim) + xyz((-2, 4, 0) if wide else (-10, 1, 0))
        cam.keyframe_insert("location", frame=frame)
        cam.data.lens = 103.5 if wide else 192
        cam.data.keyframe_insert("lens", frame=frame)

    for obj in (cam, cam.data):
        for curve in obj.animation_data.action.fcurves:
            for k in curve.keyframe_points:
                k.interpolation = "BEZIER"
                k.handle_left_type = k.handle_right_type = "AUTO_CLAMPED"
            curve.update()
    sc.camera = cam
    for frame, name in [
        (0, "Perch"),
        (209, "Blink"),
        (906, "Lift"),
        (1084, "Cross"),
        (1169, "Grip"),
    ]:
        sc.timeline_markers.new(name, frame=frame)
    sc.sync_mode = "FRAME_DROP"
    sc.render.filepath = "//frames/kingfisher-"
    sc.frame_set(0)
    return cam


def layout(sc, cam):
    note = bpy.data.texts.new("Reedlight · Start here")
    note.write(CARD)
    note.cursor_set(0)
    for scr in bpy.data.screens:
        for area in scr.areas:
            for space in area.spaces:
                if space.type == "FILE_BROWSER" and space.params:
                    # The factory Shading workspace can save an absolute user directory.
                    space.params.directory = b"//" + b"./" * 500
                    space.params.directory = b"//"
                if space.type == "TEXT_EDITOR":
                    space.text = note
                if scr != bpy.context.screen or space.type != "VIEW_3D":
                    continue
                space.overlay.show_overlays = False
                space.clip_start = 0.001
                space.clip_end = 32
                space.show_gizmo = False
                space.shading.type = "MATERIAL"
                space.shading.use_scene_world = True
                space.shading.use_scene_lights = True
                region = space.region_3d
                region.view_location = sc.objects[
                    "Follow · shoulder"
                ].matrix_world.translation
                region.view_distance = 0.32
                region.view_rotation = cam.matrix_world.to_quaternion()
                region.view_perspective = "CAMERA"
                region.view_camera_zoom = 14

    for obj in sc.objects:
        obj.select_set(False)
    bpy.context.view_layer.objects.active = cam
    cam.select_set(True)


def prepare(dst):
    if dst.exists():
        raise FileExistsError(dst)
    sc = bpy.context.scene
    assert len(sc.timeline_markers) == 0
    assert sc.frame_start == 0 and sc.frame_end == 1344 and sc.render.fps == 120
    assert all(
        sc.objects.get("Coverts · " + side + " wing") for side in ("Left", "Right")
    )
    feet()
    bill()
    layout(sc, track(sc))
    bpy.ops.file.pack_all()
    assert not bpy.utils.blend_paths(packed=False)
    assert not bpy.data.libraries
    assert len(bpy.data.images) == 4 and all(i.packed_file for i in bpy.data.images)
    bpy.ops.wm.save_as_mainfile(
        filepath=str(dst.resolve()), compress=True, relative_remap=False
    )


if __name__ == "__main__":
    prepare(Path(sys.argv[-1]))
