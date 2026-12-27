"""Render six registered linear-light views of the room and of the space under the spout."""

from pathlib import Path
import argparse, json, sys
import numpy as np
from mathutils import Matrix, Vector
import bpy

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "studies" / "play"))
from source import CACHE, assemble, AXES, all_parents, assign
from core import reset, camera

ORIGINS = {
    "room": (0.0, 0.229, 0.044),
    "basin": (-0.042, 0.128, 0.13),
    "alcove": (0.0, 0.118, 0.099),
    "board": (-0.336, 0.14, 0.316),
}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    p.add_argument("--probes", nargs="+", default=list(ORIGINS), choices=list(ORIGINS))
    p.add_argument("--size", type=int, default=512)
    p.add_argument("--samples", type=int, default=64)
    p.add_argument("--no-cards", action="store_true")
    p.add_argument("--resume", action="store_true")
    opts = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    s = reset(opts.size, opts.samples, opts.device)
    s.render.resolution_y = opts.size
    s.render.use_persistent_data = False
    s.render.image_settings.file_format = "OPEN_EXR"
    s.render.image_settings.color_depth = "32"
    s.render.image_settings.color_mode = "RGB"
    s.render.image_settings.exr_codec = "ZIP"
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_min_samples = 16
    s.cycles.adaptive_threshold = 0.023
    s.cycles.use_animated_seed = False
    m, base, rows = assemble()
    if not opts.no_cards:
        from emitters import camera_cards

        camera_cards(s)
    xform = base.matrix_world @ AXES.inverted()
    cam = camera((0.0, 0.0, 0.0), (0.0, 0.0, 1.0), 18.0)
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.sensor_width = 36.0
    cam.data.clip_start = 0.0006
    items = [o for o in s.objects if base.name in all_parents(o) and not o.hide_render]
    visibility = [o.visible_camera for o in items]
    for label in opts.probes:
        dst = CACHE / ("panorama" if opts.no_cards else "cards") / label
        dst.mkdir(exist_ok=True, parents=True)
        for ob, visible in zip(items, visibility):
            ob.hide_render = label == "room"
            near_cup = assign(ob, base)[1] in ("cup", "pool", "bubbles")
            # Cast the original shadows. The cup is a separate proxy on re-projection.
            ob.visible_camera = visible and not (near_cup and label == "alcove")
        point = ORIGINS[label]
        origin = xform @ Vector(point)
        axes = []
        for face, aim in enumerate(np.vstack([np.eye(3), -np.eye(3)])):
            up = (
                np.array([0.0, 1.0, 0.0])
                if aim[1] == 0
                else np.array([0.0, 0.0, -aim[1]])
            )
            right = np.cross(aim, up)
            basis = np.stack([right, up, -aim], axis=1)
            frame = xform.to_3x3() @ Matrix(basis)
            mat = frame.to_4x4()
            mat.translation = origin
            cam.matrix_world = mat
            bpy.context.view_layer.update()
            assert (
                max(abs(n) for row in (cam.matrix_world - mat) for n in row) < 0.00001
            )
            info = dict(
                tag=label,
                cards=not opts.no_cards,
                position=list(point),
                axes=basis.tolist(),
                side=opts.size,
                samples=opts.samples,
                face=face,
            )
            axes.append(info)
            body = json.dumps(info, indent=1).encode()
            dest = dst / f"{face}.exr"
            check = dest.with_suffix(".json")
            if (
                opts.resume
                and dest.is_file()
                and check.is_file()
                and check.read_bytes() == body
            ):
                continue
            s.render.filepath = str(dest)
            bpy.ops.render.render(write_still=True)
            check.write_bytes(body)
            print("CAPTURE", label, face, flush=True)


if __name__ == "__main__":
    main()
