"""Transfer test at production settings. Run in Blender after baking the room assets."""

import argparse
import json
from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from film import animate, paint, warm, camera, compose, thin_shadow, reset, ROOT

OUT = ROOT / ".local" / "illumination" / "sun"
TIMES = (20, 49, 81)
MODES = ("thin", "bypass", "path", "open", "clear", "mnee")
SEEDS = (113, 449, 823)
REFS = (3821, 8341)
LINEAR = (20411, 46027)


def receivers(root, needle):
    for o in root.children_recursive:
        if o.parent == needle or o.name.startswith(
            (
                "Gauge center",
                "Recessed face",
                "Pressure graduation",
                "Safety bands",
                "Printed minute ring",
            )
        ):
            yield o
        elif (
            o.type == "FONT"
            and abs(o.location.z - 0.295) < 0.032
            and abs(o.location.y + 0.149) < 0.01
            and abs(o.location.x) < 0.031
        ):
            yield o


def configure(s, m, root, needle, proxy, mode):
    """Keep the production defaults except for the named changes."""
    lens = bpy.data.objects["Crystal"]
    sun = bpy.data.objects["Nine thirty"]
    solver = mode == "mnee"
    targets = list(receivers(root, needle))
    assert {"Recessed face", "Pressure hand", "Printed minute ring"}.issubset(
        {o.name for o in targets}
    )
    assert len(targets) >= 78 and lens not in targets
    lens.cycles.is_caustics_caster = solver
    for o in targets:
        o.cycles.is_caustics_receiver = solver
    sun.data.cycles.is_caustics_light = solver
    lens.visible_shadow = mode != "bypass"
    lens.data.materials[0] = proxy if mode == "thin" else m.glass
    c = s.cycles
    c.caustics_refractive = mode not in ("thin", "bypass")
    c.sample_clamp_indirect = 0 if mode in ("open", "clear", "reference") else 10
    c.blur_glossy = 0 if mode in ("clear", "reference") else 1
    bpy.context.view_layer.update()
    return dict(
        solver=sun.data.cycles.is_caustics_light,
        caster=lens.cycles.is_caustics_caster,
        receivers=sum(o.cycles.is_caustics_receiver for o in targets),
        shadow=lens.visible_shadow,
        proxy=lens.data.materials[0] == proxy,
        refract=c.caustics_refractive,
        clamp=c.sample_clamp_indirect,
        glossy=c.blur_glossy,
    )


def run(a):
    s = reset(320, 160, a.device)
    s.view_settings.exposure = -0.83
    r = s.render
    r.dither_intensity = 0.0
    r.use_persistent_data = False
    r.fps = 30
    r.use_motion_blur = True
    r.motion_blur_shutter = 0.364
    linear = a.energy
    if linear:
        r.image_settings.file_format = "OPEN_EXR"
        r.image_settings.color_mode = "RGB"
        r.image_settings.color_depth = "32"
        r.image_settings.exr_codec = "ZIP"
    c = s.cycles
    c.use_animated_seed = False
    c.adaptive_min_samples = 24
    c.adaptive_threshold = 0.016
    m, root, needle, spout = compose(thin=False)
    from normals import split_rim

    original = bpy.data.objects["Crystal"].data
    if a.split or linear:
        lens = bpy.data.objects["Crystal"]
        lens.data = original.copy() if linear else original
        geometry = split_rim(lens)
        adjusted = lens.data
        print("NORMALS", geometry, flush=True)
    proxy = m.glass.copy()
    thin_shadow(proxy)
    warm(m, root)
    cam = camera((0.06, -1.4, 0.52), (0.0, 0.0, 0.149), 51.0, 3.2)
    animate(cam, needle, 0)
    for frame in a.frames:
        film = paint(s, m, needle, cam, 0, frame)
        dest = (OUT.with_name("energy" if linear else "split") if linear or a.split else OUT) / str(
            frame
        )
        dest.mkdir(parents=True, exist_ok=True)
        variants = (*MODES, "split") if linear else MODES
        jobs = [(k, seed) for seed in SEEDS for k in variants]
        jobs += [("reference", seed) for seed in (LINEAR if linear else REFS)]
        for mode, seed in jobs:
            if a.split and mode not in ("thin", "path", "mnee"):
                continue
            if mode not in a.modes or seed not in a.seeds:
                continue
            ref = mode == "reference"
            if linear:
                lens.data = adjusted if mode == "split" else original
            flags = configure(s, m, root, needle, proxy, "mnee" if mode == "split" else mode)
            c.use_denoising = not ref
            c.use_adaptive_sampling = not ref
            expected = (32768 if linear else 65536) if ref else 160
            c.samples = expected
            assert c.samples == expected
            c.seed = seed
            meta = dict(
                **film,
                mode=mode,
                seed=c.seed,
                flags=flags,
                samples=c.samples,
                denoise=c.use_denoising,
                adaptive=c.use_adaptive_sampling,
                blur=round(r.motion_blur_shutter, 4),
                lens_mm=cam.data.lens,
                sensor_mm=cam.data.sensor_width,
                camera=[list(row) for row in cam.matrix_world],
                root=[list(row) for row in root.matrix_world],
            )
            if a.split or mode == "split":
                meta["geometry"] = geometry
            if linear:
                meta["exr"] = True
            b = (json.dumps(meta, indent=2, allow_nan=False) + "\n").encode()
            path = dest / (f"{mode}-{seed}" + (".exr" if linear else ".png"))
            side = path.with_suffix(".json")
            if (
                a.resume
                and path.exists()
                and side.exists()
                and side.read_bytes() == b
                and (linear or path.read_bytes().endswith(b"IEND\xaeB\x60\x82"))
            ):
                continue
            r.filepath = str(path)
            bpy.ops.render.render(write_still=True)
            side.write_bytes(b)
            print("SUN", frame, mode, seed, flags["receivers"], flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", default="CPU")
    kind = p.add_mutually_exclusive_group()
    kind.add_argument("--split", action="store_true")
    kind.add_argument("--energy", action="store_true")
    p.add_argument("--resume", action="store_true")
    p.add_argument("--frames", nargs="+", type=int, choices=TIMES, default=TIMES)
    p.add_argument(
        "--modes",
        nargs="+",
        choices=(*MODES, "split", "reference"),
        default=(*MODES, "split", "reference"),
    )
    p.add_argument(
        "--seeds", nargs="+", type=int, choices=SEEDS + REFS + LINEAR, default=SEEDS + REFS + LINEAR
    )
    run(p.parse_args(sys.argv[sys.argv.index("--") + 1 :]))
